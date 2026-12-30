// Future project-asset adapter. No audio source or permission in this build.
// resolve(ref) must return a dedicated media handle, not a shared library player.
function soundCue(resolve,ref,plays=1){
  if(!resolve||!ref||!Number.isSafeInteger(plays)||plays<1)return ()=>{}
  let media,stopped=false
  function stop(){
    stopped=true
    if(media){media.onended=null;media.pause();media.currentTime=0}
  }
  function play(){
    if(stopped)return
    if(plays--<=0)return stop()
    media.currentTime=0
    try{Promise.resolve(media.play()).catch(stop)}catch{stop()}
  }
  Promise.resolve().then(()=>resolve(ref)).then(m=>{
    if(!m||stopped)return
    media=m;media.loop=false;media.onended=play;play()
  }).catch(stop)
  return stop
}
const sound={resolve:null,ref:null,plays:1}
const root=TW.root
root.innerHTML=`<style>
*{box-sizing:border-box}
body{overflow:hidden}
#bulletin{position:absolute;left:50%;top:3px;transform:translateX(-50%);width:min(760px,100% - 12px);height:160px;
  border:2px solid white;box-shadow:0 1px 3px #001035ae;background:#002b94;
  color:white;text-align:left;cursor:pointer;overflow:hidden;font-family:"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif;
  font-weight:900;line-height:1.15;text-shadow:1px 2px 1px #001535;-webkit-text-stroke:.035em}
#bulletin:focus-visible{outline:2px solid #ffdf26}
#head{height:36px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#ff893c,#f54513 44%,#df1d0b 58%,#ec360b);
  font-size:clamp(16px,4vw,26px);letter-spacing:.045em;text-shadow:1px 2px 1px #7c1605;border-bottom:2px solid white;padding-bottom:2px}
#head small{font-size:.8em}
#sheet{display:grid;grid-template-columns:26% 1fr;grid-template-rows:minmax(0,1fr);height:120px;background:linear-gradient(110deg,#0449c0,#00389f 55%,#002687)}
#chart{position:relative;border-right:2px solid white;overflow:hidden;background:linear-gradient(145deg,#0062ac,#003980 85%)}
#chart svg{display:block;width:100%;height:100%}
#stamp{position:absolute;left:0;bottom:0;background:#001d57df;padding:2px 6px;font:700 11px/1.2 system-ui;letter-spacing:.02em;-webkit-text-stroke:0;text-shadow:none}
#copy{grid-template-columns:minmax(0,1fr);padding:3px 10px 5px;display:grid;grid-template-rows:39px minmax(0,1fr);min-width:0}
#title{align-self:center;white-space:nowrap;color:#ffed24;font-size:27px;width:max-content;transform-origin:left center;letter-spacing:.01em}
#title span{margin-left:.88em}#areas{display:flex;align-content:center;flex-wrap:wrap;column-gap:.53em;line-height:1.13;overflow:hidden}
#areas span{white-space:nowrap}
#count{position:absolute;left:10px;top:9px;font:700 13px system-ui;-webkit-text-stroke:0}
#bulletin.lead{height:40px}
.lead #head{border:0}
.lead:after{content:"再現";position:absolute;right:42px;top:10px;font:700 11px system-ui;-webkit-text-stroke:0;text-shadow:0 1px #881500}
.lead #head small{display:none}.lead #sheet{visibility:hidden}
@media(max-width:535px){
  #sheet{grid-template-columns:27% 1fr}#stamp{font-size:9px;padding:2px}
  #title{white-space:normal;text-align:left;line-height:1.15}#title span{display:block;margin:0}
  #copy{grid-template-rows:48px minmax(0,1fr);padding:3px 5px}#count{font-size:10px;left:4px}
}
</style>
<div lang="ja" id="bulletin" role="button" aria-label="速報を閉じる" tabindex="0" hidden>
<div id="head">緊急地震速報<small>（気象庁）</small></div><div id="count"></div>
<div id="sheet"><div id="chart"><svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg><div id="stamp"></div></div>
<div id="copy"><div id="title"></div><div id="areas"></div></div></div></div>`
const $=s=>root.querySelector(s), box=$('#bulletin'), svg=$('svg'), title=$('#title'), names=$('#areas')
const paths=Object.values(GEO).map(({d})=>{
  const p=document.createElementNS(svg.namespaceURI,'path')
  p.setAttribute('d',d);p.setAttribute('stroke','#102248');p.setAttribute('stroke-linejoin','round')
  p.setAttribute('vector-effect','non-scaling-stroke')
  svg.append(p)
  return p
})
const marker=document.createElementNS(svg.namespaceURI,'g')
marker.innerHTML='<path d="M-8 -8 8 8M-8 8 8 -8" stroke="white" stroke-width="8"/><path d="M-8 -8 8 8M-8 8 8 -8" stroke="#ff130e" stroke-width="5"/>'
svg.append(marker)
let current=null
function layout(){
  if(!current||box.hidden||!svg.clientWidth||!svg.clientHeight)return
  const e=current,px=(e.lon-122)*82,py=(46-e.lat)*100
  let l=px,t=py,r=px,b=py
  for(const i of e.areas){
    let [x,y,X,Y]=Object.values(GEO)[i].b
    // Keep the Tokyo mainland and its remote islands from shrinking one another.
    if(i===12&&e.lat>34.8)Y=Math.min(Y,1100)
    if(i===12&&e.lat<34.5){x=px-55;X=px+55;y=py-55;Y=py+55}
    l=Math.min(l,x);r=Math.max(r,X);t=Math.min(t,y);b=Math.max(b,Y)
  }
  const w=svg.clientWidth,h=svg.clientHeight,k=Math.max((r-l)/(w*.77),(b-t)/(h*.71),120/h)
  svg.setAttribute('viewBox',[(l+r-w*k)/2,(t+b-h*k)/2,w*k,h*k].join(' '))
  marker.setAttribute('transform','translate('+px+' '+py+') scale('+k+')')
  // Keep the date clear of the hypocenter even on portrait-sized viewports.
  const stamp=$('#stamp')
  const markerY=h/2+(py-(t+b)/2)/k
  const above=markerY+15>h-stamp.offsetHeight
  stamp.style.bottom=above?'auto':'0'
  stamp.style.top=above?'0':'auto'
  const room=names.clientWidth
  title.style.fontSize=(innerWidth<=535?19:27)+'px'
  title.style.transform='scaleX('+Math.min(1,room/title.offsetWidth)+')'
  let size=Math.min(31,Math.floor(room/4))
  for(;size>=8;size--){
    names.style.fontSize=size+'px'
    if(names.scrollHeight<=names.clientHeight&&names.scrollWidth<=room+1)break
  }
}
let wake,advance,stopAudio=()=>{},last=null
function hide(){
  clearTimeout(wake);clearTimeout(advance)
  stopAudio();stopAudio=()=>{};box.hidden=true;current=null
}
function play(queue,i=0){
  hide()
  if(!queue[i])return
  const e=current=queue[i]
  const regions=Object.keys(GEO)
  const warning=document.createElement('span')
  warning.textContent='強い揺れに警戒'
  title.replaceChildren(e.name+'で地震',warning)
  $('#stamp').textContent='再現 '+e.date.replaceAll('-','.')+' '+e.time
  $('#count').textContent=queue.length>1?(i+1)+' / '+queue.length:''
  names.replaceChildren(...e.areas.map(a=>{
    const n=document.createElement('span')
    n.textContent=regions[a].replace(/[都府県]$/,'')
    return n
  }))
  paths.forEach((p,n)=>p.setAttribute('fill',e.areas.includes(n)?'#ffe900':'#d3d7dd'))
  const lead=e.date>='2010-08-20'
  box.classList.toggle('lead',lead)
  box.hidden=false
  layout()
  if(lead)wake=setTimeout(()=>box.classList.remove('lead'),1300)
  stopAudio=soundCue(sound.resolve,sound.ref,sound.plays)
  advance=setTimeout(()=>play(queue,i+1),7000)
}
box.onclick=hide
document.addEventListener('keydown',e=>{
  if(!box.hidden&&(e.key==='Escape'||(e.target===box&&['Enter',' '].includes(e.key)))){
    e.preventDefault();hide()
  }
})
addEventListener('resize',layout)
addEventListener('pagehide',hide)
TW.render(v=>{
  if(v.detail!=='question'||!v.question){last=null;hide();return}
  const raw=v.params?.rules
  const key=JSON.stringify([v.pool,v.question,v.step,v.position,raw])
  if(last===key)return
  last=key
  hide()
  const r=decode(raw)?.find(r=>r.slot===Number(v.position))
  if(r)play(series(r))
})
