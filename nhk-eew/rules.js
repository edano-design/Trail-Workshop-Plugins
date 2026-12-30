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
function series(r){
  if(r.event)return ids.has(r.event)?[ids.get(r.event)]:[]
  return reports.filter(e=>e.date>=r.from&&e.date<=r.to)
}
function encode(list){
  return list.map(r=>'Q'+r.slot+' '+(r.event?label(ids.get(r.event)):r.from+'~'+r.to)).join('; ')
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
    const m=legacy?null:line.match(/^Q?(\d+)\s+(.+)$/i)
    const slot=Number(legacy?line?.slot:m?.[1])
    if(!Number.isSafeInteger(slot)||slot<1||list.some(r=>r.slot===slot))return null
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
