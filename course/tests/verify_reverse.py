"""Compile only the prepared learning programs; verify output and two local patches."""
import concurrent.futures
import json
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
LEVELS = json.loads((ROOT / 'reverse-course.json').read_text())['levels']
PATCHES = {'r16': (b'MODE_A\0', b'MODE_B\0', 'MODE_B\n'),
           'r18': (b'LAB_OK ', b'LAB_GO ', 'LAB_GO 21\n')}


def verify(level):
    with tempfile.TemporaryDirectory() as folder:
        source = ROOT / 'reverse-examples' / (level['id'] + '.cpp')
        binary = Path(folder) / 'example'
        build = subprocess.run(['g++', '-std=c++17', '-Wall', '-Wextra', '-Wpedantic',
                                '-O0', '-g', str(source), '-o', str(binary)],
                               capture_output=True, text=True, timeout=30)
        if build.returncode:
            return dict(id=level['id'], ok=False, error=build.stderr)
        run = subprocess.run([str(binary)], capture_output=True, text=True, timeout=5)
        result = dict(id=level['id'], ok=run.returncode == 0 and run.stdout == level['output']
                      and (not build.stderr or level['id'] == 'book-original'),
                      warnings=build.stderr, actual=run.stdout, expected=level['output'])
        if level['id'] in PATCHES:
            old, new, expected = PATCHES[level['id']]
            data = binary.read_bytes()
            assert len(old) == len(new) and data.count(old) == 1
            patched = Path(folder) / 'example-patched'
            patched.write_bytes(data.replace(old, new, 1))
            patched.chmod(0o700)
            changed = subprocess.run([str(patched)], capture_output=True, text=True, timeout=5)
            patch_ok = changed.returncode == 0 and changed.stdout == expected and patched.stat().st_size == binary.stat().st_size
            result.update(patch_ok=patch_ok, patched_output=changed.stdout)
            result['ok'] = result['ok'] and patch_ok
        return result


if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(verify, LEVELS + [dict(id='book-original', output='Hello World\n')]))
    (ROOT / 'reverse-validation.json').write_text(json.dumps(results, ensure_ascii=False, indent=2))
    for result in results:
        if not result['ok']:
            print(json.dumps(result, ensure_ascii=False, indent=2))
    print(f"Passed {sum(r['ok'] for r in results)}/{len(results)}; original book example retains unused-parameter warnings.")
    raise SystemExit(0 if all(r['ok'] for r in results) else 1)
