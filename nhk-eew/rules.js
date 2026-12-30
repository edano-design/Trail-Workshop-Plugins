// Shared by both isolated frames. Repeated reports within one minute have distinct IDs.
const reports=DATA.map(([id,stamp,name,m,x,lon,lat,areas])=>({
  id,stamp,name,m,x,lon,lat,areas,date:stamp.slice(0,10),time:stamp.slice(11)
}))
const dates=[...new Set(reports.map(e=>e.date))]
const ids=new Map(reports.map(e=>[e.id,e]))
const byTime=new Map()
for(const e of reports){
  if(!byTime.has(e.stamp))byTime.set(e.stamp,[])
  byTime.get(e.stamp).push(e)
}
function label(e){
  const at=byTime.get(e.stamp)
  return e.stamp+(at.length>1?'#'+(1+at.indexOf(e)):'')
}
function validDay(day){
  return /^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().startsWith(day)
}
// A card-bound rule wins over the fallback for the same local question number.
// Old hosts have no questionDate property. A missing date on a capable host is authoritative.
function series(r,context){
  if(r.card){
    const date=context&&Object.hasOwn(context,'questionDate')?context.questionDate:r.date
    if(!validDay(date))return []
    const end=r.end||date
    const batch=reports.filter(e=>e.date>=date&&e.date<=end)
    return r.n?batch.slice(r.n-1,r.n):batch
  }
  if(r.event)return ids.has(r.event)?[ids.get(r.event)]:[]
  return reports.filter(e=>e.date>=r.from&&e.date<=r.to)
}
function sameTarget(a,b){
  return a.card?b.card===a.card:!b.card&&a.slot===b.slot
}
function target(list,v){
  return list?.find(r=>r.card&&r.card===String(v.question))??list?.find(r=>!r.card&&r.slot===Number(v.position))
}
function encode(list){
  return list.map(r=>r.card?'Q'+r.slot+'@'+r.card+' 当日='+r.date+(r.n?'#'+r.n:'~'+(r.end||'当日')):'Q'+r.slot+' '+(r.event?label(ids.get(r.event)):r.from+'~'+r.to)).join('; ')
}
function decode(raw){
  const s=String(raw??'').trim()
  if(!s)return []
  const legacy=s.startsWith('[')
  let rows=[]
  if(legacy){
    try{rows=JSON.parse(s)}catch{return null}
    if(!Array.isArray(rows))return null
  }else rows=s.split(/[;；\n]+/).map(k=>k.trim()).filter(Boolean)
  const list=[]
  for(const line of rows){
    const linked=!legacy&&line.match(/^Q(\d+)@([\w-]{1,128}) 当日=(\d{4}-\d\d-\d\d)(?:#([1-9]\d{0,3})|~(当日|\d{4}-\d\d-\d\d))$/)
    if(linked){
      const [,q,card,date,n,end]=linked
      if(!Number.isSafeInteger(+q)||+q<1||!validDay(date)||list.some(r=>r.card===card))return null
      if(end&&end!=='当日'&&(!validDay(end)||end<date))return null
      const r={slot:+q,card,date,...(n?{n:+n}:{end:end==='当日'?'':end})}
      if(n&&!series(r).length)return null
      list.push(r)
      continue
    }
    const m=legacy?null:line.match(/^Q?(\d+)\s+(.+)$/i)
    const slot=Number(legacy?line?.slot:m?.[1])
    if(!Number.isSafeInteger(slot)||slot<1||list.some(r=>!r.card&&r.slot===slot))return null
    let r={slot}
    if(legacy){
      if(line.mode==='random'||line.mode==='sequence')Object.assign(r,{from:line.from,to:line.to})
      else r.event=String(line.event).slice(-14)
    }else if(m[2].includes(' ')&&!/[~～]/.test(m[2])){
      const [time,n='1',...extra]=m[2].split('#')
      const entry=byTime.get(time)?.[Number(n)-1]
      if(!entry||extra.length)return null
      r.event=entry.id
    }else{
      const [from,to=from,...extra]=m[2].split(/\s*[~～]\s*/)
      if(extra.length)return null
      Object.assign(r,{from,to})
    }
    if(r.event?!ids.has(r.event):!validDay(r.from)||!validDay(r.to)||r.from>r.to)return null
    list.push(r)
  }
  return list.sort((a,b)=>a.slot-b.slot)
}
