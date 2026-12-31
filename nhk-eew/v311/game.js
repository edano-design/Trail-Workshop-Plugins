const css=document.createElement('style')
css.textContent=`
#bulletin.pulse #head{animation:eew-pulse .72s ease-in-out 3}
@keyframes eew-pulse{0%,100%{opacity:1}50%{opacity:.32}}
@media(prefers-reduced-motion:reduce){#bulletin.pulse #head{animation:none}}
`
root.append(css)
let view,last,timer,cursor,items=[]
function place(lead){
  box.classList.toggle('lead',lead)
  // Render the original 3.0 panel in the active frame's bounds, with one continuous backdrop.
  const parts=lead?[['lead','#head']]:[['header','#head'],['map','#chart'],['headline','#title'],['regions','#areas']]
  const rects=parts.map(([key])=>view.visual.parts[key])
  const x=Math.min(...rects.map(b=>b.x)),y=Math.min(...rects.map(b=>b.y))
  const w=Math.max(...rects.map(b=>b.x+b.w))-x,h=Math.max(...rects.map(b=>b.y+b.h))-y
  Object.assign(box.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
  parts.forEach(([,sel],i)=>{
    const b=rects[i]
    Object.assign($(sel).style,{left:(b.x-x)*100/w+'%',top:(b.y-y)*100/h+'%',width:b.w*100/w+'%',height:b.h*100/h+'%'})
  })
  if(!view.design)TW.send('hit',lead?'lead':parts.map(([key])=>key))
  requestAnimationFrame(layout)
}
function hide(){
  clearTimeout(timer)
  box.hidden=true;current=null;box.classList.remove('pulse')
  TW.send('present',false)
}
function advance(wait){
  if(!current||view.design)return
  hide()
  if(cursor+1<items.length)timer=setTimeout(()=>play(cursor+1),wait)
}
function play(index){
  clearTimeout(timer)
  const e=current=items[cursor=index]
  if(!e)return hide()
  const warning=document.createElement('span')
  warning.textContent='強い揺れに警戒'
  title.replaceChildren(e.name+'で地震',warning)
  names.replaceChildren(...e.areas.map(a=>{
    const n=document.createElement('span')
    n.textContent=Object.keys(GEO)[a].replace(/[都府県]$/,'')
    return n
  }))
  paths.forEach((p,n)=>p.setAttribute('fill',e.areas.includes(n)?'#ffe900':'#d3d7dd'))
  box.hidden=false;TW.send('present',true)
  const lead=!view.design||view.design.frame==='lead'
  place(lead)
  if(view.design)return
  box.classList.remove('pulse');void box.offsetWidth;box.classList.add('pulse')
  timer=setTimeout(()=>{
    box.classList.remove('pulse');place(false)
    timer=setTimeout(()=>advance(3000),7000)
  },2160)
}
box.onclick=()=>advance(15000)
document.addEventListener('keydown',e=>{
  if(!box.hidden&&(e.key==='Escape'||(e.target===box&&['Enter',' '].includes(e.key)))){
    e.preventDefault();advance(15000)
  }
})
addEventListener('resize',layout)
addEventListener('pagehide',hide)
TW.render(v=>{
  if(!v.design&&(v.detail!=='question'||!v.question)){last=null;hide();return}
  view=v
  const r=schedule(v)
  const key=JSON.stringify([v.pool,v.question,v.step,v.questionDate,r,v.design?.frame])
  if(!v.audition&&last===key){if(current)place(box.classList.contains('lead'));return}
  last=key
  hide();delete box.dataset.sample
  items=batchFor(v,r)
  if(v.audition&&ids.has(v.audition)){
    const entry=ids.get(v.audition)
    items=[entry,...items.filter(x=>x!==entry)]
  }
  if(v.design&&!items.length){box.dataset.sample='true';items=[reports[0]]}
  if(items.length)play(0)
})
