"""Bundle just the offline scorer, plugin, and verified prompt examples."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo

root = Path(__file__).resolve().parent.parent
sources = {'README.md': 'scorer/README.md', 'xQc-Mark.html': 'xQc-Mark.html'}
for file in (root / 'mark-plugin').rglob('*'):
    if file.is_file() and file.suffix in {'.md', '.yaml', '.js', '.cjs', '.json'}:
        name = file.relative_to(root).as_posix()
        sources[name] = name
for ext in ['json', 'csv', 'html']:
    name = f'mark5-933539.{ext}'
    sources['comparison/' + name] = 'preview/' + name
for model in ['codex', '9b']:
    for j in [7, 10]:
        for ext in ['txt', 'project.json']:
            name = f'{model}-j{j}.{ext}'
            sources['samples/' + name] = 'preview/v020-showtime-933539/' + name
file = root / 'xQc-Mark-v5.zip'
with ZipFile(file, 'w') as archive:
    for name, source in sorted(sources.items()):
        item = ZipInfo.from_file(root / source, name)
        item.date_time = (2026, 12, 20, 0, 0, 0)
        archive.writestr(item, (root / source).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(file) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == set(sources)
    for name, source in sources.items():
        assert archive.read(name) == (root / source).read_bytes()
    assert 'mark-plugin/.agents/plugins/marketplace.json' in sources
    assert 'mark-plugin/xqc-mark/.codex-plugin/plugin.json' in sources
digest = sha256(file.read_bytes()).hexdigest()
file.with_suffix('.zip.sha256').write_text(digest+'  '+file.name+'\n', encoding='ascii')
print(file, len(sources), 'files,', file.stat().st_size, 'bytes,', digest)
