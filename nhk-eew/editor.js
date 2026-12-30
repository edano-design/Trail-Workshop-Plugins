const root=TW.root
root.innerHTML=`<style>
*{box-sizing:border-box}
body{overflow:hidden;font:13px/1.4 "DengXian","Microsoft YaHei",system-ui;color:#292951}
#root{--ink:#35356b;--quiet:#76738a;--paper:#f0eee8;--lit:#edeaf9;--accent:#ba4838;
 display:grid;grid-template-rows:34px 1fr 33px;gap:7px;height:100vh;padding:2px 1px 5px;font-variant-numeric:tabular-nums}
input,button{font:inherit;color:inherit;background:none;border:0;border-radius:7px;padding:0;min-width:0}
button,input[type=date]{cursor:pointer}
button{transition:background .16s,color .16s,transform .16s}
button:hover:not(:disabled){background:#38377b0c}
button:active:not(:disabled){transform:scale(.97)}
button:disabled{opacity:.4;cursor:default}
:focus-visible{outline:2px solid #8680b5;outline-offset:-2px}
header,footer,.date,.choice,.time,.saved,.switch,.quarter{display:flex;align-items:center;gap:6px}
header,footer{justify-content:space-between}
label{display:flex;align-items:center;gap:1px;font-weight:700;padding:0 4px;color:var(--ink)}
#slot{width:49px;font:700 16px Georgia,serif;height:28px;text-align:center;appearance:textfield}
#slot::-webkit-inner-spin-button{appearance:none}
.switch{position:relative;isolation:isolate;flex:1;padding:3px;background:var(--paper);border-radius:9px;gap:0}
.switch:before{content:"";position:absolute;inset:3px auto 3px 3px;width:calc(50% - 3px);background:#fffefa;border-radius:6px;box-shadow:0 1px 4px #33275317;transition:transform .26s cubic-bezier(.2,.85,.2,1);z-index:-1}
.switch.seq:before{transform:translateX(100%)}
.switch button{height:26px;flex:1;color:var(--quiet)}
.switch button[aria-pressed=true]{font-weight:bold;color:var(--ink)}
#list{display:flex;align-items:center;justify-content:center;gap:4px;min-width:40px;height:30px}
#list[aria-pressed=true]{background:var(--lit)}
svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
main{min-height:0;display:flex;flex-direction:column;gap:5px}
.date{background:#39375c08;min-height:32px;border-radius:8px;justify-content:space-between;padding:1px 3px;gap:2px}
.date button{height:28px;display:grid;place-items:center;min-width:25px}
input[type=date]{width:126px;font-family:system-ui;font-size:13px;height:28px;font-weight:600}
.date input+span{color:#918d98}
.date .datebutton{display:flex;justify-content:center;gap:7px;flex:1;font:600 13px system-ui}
.datebutton svg{width:15px;color:var(--quiet)}
.archive{display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:35px;gap:2px}
.archive.days{grid-template-columns:repeat(auto-fit,minmax(76px,1fr));grid-auto-rows:32px}
.archive button{font:600 13px system-ui}
.archive [aria-pressed=true]{background:var(--lit)}
.badge{font-size:10px;margin-left:3px;color:var(--quiet)}
input::-webkit-calendar-picker-indicator{opacity:.57;margin:0;padding:2px}
.rows{flex:1;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#d2cfdf transparent}
.choice,.saved{padding:0 6px;height:36px;width:100%;text-align:left;gap:7px}
.choice[aria-pressed=true]{background:var(--lit)}
.time{color:#545274;font:600 13px system-ui;gap:3px;flex-shrink:0}
.time small{font-size:10px;color:#918596}
.name{flex:1;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.mag{font:12px system-ui;color:var(--quiet)}
.shake{min-width:27px;text-align:center;background:#ebe7da;color:#554f48;border-radius:4px;font-size:11px;line-height:19px;font-weight:bold}
.strong{background:#fae2d5;color:#9e3929}
footer{gap:4px}
#note{color:var(--quiet);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;padding-left:3px}
#apply{height:31px;flex-shrink:0;background:var(--ink);padding:0 13px;color:white;font-weight:600}
#apply:hover:not(:disabled){background:#494881}
.saved{padding:0;gap:1px}
.saved button{display:flex;align-items:center;gap:9px;height:32px;padding:0 5px}
.saved button:first-child{flex:1;text-align:left}
.saved b{color:var(--ink);min-width:29px}
.saved .remove{color:var(--accent)}
.empty{height:100%;display:grid;place-content:center;gap:6px;text-align:center;color:var(--quiet)}
.empty button{color:var(--ink);padding:5px}
.intro{animation:appear .19s ease-out}
@keyframes appear{from{opacity:.35;transform:translateY(3px)}}
@media(max-width:274px){input[type=date]{font-size:11px;width:110px}.choice{gap:4px}.mag{font-size:11px}.date .datebutton{gap:3px;font-size:12px}.datebutton svg{display:none}#root{font-size:12px}#slot{width:30px}#apply{padding:0 8px}}
.source{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 2px;min-height:24px}
.source button,.date .load{font-size:12px;padding:3px 6px;flex-shrink:0;color:var(--ink)}
.source button[aria-pressed=true]{background:var(--lit)}
.source .load,.source .bound{flex-shrink:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--quiet)}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
<header><label>Q<input type="number" min="1" step="1" aria-label="题号" id="slot" value="1"></label>
<div class="switch"><button id="one">单条</button><button id="seq">顺播</button></div>
<button id="list" aria-label="播报单" title="播报单"><svg viewBox="0 0 20 20"><path d="M2 5h1m3 0h12M2 10h1m3 0h12M2 15h1m3 0h12"/></svg><span></span></button></header>
<main></main><footer><span id="note"></span><button id="apply"></button></footer>`
const $=s=>root.querySelector(s),slot=$('#slot'),main=$('main'),apply=$('#apply'),note=$('#note')
const icon=d=>'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+d+'"/></svg>'
function button(parent,text,fn,cls=''){
  const el=document.createElement('button')
  el.textContent=text;el.onclick=fn;el.className=cls;parent.append(el)
  return el
}
function span(parent,text,cls){
  const n=document.createElement('span')
  n.className=cls;n.textContent=text;parent.append(n)
}
let rules=[],seq=false,listing=false,selected=reports.at(-1),from=selected.date,to=from,raw=null,invalid=false
let linked=null,live=null,book=null
function bind(card){
  if(!validDay(card.date)){note.textContent='题目日期需精确到日';return}
  const keep=seq&&to!==from&&to>card.date
  linked=card
  slot.value=card.slot
  from=card.date
  if(!keep)to=from
  selected=reports.find(e=>e.date===from)
  show()
}
function importDates(){
  const file=document.createElement('input')
  file.type='file';file.accept='.json,application/json'
  file.onchange=async()=>{
    const chosen=file.files[0]
    if(!chosen)return
    try{
      const m=JSON.parse(await chosen.text())?.data?.editorMeta?.workshop
      const pools=m?.pools?.length?m.pools:[{start:0}]
      const entries=[]
      for(const [card,q] of Object.entries(m.questions)){
        if(!/^[\w-]{1,128}$/.test(card)||!validDay(q?.date)||!Number.isSafeInteger(q.slot))continue
        const pool=pools.findLast(p=>p.start<=q.slot)
        if(!pool||!Number.isSafeInteger(pool.start)||pool.start<0)continue
        entries.push({card,slot:q.slot-pool.start+1,date:q.date,title:[pools.length>1?pool.name:'',q.title||card].filter(Boolean).join(' · ')})
      }
      if(!entries.length){note.textContent='没有精确到日的题目';return}
      book=entries
      chooseCard()
    }catch{note.textContent='无法读取剧本日期'}
  }
  file.click()
}
function chooseCard(){
  if(live){bind(live);return}
  slot.disabled=true
  main.replaceChildren()
  const bar=document.createElement('div');bar.className='date'
  button(bar,'返回',show)
  button(bar,book?'重新读取 JSON':'读取剧本 JSON',importDates,'load')
  const rows=document.createElement('div');rows.className='rows intro'
  main.append(bar,rows)
  if(book){
    for(const c of book){
      const row=button(rows,'',()=>bind(c),'choice')
      row.title=c.title
      span(row,'Q'+c.slot,'time')
      span(row,c.title,'name')
      span(row,c.date,'mag')
    }
    const at=book.findIndex(c=>c.slot===slot.valueAsNumber)
    if(at>0)rows.scrollTop=rows.children[at].offsetTop-rows.offsetTop
  }else{
    const empty=document.createElement('div');empty.className='empty'
    empty.textContent='在本机读取题卡和日期'
    rows.append(empty)
  }
  note.textContent=book?book.length+' 张题卡':''
  apply.disabled=false;apply.textContent='取消';apply.onclick=show
}
function dateSource(){
  const strip=document.createElement('div')
  strip.className='source'
  const use=button(strip,linked?'✓ 题目日期':'题目日期',()=>{
    if(linked){linked=null;show()}
    else chooseCard()
  })
  use.setAttribute('aria-pressed',!!linked)
  use.title=linked?'解除日期关联':live?'使用当前题目的日期':'从本机剧本读取题目日期'
  if(linked){
    const text=linked.title||(live?.card===linked.card?'当前题目':'Q'+linked.slot)+' · '+(seq&&to!==from?'从当日开始':'当日')
    const current=button(strip,text,chooseCard,'bound')
    current.title=text
  }else if(live){
    span(strip,validDay(live.date)?'Q'+live.slot+' · '+live.date:'未设完整日期','mag')
  }else{
    button(strip,book?'选择题卡':'读取剧本 JSON',book?chooseCard:importDates,'load')
  }
  main.append(strip)
}
function edit(r){
  listing=false
  linked=null
  if(r){
    slot.value=r.slot;seq=!(r.event||r.n)
    if(r.card){
      const origin=live?.card===r.card?live:book?.find(c=>c.card===r.card)
      linked=origin||{card:r.card,slot:r.slot,date:r.date}
      slot.value=linked.slot
      from=linked.date;to=r.end||from
      selected=series({...r,date:from})[0]
    }else{
      selected=series(r)[0]
      from=r.from||selected.date;to=r.to||from
    }
  }
  show()
}
function save(rows){
  const value=encode(rows.sort((a,b)=>a.slot-b.slot))
  if(value.length>16000){note.textContent='播报单已满';return}
  TW.send('set',{id:'rules',value})
}
function plan(){
  if(linked){
    const key={slot:linked.slot,card:linked.card,date:from}
    if(seq)return {...key,end:from===to?'':to}
    const n=reports.filter(e=>e.date===from).indexOf(selected)+1
    return {...key,n}
  }
  return {slot:slot.valueAsNumber,...(seq?{from,to}:{event:selected?.id})}
}
function status(){
  if(invalid){note.textContent='请检查下方播报单';apply.disabled=true;apply.textContent='保存';return}
  if(listing){
    note.textContent=rules.length+' 道题'
    apply.disabled=false;apply.textContent='＋ 新增'
    return
  }
  const r=plan(),old=rules.find(v=>sameTarget(v,r))
  const bad=!Number.isSafeInteger(r.slot)||r.slot<1
  const n=linked&&!validDay(from)?0:seq?series(r).length:+!!selected
  const same=old&&JSON.stringify(old)===JSON.stringify(r)
  apply.disabled=bad||!n||same
  note.textContent=bad?'请输入题号':seq?n+' 条 · 依时序播放':selected?selected.date+'  '+selected.time:'当天无记录'
  if(linked&&!validDay(from))note.textContent='未设完整日期'
  else if(linked&&seq&&to<from)note.textContent='请修改结束日期'
  apply.textContent=same?'已保存':old?'更新 Q'+r.slot:'加入 Q'+(bad?'':r.slot)
}
function dayInput(value,label,fn){
  const el=document.createElement('input')
  el.type='date';el.value=value;el.min=dates[0];el.max=dates.at(-1)
  el.setAttribute('aria-label',label)
  el.onchange=()=>{if(validDay(el.value))fn(el.value)}
  el.onblur=()=>{if(!el.value)el.value=value}
  return el
}
function calendar(value,label,fn){
  const el=document.createElement('button')
  el.className='datebutton'
  el.setAttribute('aria-label',label+' '+value)
  el.innerHTML=icon('M3 4h14v13H3zM3 8h14M6 2v4m8-4v4')
  span(el,value||'未设日期','')
  el.onclick=()=>archive(value,fn)
  return el
}
function archive(value,fn,year){
  // Only the archive is temporary. Neither navigation nor cancellation edits a rule.
  slot.disabled=true
  main.replaceChildren()
  const bar=document.createElement('div');bar.className='date'
  const back=button(bar,'',()=>year?archive(value,fn):show())
  back.setAttribute('aria-label','返回')
  back.innerHTML=icon('M12 4l-6 6 6 6')
  span(bar,year?year+' 年':'日期','')
  bar.append(dayInput(value,'指定日期',fn))
  const rows=document.createElement('div')
  rows.className='rows intro archive'+(year?' days':'')
  const items=year?dates.filter(d=>d.startsWith(year)):[...new Set(dates.map(d=>d.slice(0,4)))]
  for(const d of items){
    const hits=reports.filter(e=>e.date.startsWith(d))
    const b=button(rows,year?d.slice(5).replace('-',' / '):d,()=>year?fn(d):archive(value,fn,d))
    if(year&&hits.length>1)span(b,'×'+hits.length,'badge')
    b.title=year?hits.map(e=>e.time+' '+e.name).join('\n'):hits.length+' 条'
    b.setAttribute('aria-pressed',value.startsWith(d))
  }
  main.append(bar,rows)
  const chosen=rows.querySelector('[aria-pressed=true]')
  if(chosen)rows.scrollTop=Math.max(0,chosen.offsetTop-rows.offsetTop-rows.clientHeight/2)
  apply.disabled=false;apply.textContent='取消';apply.onclick=show
  note.textContent=year?items.length+' 个日期':dates[0].slice(0,4)+' – '+dates.at(-1).slice(0,4)+'  ·  '+reports.length+' 条'
}
function chooseDay(day){
  linked=null;from=to=day;selected=reports.find(e=>e.date===day);show()
}
function show(){
  apply.onclick=confirmEdit
  $('#list span').textContent=rules.length
  $('#list').setAttribute('aria-pressed',listing)
  $('.switch').classList.toggle('seq',seq)
  for(const k of ['one','seq'])$('#'+k).setAttribute('aria-pressed',seq===(k==='seq'))
  slot.disabled=listing||!!linked
  main.replaceChildren()
  const rows=document.createElement('div')
  rows.className='rows intro'
  if(listing){
    for(const r of rules){
      const line=document.createElement('div');line.className='saved'
      const item=button(line,'',()=>edit(r))
      const e=ids.get(r.event)
      const info=r.card?'题目日期 '+r.date+(r.n?' · 第 '+r.n+' 条':r.end?' ~ '+r.end:' · 当日'):e?label(e)+' '+e.name:r.from+' ~ '+r.to
      item.title=r.card?info+' · '+r.card:info
      const num=document.createElement('b');num.textContent='Q'+r.slot;item.append(num)
      span(item,info,'name')
      const remove=button(line,'',()=>save(rules.filter(v=>v!==r)),'remove')
      remove.innerHTML=icon('M3 5h14M8 2h4M5 5l1 12h8l1-12M8 8v6m4-6v6')
      remove.setAttribute('aria-label','移除 Q'+r.slot);rows.append(line)
    }
    if(!rules.length)rows.innerHTML='<div class="empty">尚未安排播报</div>'
  }else{
    const date=document.createElement('div');date.className='date'
    if(seq){
      date.append(calendar(from,'起始日期',d=>{linked=null;from=d;if(to<d)to=d;show()}))
      span(date,'—','')
      date.append(calendar(to,'结束日期',d=>{if(linked&&d<from){note.textContent='结束日期早于题目日期';return}to=d;if(from>d)from=d;show()}))
    }else{
      const back=dates.filter(d=>d<from).at(-1),next=dates.find(d=>d>from)
      const prev=button(date,'',()=>chooseDay(back))
      prev.setAttribute('aria-label','上一个有警报的日期');prev.disabled=!back;prev.innerHTML=icon('M12 4l-6 6 6 6')
      date.append(calendar(from,'日期',chooseDay))
      const fwd=button(date,'',()=>chooseDay(next))
      fwd.setAttribute('aria-label','下一个有警报的日期');fwd.disabled=!next;fwd.innerHTML=icon('M8 4l6 6-6 6')
    }
    main.append(date)
    dateSource()
    const batch=validDay(from)?series({from,to:seq?to:from}):[]
    if(!batch.length){
      const empty=document.createElement('div');empty.className='empty'
      empty.textContent='这段时间没有警报'
      for(const day of [dates.filter(d=>d<from).at(-1),dates.find(d=>d>to)].filter(Boolean))
        button(empty,day,()=>chooseDay(day))
      rows.append(empty)
    }
    for(const e of batch){
      const row=seq?document.createElement('div'):button(rows,'',()=>{
        selected=e
        rows.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
        row.setAttribute('aria-pressed','true');status()
      })
      row.className='choice';row.title=label(e)+'  '+e.name+'  M'+e.m+'  最大震度 '+e.x
      if(seq)rows.append(row)
      else row.setAttribute('aria-pressed',e===selected)
      span(row,seq&&from!==to?e.date.slice(2).replaceAll('-','/')+' '+e.time:label(e).slice(11),'time')
      span(row,e.name,'name')
      span(row,'M'+e.m,'mag')
      span(row,e.x,'shake'+(parseInt(e.x)>=6?' strong':''))
    }
  }
  main.append(rows);status()
  const active=rows.querySelector('[aria-pressed=true]')
  if(active)rows.scrollTop=Math.max(0,active.offsetTop-rows.offsetTop-rows.clientHeight+active.offsetHeight)
}
$('#list').onclick=()=>{listing=!listing;show()}
$('#one').onclick=()=>{listing=seq=false;to=from;selected=selected?.date===from?selected:reports.find(e=>e.date===from);show()}
$('#seq').onclick=()=>{listing=false;seq=true;show()}
slot.oninput=status

