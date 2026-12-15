#!/usr/bin/env python3
"""Static package regression. No Firefox binary is launched."""
import hashlib,json,pathlib,subprocess,sys,tempfile,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d:
 d=pathlib.Path(d);a=d/'a.zip';b=d/'b.zip'
 for f in [a,b]:subprocess.run([sys.executable,str(ROOT/'tools/build-firefox.py'),str(f)],check=True,capture_output=True)
 assert hashlib.sha256(a.read_bytes()).digest()==hashlib.sha256(b.read_bytes()).digest()
 with zipfile.ZipFile(a) as z:
  m=json.loads(z.read('manifest.json')); assert m['manifest_version']==3 and m['version']=='1.3.0'
  assert m['author']=='BanIKa' and m['permissions']==['bookmarks'] and 'host_permissions' not in m
  assert m['background']=={'scripts':['autostart.js']}
  assert m['browser_specific_settings']['gecko']['data_collection_permissions']=={'required':['none']}
  assert 'connect-src \'none\'' in m['content_security_policy']['extension_pages']
  for n in ('CORE-ENGINE.js','COGNITIVE-ENGINE.js','REASONING-ENGINE.js','SECURITY-ENGINE.js','LICENSE','icons/icon128.png'):
   assert z.read(n)==(ROOT/'extension'/n).read_bytes()
  h=z.read('index.html').decode()
  assert not any('data-view="'+v+'"' in h for v in ['ai','semantic','mcp'])
  assert b'document.modelContext' not in z.read('advanced-ui.js')
  assert b'root.SemanticEmbedder' not in z.read('automation-ui.js')
  assert b'scripting.executeScript' not in z.read('popup.js')
  assert b'searchParams.set' not in z.read('feedback.js')
  assert b'browser.bookmarks.getTree()' in z.read('app.js')
  assert b'browser.bookmarks.create(data)' in z.read('advanced-ui.js')
  assert b'browser.bookmarks.remove(id)' in z.read('advanced-ui.js')
  assert b'chrome.' not in b''.join(z.read(n) for n in ['app.js','advanced-ui.js','autostart.js','release-ui.js','resource-icons.js','popup.js'])
  for n in z.namelist():
   if n.endswith('.js'):
    p=d/pathlib.Path(n).name;p.write_bytes(z.read(n));subprocess.run(['node','--check',str(p)],check=True,capture_output=True)
  code="const a=require(process.argv[1]);const f=require(process.argv[2]);const tree=[{id:'root',title:'',children:[{id:'sep',type:'separator',title:''},{id:'folder',title:'Test',children:[{id:'1',title:'Example',url:'https:'+'//example.test/'}]}]}];if(a.inventory(tree).rows.length!==1||a.inventory(tree).folders.length!==1)throw Error('separator');let u=f.href(f.draft('test','private'));if(new URL(u).search)throw Error('feedback leak');"
  subprocess.run(['node','-e',code,str(d/'adapter.js'),str(d/'feedback.js')],check=True,capture_output=True)
print('Firefox deterministic ZIP, manifest, no-transmission feature gates, canonical engine parity, JS syntax, synthetic adapter and feedback tests passed. Native execution not tested.')
