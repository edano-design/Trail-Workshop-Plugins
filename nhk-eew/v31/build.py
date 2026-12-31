"""Use the original 3.0.0 vectors, catalogue and native card parser verbatim."""
import json
from pathlib import Path
here = Path(__file__).resolve().parent
packages = here.parents[1]/'packages'
p=json.loads((packages/'NHKEew-3.0.0.twplugin').read_text())
p.update(version='3.1.0',minWorkshop='0.11.5',caption='跟随当前题卡日期顺播日本气象厅历史警报。点选单条试播。')
v=p['visual']
v['root']=dict(x=16,y=5,w=68,h=89)
for part in v['parts']:
    box=part['rect']
    if part['id']=='lead':box.update(x=19,y=3,w=62,h=8)
    else:box.update(y=round(67+box['y']*.29,2),h=round(box['h']*.29,2))
for key in ['editor','game']:
    raw=p['component'][key]
    shared=raw[:raw.index('function encodeLinked')]
    js=shared+(here/'schedule.js').read_text()
    if key=='game':
        js+=raw[raw.index('const root=TW.root'):raw.index('let view')]
    p['component'][key]=js+(here/(key+'.js')).read_text()+'\n})();\n'
(packages/'NHKEew-3.1.0.twplugin').write_text(json.dumps(p,ensure_ascii=False,separators=(',',':'))+'\n')
