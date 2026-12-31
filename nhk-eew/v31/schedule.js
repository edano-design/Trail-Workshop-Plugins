function schedule(v){
  const raw=v.params.links?.find(x=>x.question===v.question)?.value
  if(raw==='off')return {off:true}
  if(raw?.startsWith('date:')){
    const [from,to,id]=raw.slice(5).split('/')
    return {from,to,id}
  }
  if(raw?.startsWith('today:#'))return {follow:true,n:Number(raw.slice(7))}
  if(raw?.startsWith('today:')){
    const [to,id]=raw.slice(6).split('/')
    return {to,id,follow:true}
  }
  const legacy=raw?decode(raw)?.[0]:null
  return {follow:true,to:legacy?.end||'',n:legacy?.n}
}
function batchFor(v,r=schedule(v)){
  const start=r.follow?v.questionDate:r.from,end=r.to||start
  if(r.off||!validDay(start)||!validDay(end))return []
  const batch=reports.filter(x=>x.date>=start&&x.date<=end)
  if(r.n)return batch.slice(r.n-1,r.n)
  return r.id?batch.filter(x=>x.id===r.id):batch
}
