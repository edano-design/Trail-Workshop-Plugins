"""Extract a dated, offline snapshot of JMA public EEW reports (Python 3)."""
from pathlib import Path
import html, json, re, sys, unicodedata
from urllib.request import urlopen
from time import sleep

ROOT = Path(__file__).resolve().parent
BASE = 'https://www.data.jma.go.jp/eew/data/nc/pub_hist/'
store = Path(sys.argv[1])
store.mkdir(parents=True, exist_ok=True)
game = json.loads((ROOT.parent/'packages/NHKEew-2.0.0.twplugin').read_bytes())['component']['game']
prefs = list(json.JSONDecoder().raw_decode(game.split('var MAP=')[1])[0])

def fetch(name, path):
    file = store/name
    if not file.exists():
        with urlopen(BASE + path, timeout=25) as r:
            body = r.read().decode('utf-8')
        assert '<table' in body
        file.write_text(body, encoding='utf-8')
        sleep(1)
    return file.read_text(encoding='utf-8')

def clean(s):
    s = html.unescape(re.sub('<[^>]*>', '', s))
    return ' '.join(unicodedata.normalize('NFKC', s).split())

def rows(s):
    for tr in re.findall('<tr[^>]*>.*?</tr>', s, re.S):
        yield tr, [clean(v) for v in re.findall('<td[^>]*>(.*?)</td>', tr, re.S)]

def pref(s):
    for i,p in enumerate(prefs):
        if s.startswith(p): return i
    if re.match('^(石狩|空知|後志|胆振|日高|渡島|檜山|上川|留萌|宗谷|網走|北見|紋別|十勝|釧路|根室)(地方|支庁)',s): return prefs.index('北海道')
    if s in ('三宅島','伊豆大島','小笠原','新島','神津島','八丈島','青ヶ島'): return prefs.index('東京都')
    raise ValueError('Unknown warning area: '+s)


events = []
for tr,c in rows(fetch('history','index.html')):
    link = re.search(r'href="./([0-9/]+)/reachtime/reachtime.html"', tr)
    if not link: continue
    path = link[1]
    key = path[-14:]
    date, epicenter, mag, intensity = c[:4]
    if 'キャンセル' in epicenter or '(' in epicenter: continue
    s = fetch(key, path+'/content/content_out.html')
    alerts = [v for row,v in rows(s) if 'eew_public_warning_row' in row]
    codes = {v[-1] for v in alerts}
    areas = set()
    group = ''
    for row,v in rows(s.split('eew_estimate_intensity_list')[-1].split('</table>')[0]):
        if len(v)==3: group=v[0]
        if group in codes and len(v)>=2 and re.match('震度[4-7]|長周期地震動階級[34]', v[-2]):
            areas.update(re.split('[、, ]+', v[-1]))
    region = sorted(set(pref(a) for a in areas)-{None})
    assert region, key
    lat,lon = map(float,alerts[0][3:5])
    events.append([key,date.replace('/','-'),epicenter,mag,intensity,lon,lat,region])
events.sort(key=lambda r:(r[1],r[0]))
assert len(events) == len(set(r[0] for r in events)) >= 341
assert all(120 < lon < 155 and 20 < lat < 47 for *_,lon,lat,region in events)
(ROOT/'events.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in events)+'\n]\n',encoding='utf-8')
print(len(events), events[0][1], events[-1][1])
