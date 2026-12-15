#!/usr/bin/env python3
"""Build a deterministic Chromium candidate from the canonical Opera source.
No network, no dependencies, no private assets, no changes to extension/.
Usage: python tools/build-chromium.py chrome|edge OUTPUT.zip
"""
import argparse, json, pathlib, zipfile, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
# Preserve public examples and source provenance; adapt only product UI labels.
UI = {'index.html','popup.html','app.js','i18n.js','local-ai.js','semantic.js','advanced-ui.js'}
TARGETS = {'chrome': 'Chrome', 'edge': 'Edge'}
VERSION = '1.1.0'
def build(target, dest):
    src = ROOT / 'extension'
    manifest = json.loads((src / 'manifest.json').read_text())
    manifest.pop('developer', None)  # Opera-specific publisher entry; author remains.
    manifest['version'] = VERSION
    assert manifest['manifest_version'] == 3
    assert set(manifest['permissions']) == {'bookmarks','activeTab','scripting','favicon'}
    assert not manifest.get('host_permissions')
    assert manifest['background'] == {'service_worker':'autostart.js'}
    with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(src.rglob('*')):
            if not p.is_file(): continue
            name = p.relative_to(src).as_posix()
            data = p.read_bytes()
            if name == 'manifest.json':
                data = (json.dumps(manifest, ensure_ascii=False, indent=2)+'\n').encode()
            elif name in UI:
                s = data.decode()
                # Generic text; keep the explicit Opera demo links as labelled public examples.
                # Locale consistency: use same product name in static strings and translations.
                # Preserve the specific Web AI documentation link; it is an example, not instructions.
                s = re.sub(r'(?<![./])\bOpera\b(?![./])', TARGETS[target], s)
                s = s.replace('KG-OPERA-RECONCILIATION.json','KG-RECONCILIATION.json').replace('1.1.0',VERSION)
                if name == 'index.html':
                    s = s.replace('Activa Web AI en los ajustes de '+TARGETS[target]+' si tu equipo es compatible. La extensión no descarga modelos por sí sola.', 'La IA nativa es experimental; su disponibilidad depende del navegador y del equipo. La extensión no descarga modelos por sí sola.')
                data = s.encode()
            elif name == 'feedback.js':
                data = data.replace(b'Extension version: 1.1.0', b'Extension version: 1.1.0')
            # Store-ready metadata is separate; original license and mark unchanged.
            info = zipfile.ZipInfo(name, (2026,12,15,0,0,0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None
        assert 'manifest.json' in z.namelist()
        for engine in ['CORE-ENGINE.js','COGNITIVE-ENGINE.js','REASONING-ENGINE.js','SECURITY-ENGINE.js','LICENSE','icons/icon128.png']:
            assert z.read(engine) == (src/engine).read_bytes()
if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', choices=TARGETS)
    parser.add_argument('output', type=pathlib.Path)
    args = parser.parse_args()
    build(args.target,args.output)
    print(args.output)
