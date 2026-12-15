#!/usr/bin/env python3
"""Static package regression; no native browser is launched."""
import hashlib, json, pathlib, re, subprocess, sys, tempfile, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
targets = sys.argv[1:] or ['chrome','edge']
assert all(t in ('chrome','edge') for t in targets)
with tempfile.TemporaryDirectory() as d:
    d=pathlib.Path(d)
    for target in targets:
        a,b=d/(target+'.zip'),d/(target+'2.zip')
        for f in [a,b]:
            subprocess.run([sys.executable,str(ROOT/'tools/build-chromium.py'),target,str(f)],check=True,capture_output=True)
        assert hashlib.sha256(a.read_bytes()).digest()==hashlib.sha256(b.read_bytes()).digest()
        with zipfile.ZipFile(a) as z:
            assert z.testzip() is None
            m=json.loads(z.read('manifest.json'))
            assert m['version']=='1.2.0' and m['author']=='BanIKa'
            assert 'developer' not in m and 'host_permissions' not in m
            assert set(m['permissions'])=={'activeTab','bookmarks','scripting','favicon'}
            assert 'connect-src \'none\'' in m['content_security_policy']['extension_pages']
            assert 'img-src \'self\' data:' in m['content_security_policy']['extension_pages']
            assert m['background']=={'service_worker':'autostart.js'}
            assert all(not x.startswith('/') and '..' not in pathlib.PurePosixPath(x).parts for x in z.namelist())
            assert set(z.namelist()) == {p.relative_to(ROOT/'extension').as_posix() for p in (ROOT/'extension').rglob('*') if p.is_file()}
            for name in ['index.html','popup.html']:
                html=z.read(name).decode()
                assert 'BanIKa' in html and 'icons/icon' in html
                for path in re.findall(r'<script src="([^"]+)"',html):
                    assert path in z.namelist()
            assert '1.2.0' in z.read('index.html').decode()
            assert b'Extension version: 1.2.0' in z.read('feedback.js')
            assert z.read('demo.js')==(ROOT/'extension/demo.js').read_bytes()
            for item in ['CORE-ENGINE.js','COGNITIVE-ENGINE.js','REASONING-ENGINE.js','SECURITY-ENGINE.js','LICENSE','NOTICE.txt','icons/icon128.png']:
                assert z.read(item)==(ROOT/'extension'/item).read_bytes()
            p=d/target; z.extractall(p)
            for js in p.glob('*.js'): subprocess.run(['node','--check',str(js)],check=True,capture_output=True)
        print(target+': deterministic ZIP, manifest, permissions, branding, source parity, JS syntax passed')
