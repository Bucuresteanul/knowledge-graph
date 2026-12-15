#!/usr/bin/env python3
"""Build a single auditable candidate; never publish or certify native compatibility."""
import argparse, hashlib, json, pathlib, shutil, subprocess, sys, tempfile, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TARGETS = ('opera', 'chrome', 'edge', 'firefox')
ENGINES = ('CORE-ENGINE.js', 'COGNITIVE-ENGINE.js', 'REASONING-ENGINE.js',
           'SECURITY-ENGINE.js', 'LICENSE', 'icons/icon128.png')

def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)

def build(target, dest):
    if target == 'opera':
        # The canonical extension is the Opera variant.
        with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for p in sorted((ROOT/'extension').rglob('*')):
                if not p.is_file(): continue
                info = zipfile.ZipInfo(p.relative_to(ROOT/'extension').as_posix(), (2026,12,15,0,0,0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                z.writestr(info, p.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    elif target == 'firefox':
        run(sys.executable, 'tools/build-firefox.py', str(dest))
    else:
        run(sys.executable, 'tools/build-chromium.py', target, str(dest))

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def validate(target, a, b):
    if digest(a) != digest(b): raise ValueError('Non-reproducible package')
    with zipfile.ZipFile(a) as z:
        if z.testzip() is not None: raise ValueError('Corrupt ZIP')
        expected = {p.relative_to(ROOT/'extension').as_posix() for p in (ROOT/'extension').rglob('*') if p.is_file()}
        if len(z.namelist()) != len(expected) or set(z.namelist()) != expected:
            raise ValueError('Unexpected or duplicate archive paths')
        m = json.loads(z.read('manifest.json'))
        canonical = json.loads((ROOT/'extension/manifest.json').read_text())
        if m['version'] != canonical['version'] or m['author'] != 'BanIKa': raise ValueError('Identity/version mismatch')
        if m.get('host_permissions') or m.get('optional_host_permissions'): raise ValueError('Unexpected host permissions')
        if m.get('manifest_version') != 3: raise ValueError('Unexpected manifest version')
        if any(z.read(n) != (ROOT/'extension'/n).read_bytes() for n in ENGINES): raise ValueError('Engine/brand drift')
        expected_permissions = {'bookmarks'} if target == 'firefox' else {'bookmarks','activeTab','scripting','favicon'}
        if set(m['permissions']) != expected_permissions: raise ValueError('Permission drift')
        if target == 'opera':
            if m != canonical: raise ValueError('Opera manifest drift')
            if any(z.read(n) != (ROOT/'extension'/n).read_bytes() for n in expected): raise ValueError('Opera source drift')
            with tempfile.TemporaryDirectory() as d:
                z.extractall(d)
                for p in pathlib.Path(d).rglob('*.js'): run('node','--check',str(p))
        elif target == 'firefox':
            run(sys.executable, 'tools/test-firefox.py')
        else:
            run(sys.executable, 'tools/test-chromium.py', target)
        return m['version']

def prepare(target, output):
    output = output.resolve()
    if output == ROOT or ROOT in output.parents: raise ValueError('Output must be outside source tree')
    if output.exists(): raise ValueError('Use a new output directory; never reuse old artifacts')
    # Common tests run first; a shared engine failure blocks every target.
    for p in sorted((ROOT/'tests').glob('*.cjs')): run('node', str(p))
    with tempfile.TemporaryDirectory() as d:
        a,b = pathlib.Path(d)/'a.zip',pathlib.Path(d)/'b.zip'
        build(target,a); build(target,b)
        version = validate(target,a,b)
        output.mkdir(parents=True, exist_ok=False)
        dest = output/f'KG-{target.upper()}-{version}-RC.zip'
        shutil.copyfile(a,dest)
        result = {'target':target,'version':version,'sha256':digest(dest),'file':dest.name,
                  'state':'STATIC_PASS','native_smoke':'PENDING','store_review':'PENDING',
                  'publish_authorized':False}
        (output/'candidate.json').write_text(json.dumps(result,indent=2)+'\n')
        print(json.dumps(result))

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('target', choices=TARGETS)
    p.add_argument('output', type=pathlib.Path)
    args=p.parse_args()
    prepare(args.target,args.output)