function confirmEdit(){
  if(listing){
    let n=1
    while(rules.some(v=>v.slot===n))n++
    linked=null;slot.value=n;listing=false;show();slot.select()
  }else{
    const r=plan()
    save([...rules.filter(v=>!sameTarget(v,r)),r])
  }
}
TW.render(v=>{
  live=v.question&&Number.isSafeInteger(v.position)&&v.position>0&&Object.hasOwn(v,'questionDate')?
    {card:String(v.question),slot:v.position,date:v.questionDate||''}:null
  const text=v.params?.rules??''
  if(raw===text){
    if(!listing&&linked&&live?.card===linked.card&&(live.date!==from||linked.slot!==live.slot)){
      const rule=rules.find(r=>r.card===linked.card)
      if(rule)edit(rule)
      else if(validDay(live.date))bind(live)
      else{linked=live;from=to='';selected=null;show()}
    }
    else if(!listing&&$('.source')){$('.source').remove();dateSource();main.insertBefore($('.source'),$('.rows'))}
    return
  }
  const first=raw===null
  raw=text
  const parsed=decode(raw)
  invalid=!parsed;rules=parsed||[]
  if(first&&rules.length)edit(rules.find(r=>r.card&&r.card===live?.card)||rules[0])
  else if(!listing)edit(rules.find(r=>sameTarget(r,plan())))
  else show()
})
