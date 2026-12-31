const root=TW.root
root.innerHTML=`<style>
*{box-sizing:border-box}body{margin:0;color:#313159;font:13px system-ui,"DengXian";font-variant-numeric:tabular-nums}
#root{height:100vh;display:flex;flex-direction:column;gap:9px;padding:3px}
header,nav,.date,.row{display:flex;align-items:center;gap:5px;min-width:0}
strong{flex:1;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
nav{background:#f1eee8;border-radius:8px;padding:3px}
button,input{font:inherit;color:inherit;border:none;background:none;border-radius:6px;cursor:pointer;padding:5px;min-width:0}
button:hover{background:#75649f12}nav button{flex:1}
nav button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #32234f14}
button{transition:background .18s}
.date{justify-content:space-between;color:#655d80}
input{width:46%;background:#f4f2ec;font-size:12px}
main{overflow:auto;flex:1;scrollbar-width:thin}
.row{width:100%;padding:8px 5px;text-align:left}
.row[aria-pressed=true]{background:#edeaf6}
.row b{flex:1}small{color:#85798a}
.row i{font-style:normal;color:#b25131}
p{text-align:center;margin:26px 0;color:#807a89}
@media(prefers-reduced-motion:no-preference){.row{animation:row .2s ease-out}@keyframes row{from{opacity:0;transform:translateY(3px)}}}
</style><header><strong></strong><small></small></header><nav></nav><div class="date"></div><main></main>`
const $=q=>root.querySelector(q)
let view,key,selected
function save(value){
  const links=view.params.links.filter(x=>x.question!==view.question)
  if(value)links.push({question:view.question,value})
  TW.send('set',{id:'links',value:links})
}
function button(el,text,pressed,fn){
  const b=document.createElement('button');b.textContent=text
  b.setAttribute('aria-pressed',pressed);b.onclick=fn;el.append(b);return b
}
function date(el,value,fn,label){
  const day=document.createElement('input')
  day.type='date';day.value=value||'';day.setAttribute('aria-label',label)
  day.onchange=()=>{if(validDay(day.value))fn(day.value)}
  el.append(day)
}
function draw(v){
  const r=schedule(v),start=r.follow?v.questionDate:r.from,end=r.to||start
  const nav=$('nav'),bar=$('.date'),list=$('main')
  $('strong').textContent=v.questionTitle||v.question||'未选题目'
  $('header small').textContent=v.questionDate||''
  for(const n of [nav,bar,list])n.replaceChildren()
  if(!v.question)return
  button(nav,'题目日期',r.follow,()=>save(''))
  button(nav,'指定日期',!!r.from,()=>{
    const d=validDay(start)?start:validDay(v.questionDate)?v.questionDate:dates[0]
    save('date:'+d+'/'+d)
  })
  button(nav,'关闭',r.off===true,()=>save('off'))
  if(r.off)return
  const all=batchFor(v,{...r,n:null,id:null})
  if(r.follow){
    if(!validDay(start)){list.innerHTML='<p>题目未设完整日期</p>';return}
    button(bar,'当日 · '+all.length,!r.to,()=>save(''))
  }else date(bar,start,d=>save('date:'+d+'/'+(d>end?d:end)),'起始日期')
  bar.append('至')
  date(bar,end,d=>save(r.follow?'today:'+(d<=start?'':d):'date:'+(d<start?d:start)+'/'+d),'结束日期')
  if(!all.length)list.innerHTML='<p>没有警报</p>'
  const only=batchFor(v,r)[0]
  for(const [i,e] of all.entries()){
    const row=document.createElement('div');row.className='row';row.style.padding='0'
    const b=button(row,'',selected===e.id,()=>{
      selected=e.id
      for(const x of list.querySelectorAll('button.row'))x.setAttribute('aria-pressed',x===b)
      TW.send('preview',{question:v.question,key:e.id})
    })
    b.className='row';b.title=e.stamp+'  M'+e.m
    for(const [tag,text] of [['small',(end!==start?e.date.slice(5)+' ':'')+e.time],['b',e.name],['i',e.x]]){
      const x=document.createElement(tag);x.textContent=text;b.append(x)
    }
    const pinned=!!(r.n||r.id)&&only===e
    const pin=button(row,pinned?'●':'○',pinned,()=>save(r.follow?
      (pinned?'':'today:#'+(i+1)):'date:'+start+'/'+end+(pinned?'':'/'+e.id)))
    pin.setAttribute('aria-label',pinned?'恢复顺播':'仅播此条')
    pin.title=pin.getAttribute('aria-label')
    list.append(row)
  }
}
TW.render(v=>{
  const now=JSON.stringify([v.question,v.questionDate,v.questionTitle,v.params.links])
  view=v
  if(key===now)return
  key=now;selected=null;draw(v)
})
