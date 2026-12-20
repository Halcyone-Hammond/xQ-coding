"""Stamp only the temporary Actions checkout before building the desktop and web apps."""
import json
import os
from pathlib import Path
import re

os.chdir(Path(__file__).resolve().parents[1])
manifests = [Path(f'plugins/max-cooking/.{host}-plugin/plugin.json') for host in ('codex', 'claude')]
old = json.loads(manifests[0].read_bytes())['version']
tag = os.environ.get('RELEASE_TAG') or 'v' + old
if not re.fullmatch(r'v(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)', tag):
    raise ValueError(f'Expected a stable vMAJOR.MINOR.PATCH tag, got {tag!r}')

for path in [*manifests, Path('src/console.html'), Path('release/START-HERE.txt')]:
    source = path.read_bytes()
    if path in manifests:
        before, after = f'"{old}"', f'"{tag[1:]}"'
    else:
        before, after = 'v' + old, tag
    if before.encode() not in source:
        raise ValueError(f'Inconsistent version in {path}')
    path.write_bytes(source.replace(before.encode(), after.encode()))

notes = Path('release/NOTES.md').read_text(encoding='utf-8')
repo = os.environ['GITHUB_REPOSITORY']
Path('dist').mkdir(exist_ok=True)
Path('dist/NOTES.md').write_text(notes.replace('{tag}', tag).replace('{repo}', repo), encoding='utf-8')
with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as out:
    print(f'tag={tag}', file=out)
print(f'Building {tag}')
