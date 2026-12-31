import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const packageText=read('../packages/NHKEew-2.2.0.twplugin')
const plugin=JSON.parse(packageText)
const releases=JSON.parse(read('../index.json')).plugins.find(p=>p.id===plugin.id).versions
const entry=releases.find(e=>e.version===plugin.version)
const current=read('../packages/NHKEew-3.1.1.twplugin')
const next=JSON.parse(current)
assert.equal(releases[0].version,next.version)
assert.equal(releases[0].api,4)
assert.equal(releases[0].minWorkshop,'0.11.5')
assert.equal(releases[0].sha256,createHash('sha256').update(current).digest('hex'))
assert.equal(next.id,plugin.id)
assert.ok(!next.visual.parts.some(x=>x.id==='count'))
assert.doesNotMatch(next.component.game,/#count|id="count"/)
assert.match(next.component.game,/present/)
assert.doesNotMatch(next.component.game,/再現|#stamp|id="stamp"/)
assert.ok(next.component.fields.some(f=>f.id==='links'&&f.kind==='cards'))
assert.equal(entry.version,plugin.version)
assert.equal(entry.sha256,createHash('sha256').update(packageText).digest('hex'))
assert.doesNotMatch(plugin.component.game,/再現|#stamp|id="stamp"/)
const previous=JSON.parse(read('../packages/NHKEew-2.0.0.twplugin'))
const old=JSON.parse(previous.component.game.match(/var EVENTS=(\[.*?\]);/)[1])
const context={DATA:JSON.parse(read('events.json'))}
const game=read('game.js')
vm.runInNewContext(read('rules.js')+'\n'+game.slice(0,game.indexOf('const sound='))+
  '\nglobalThis.api={reports,encode,decode,series,target,soundCue}',context)
const {reports,encode,decode,series,target,soundCue}=context.api
for(const e of reports){
  const r=decode(JSON.stringify([{slot:1,mode:'fixed',event:e.id}]))
  assert.equal(series(decode(encode(r))[0])[0].id,e.id)
  assert.ok(e.areas.length&&e.areas.every(i=>i>=0&&i<47))
}
for(const e of old){
  const r=decode(JSON.stringify([{slot:1,event:e.i,mode:'fixed'}]))
  assert.equal(series(r[0])[0].id,e.i.slice(-14))
}
const random='[{"slot":1,"mode":"random","from":"2024-01-01","to":"2024-01-01"}]'
assert.equal(encode(decode(random)),'Q1 2024-01-01~2024-01-01')
assert.equal(series(decode(random)[0]).length,12)
const all=series(decode('Q2 2007-10-01~2026-12-31')[0])
assert.equal(all.length,341)
assert.ok(all.every((e,i)=>!i||all[i-1].stamp<=e.stamp))
for(const s of ['[','Q0 2011-03-11','Q1 2023-02-29','Q3 2020-01-02~2019-01-01','Q1 2011-03-11; Q1 2011-03-11','Q9 2011-03-11 14:46#5'])
  assert.equal(decode(s),null)
assert.equal(series(decode('Q1 2007-11-01')[0]).length,0)
const line='Q1 2011-03-11 14:46; Q1@question_1 当日=2011-03-11~当日; Q1@question_2 当日=2024-01-01#2'
const linked=decode(line)
assert.equal(encode(linked),line)
const day=target(linked,{question:'question_1',position:8})
assert.equal(series(day).length,3)
assert.equal(series(day,{questionDate:'2024-01-01'}).length,12)
for(const date of [null,'','2024-01','2023-02-29','2007-10-02'])assert.equal(series(day,{questionDate:date}).length,0)
const single=target(linked,{question:'question_2',position:1})
assert.equal(series(single)[0].time,'16:10')
assert.equal(series(single,{questionDate:'2011-03-11'})[0].time,'17:40')
assert.equal(target(linked,{question:'other',position:1}),linked[0])
const start=decode('Q8@question_2 当日=2023-12-31~2024-01-01')[0]
assert.equal(series(start).length,12)
assert.equal(series(start,{questionDate:'2024-01-02'}).length,0)
assert.equal(decode(line+'; Q2@question_2 当日=2024-01-01#1'),null)
let played=0,paused=0
const track={play(){played++},pause(){paused++}}
const resolve=ref=>{assert.equal(ref,'library-id');return track}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
soundCue(resolve,'library-id',3)
await tick()
track.onended();track.onended();track.onended()
assert.equal(played,3);assert.equal(paused,1);assert.equal(track.onended,null)
const stop=soundCue(resolve,'library-id',4)
await tick()
stop()
assert.equal(played,4);assert.equal(track.onended,null);assert.equal(track.currentTime,0)
const cancel=soundCue(resolve,'library-id',2)
cancel();await tick()
assert.equal(played,4)
console.log('OK:',old.length,'legacy reports,',all.length,'current reports, date ranges, IDs, sound lifecycle and catalog digest')
