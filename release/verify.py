"""Test the finished ZIPs, including both plugins running from extracted files."""
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile


def run(script, data):
    raw = subprocess.check_output(['node', str(script), '--json'], input=data.encode())
    return json.loads(raw)


def verify(tag):
    dist = Path(__file__).resolve().parents[1] / 'dist'
    root = f'MAX-COOKING-{tag}'
    full = f'{root}-Showtime.zip'
    plugin = f'MAX-COOKING-plugins-{tag}.zip'
    score = 'xQc-Mark-v5.zip'
    folder = dist / tag
    assert {p.name for p in folder.iterdir()} == {full, plugin, score}
    notes = (dist / 'NOTES.md').read_text(encoding='utf-8')
    checksums = []
    for name in (full, plugin, score):
        assert f'/releases/download/{tag}/{name})' in notes
        path = folder / name
        with ZipFile(path) as archive, TemporaryDirectory() as tmp:
            assert archive.testzip() is None
            for entry in archive.namelist():
                parts = set(entry.lower().split('/'))
                assert not parts & {'macau', 'samples', 'comparison', 'preview', '.local', '..'}, entry
                assert not entry.lower().endswith(('.project.json', '.gguf', '.dpapi', '.log')), entry
            archive.extractall(tmp)
            base = Path(tmp) / root if name == full else Path(tmp)
            assert (base / 'LICENSE').is_file()
            if name == full:
                assert (base / 'MAX COOKING.exe').stat().st_size > 0
                assert tag + '</title>' in (base / 'index.html').read_text(encoding='utf-8')
                words = (base / 'Words.html').read_text(encoding='utf-8')
                assert words.count('<article>') >= 228 and 'id="replay"' not in words
                sheet = (base / 'J1-J5-EN-ZH.csv').read_bytes().decode('utf-8-sig')
                assert len(list(csv.reader(io.StringIO(sheet)))) >= 101
                for line in (base / 'SHA256SUMS.txt').read_text(encoding='utf-8').splitlines():
                    digest, member = line.split('  ', 1)
                    assert sha256((base / member).read_bytes()).hexdigest() == digest, member
            if name != score:
                generator = base / 'plugins/max-cooking'
                for host in ('codex', 'claude'):
                    manifest = generator / f'.{host}-plugin/plugin.json'
                    assert json.loads(manifest.read_bytes())['version'] == tag[1:]
                assert '不保证 Claude Code 可用' in (base / 'plugins/README.md').read_text(encoding='utf-8')
                result = run(generator / 'skills/xqcify/scripts/cook.cjs',
                             json.dumps({'text': 'Build a timer.', 'seed': 123}))
                assert result['stage'] == 'done' and 'timer' in result['prompt']
            if name != plugin:
                assert (base / 'xQc-Mark.html').is_file()
            result = run(base / 'mark-plugin/xqc-mark/scripts/score.cjs', 'Build a timer.')
            assert 0 <= result['mark']['score'] <= 100
        checksums.append(f'{sha256(path.read_bytes()).hexdigest()}  {name}\n')
        print('Verified', name)
    (dist / 'SHA256SUMS.txt').write_bytes(''.join(checksums).encode())


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O to enable release checks')
    verify(sys.argv[1])
