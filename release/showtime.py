"""Run after the desktop and web builds. Create offline packages without reading user settings."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED
import csv, hashlib, json, re, sys, subprocess, os, tempfile
from io import BytesIO, StringIO

base = Path(__file__).resolve().parents[1]
os.chdir(base)
version = '0.21.0'
app = 'MAX-COOKING-v'+version
source = Path('preview/v020-showtime-933539')
sha = lambda data: hashlib.sha256(data).hexdigest()
def read(p):
    p = Path(p)
    if p.is_symlink() or not p.resolve().is_relative_to(base):
        raise ValueError(str(p))
    return p.read_bytes()
def text(s):
    return s.replace('\r\n','\n').replace('\n','\r\n').encode('utf-8-sig')
def audit(name, data):
    path = Path(name)
    if path.is_absolute() or '..' in path.parts or '.local' in path.parts or path.suffix.lower() in {'.gguf','.log','.dpapi','.env','.pem','.key','.pfx'}:
        raise ValueError(name)
    if re.search(rb'(?:-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|github_pat_[a-zA-Z0-9_]{32,}|gh[pousr]_[a-zA-Z0-9]{32,}|sk-[a-zA-Z0-9_-]{27,}|[a-z]:[\\/]+(?:Users|Projekts)[\\/]+)',data,re.I):
        raise ValueError('Review file before publishing: '+name)
def pack(filename, entries):
    with tempfile.NamedTemporaryFile(dir=base/'.local',delete=False) as dest:
        with ZipFile(dest,'w') as z:
            for name,data in sorted(entries.items()):
                audit(name,data)
                info=ZipInfo(name,(2026,12,20,0,0,0))
                z.writestr(info,data,compress_type=ZIP_STORED if name.endswith('.exe') else ZIP_DEFLATED,compresslevel=6)
    with ZipFile(dest.name) as z:
        assert z.testzip() is None and set(z.namelist())==set(entries)
        for name,data in entries.items():
            assert sha(z.read(name))==sha(data), name
    os.replace(dest.name,filename)
    print(filename,len(entries),'files',Path(filename).stat().st_size,'bytes')
def checksums(files):
    return ''.join(sha(blob)+'  '+p+'\n' for p,blob in sorted(files.items())).encode()

Path('.local').mkdir(exist_ok=True)
subprocess.run(['node','build-plugin.cjs','--check'],check=True)
subprocess.run(['node','tests/mark5-rescore.cjs'],stdout=subprocess.PIPE,check=True)
subprocess.run([sys.executable,'scorer/package.py'],check=True)
settings=json.loads(read('local-model.json'))
note='MAX COOKING '+version+' / GGUF\n\n把自己的聊天 GGUF 模型放到这里，重启桌面程序后核对模型名。\nPlace a compatible GGUF chat model here and reopen the app.\n\nOptional model used for the 9B samples\n'+'\n'.join(str(settings[k]) for k in ('base','repo','version','file','bytes','sha256'))+'\n'
docs={'START-HERE.txt':text(read('release/START-HERE.txt').decode()),
      'models/README.txt':text(note),'MAX COOKING.exe':read('MAX COOKING.exe'),
      'index.html':read('index.html'),'Words.html':read('preview/v020-words.html'),
      'xQc-Mark.html':read('xQc-Mark.html')}
# Generate the searchable sheet directly from the same offline bank as the app.
bank=json.loads(subprocess.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./src/quiet-lines').levels))"]))
sheet=StringIO(newline='')
writer=csv.writer(sheet,quoting=csv.QUOTE_ALL)
writer.writerow(['Juice','Slot','English','简体中文'])
for level in range(1,6):
    for slot in ('open','pause','turn','close'):
        pairs=bank[level][slot]
        assert len(pairs)==5 and all(len(pair)==2 and all(pair) for pair in pairs)
        writer.writerows([f'J{level}',slot,en,zh] for en,zh in pairs)
docs['J1-J5-EN-ZH.csv']=sheet.getvalue().encode('utf-8-sig')
assert docs['MAX COOKING.exe'][:2]==b'MZ'
assert ('v'+version+'</title>').encode() in docs['index.html']
assert b'LOCAL / 05' in docs['index.html']
assert b'Entertainment 2' in docs['index.html']
plugins={}
for root in ['plugins','mark-plugin']:
    for p in Path(root).rglob('*'):
        if p.is_file() and p.suffix in ['.md','.yaml','.json','.js','.cjs']:
            plugins[p.as_posix()]=read(p)
for root,folder in [('plugins','max-cooking'),('mark-plugin','xqc-mark')]:
    assert root+'/.agents/plugins/marketplace.json' in plugins
    assert root+'/'+folder+'/.codex-plugin/plugin.json' in plugins
assert 'plugins/.claude-plugin/marketplace.json' in plugins
assert 'plugins/max-cooking/skills/xqcify/scripts/lib/src/evidence.js' in plugins
assert 'mark-plugin/xqc-mark/scripts/lib/register.js' in plugins
with ZipFile('xQc-Mark-v5.zip') as z:
    assert z.testzip() is None
    for n,data in plugins.items():
        if n.startswith('mark-plugin/'):assert z.read(n)==data
    assert z.read('xQc-Mark.html')==docs['xQc-Mark.html']
    for n in z.namelist():audit(n,z.read(n))
    extra={key:z.read(key) for key in z.namelist() if key.startswith('samples/')}
pack('MAX-COOKING-plugins-v'+version+'.zip',{**plugins,**extra})
docs.update(plugins)
docs['mark-plugin/README.md']=docs['mark-plugin/README.md'].replace(b'../samples/',b'../Macau/')
docs['Score/README.md']=read('scorer/README.md').replace(b'comparison/',b'Macau/').replace(b'samples',b'Macau')
for name in ['index.html','scores.csv']+[p+s for p in ('codex-j7','codex-j10','9b-j7','9b-j10') for s in ('.txt','.json','.project.json')]:
    docs['Macau/'+name]=read(source/name)
for ext in ['csv','html','json']:
    name='mark5-933539.'+ext
    docs['Macau/'+name]=read('preview/'+name)
for name,d in extra.items(): assert d==docs[name.replace('samples/','Macau/')]
docs['SHA256SUMS.txt']=checksums(docs)
pack(app+'-Showtime.zip',{app+'/'+name:data for name,data in docs.items()})
archives={f:read(f) for f in [app+'-Showtime.zip','MAX-COOKING-plugins-v'+version+'.zip','xQc-Mark-v5.zip']}
Path('SHA256SUMS.txt').write_bytes(checksums(archives))
Path(app+'-Showtime.zip.sha256').write_bytes(checksums({app+'-Showtime.zip':archives[app+'-Showtime.zip']}))
print(checksums(archives).decode(),end='')
