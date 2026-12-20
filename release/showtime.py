"""Run after the desktop and web builds. Create offline packages without reading user settings."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED
import csv, hashlib, json, re, sys, subprocess, os, tempfile
from io import StringIO

base = Path(__file__).resolve().parents[1]
os.chdir(base)
version = json.loads(Path('plugins/max-cooking/.codex-plugin/plugin.json').read_bytes())['version']
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
    raise ValueError('Invalid release version')
app = 'MAX-COOKING-v'+version
output = base / 'dist' / ('v'+version)
full_zip = app+'-Showtime.zip'
plugins_zip = 'MAX-COOKING-plugins-v'+version+'.zip'
score_zip = 'xQc-Mark-v5.zip'
archives = (full_zip, plugins_zip, score_zip)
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
    if {'macau', 'samples', 'comparison', 'preview'} & set(name.lower().split('/')) or name.lower().endswith('.project.json'):
        raise ValueError('Unexpected archive entry: '+name)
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
    os.replace(dest.name,output/filename)
    print(filename,len(entries),'files',(output/filename).stat().st_size,'bytes')
def checksums(files):
    return ''.join(sha(blob)+'  '+p+'\n' for p,blob in sorted(files.items())).encode()

def plugin_files(root, manifest, build):
    # Ship only declared files, never local settings or drafts from a plugin tree.
    names = [root+'/'+name for name in manifest]
    names.extend(json.loads(subprocess.check_output(['node',build,'--check','--files'])))
    if not all(name.startswith(root+'/') for name in names):
        raise ValueError('Unexpected plugin path')
    return {name:read(name) for name in names}

def build_scorer():
    files = plugin_files('mark-plugin', [
        'README.md', '.agents/plugins/marketplace.json',
        'xqc-mark/.codex-plugin/plugin.json', 'xqc-mark/skills/score/SKILL.md',
        'xqc-mark/skills/score/agents/openai.yaml',
    ], 'build-mark.cjs')
    for name,data in files.items():
        if '/scripts/lib/' in name and data != read('src/'+Path(name).name):
            raise ValueError('Rebuild with node build-mark.cjs: '+name)
    if files['mark-plugin/xqc-mark/scripts/score.cjs'] != read('scorer/score.cjs'):
        raise ValueError('Rebuild with node build-mark.cjs')
    pack(score_zip, {**files, 'README.md':read('scorer/README.md'),
         'LICENSE':read('LICENSE'), 'xQc-Mark.html':read('xQc-Mark.html')})
    return files

Path('.local').mkdir(exist_ok=True)
output.mkdir(parents=True,exist_ok=True)
extra = sorted(p.name for p in output.iterdir() if p.name not in archives or not p.is_file() or p.is_symlink())
if extra:
    raise ValueError(f'Move unexpected items out of {output} before packaging: {extra}')
mark = build_scorer()
if '--score-only' in sys.argv:
    print(sha(read(output/score_zip)),score_zip)
    sys.exit(0)
settings=json.loads(read('local-model.json'))
note='MAX COOKING '+version+' / GGUF\n\n把自己的聊天 GGUF 模型放到这里，重启桌面程序后核对模型名。\nPlace a compatible GGUF chat model here and reopen the app.\n\nOptional compatible 9B model\n'+'\n'.join(str(settings[k]) for k in ('base','repo','version','file','bytes','sha256'))+'\n'
docs={'START-HERE.txt':text(read('release/START-HERE.txt').decode()),
      'models/README.txt':text(note),'MAX COOKING.exe':read('MAX COOKING.exe'),
      'index.html':read('index.html'),'Words.html':subprocess.check_output(['node','tests/v020-report.cjs','--dictionary']),
      'xQc-Mark.html':read('xQc-Mark.html')}
if re.findall(rb'<section id="([^"]+)"', docs['Words.html']) != [b'words', b'color', b'pairs']:
    raise ValueError('Expected only the three offline dictionary sections in Words.html')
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
plugins=plugin_files('plugins', [
    'README.md', '.agents/plugins/marketplace.json', '.claude-plugin/marketplace.json',
    'max-cooking/README.md', 'max-cooking/.claude-plugin/plugin.json',
    'max-cooking/.codex-plugin/plugin.json', 'max-cooking/skills/xqcify/SKILL.md',
    'max-cooking/skills/xqcify/agents/openai.yaml','max-cooking/skills/xqcify/scripts/cook.cjs',
], 'build-plugin.cjs')
plugins.update(mark)
plugins['LICENSE']=read('LICENSE')
pack(plugins_zip, {**plugins,'README.md':read('release/PLUGINS.md')})
docs.update(plugins)
docs['Score/README.md']=read('scorer/README.md').replace(b'`mark-plugin/',b'`../mark-plugin/')
docs['SHA256SUMS.txt']=checksums(docs)
pack(full_zip,{app+'/'+name:data for name,data in docs.items()})
for name in archives:
    print(sha(read(output/name)),name)
