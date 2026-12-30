"""Offline build. The 2.0.0 package supplies the same 47 simplified vector paths."""
import json
from pathlib import Path
root = Path(__file__).resolve().parent
def read(path):
    return (root/path).read_text(encoding='utf-8')
def encode(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':'))
p = json.loads(read('../packages/NHKEew-2.0.0.twplugin'))
geo = json.JSONDecoder().raw_decode(p['component']['game'].split('var MAP=')[1])[0]
rows = json.loads(read('events.json'))
assert len(geo)==47 and all(row[7] and all(0<=i<47 for i in row[7]) for row in rows)
p.update(version='2.2.0',caption='按题目日期或自选日期安排日本气象厅历史警报。可指定一条，或按日期范围顺序播报。分县地图、震源与警戒地区随速报更新。点击画面收起。')
def program(mode):
    data = rows if mode=='game' else [r[:5] for r in rows]
    vectors = 'const GEO='+encode(geo)+';\n' if mode=='game' else ''
    return "(()=>{\n'use strict';\nconst DATA="+encode(data)+';\n'+vectors+read('rules.js')+read(mode+'.js')+'\n})();\n'
p['component'].update(y=0,height=166,fields=[dict(id='rules',kind='text',label='播报单　题号 · 日期 · 时间',default='')],game=program('game'),editor=program('editor'))
(root/('../packages/NHKEew-'+p['version']+'.twplugin')).write_text(encode(p)+'\n',encoding='utf-8')
