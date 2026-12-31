"""Rebuild the public catalog after adding versioned data packages."""
from pathlib import Path
import hashlib,json,zipfile
def describe(file, id, version):
    return dict(version=version,file=file.name,sha256=hashlib.sha256(file.read_bytes()).hexdigest())
records={}
for file in sorted(Path('packages').glob('*.twplugin')):
    if zipfile.is_zipfile(file):
        with zipfile.ZipFile(file) as z:
            assert z.namelist()==['manifest.json']
            p=json.loads(z.read('manifest.json'))
    else:
        p=json.loads(file.read_bytes())
    assert p['api'] in (1,2,3,4) and p['id'].startswith('ext-')
    d=records.setdefault(p['id'],dict(id=p['id'],name=p['name'],caption=p['caption'],versions=[]))
    release=describe(file,p['id'],p['version'])
    if p['api']==4:
        release.update(api=4,minWorkshop=p['minWorkshop'])
    d['versions'].append(release)
    d['versions'].sort(key=lambda v:list(map(int,v['version'].split('.'))),reverse=True)
    if p['version']==d['versions'][0]['version']:
        d.update(name=p['name'],caption=p['caption'])
for b in json.loads(Path('bundled.json').read_text()):
    versions=[]
    for version,_ in b['versions']:
        file=Path('packages')/(b['id']+'-'+version+'.json')
        versions.append(describe(file,b['id'],version))
    records[b['id']]={**b,'versions':versions}
for d in records.values():
    assert len({v['version'] for v in d['versions']})==len(d['versions'])
Path('index.json').write_text(json.dumps(dict(api=1,plugins=list(records.values())),indent=2,ensure_ascii=False)+'\n')

