#!/usr/bin/env python3
"""Build a local-only, unsigned Firefox desktop candidate from one canonical source."""
import argparse, json, pathlib, re, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
def replace_once(s, old, new):
    assert s.count(old)==1, old
    return s.replace(old,new)
def build(dest):
    src=ROOT/'extension'
    m=json.loads((src/'manifest.json').read_text())
    m.pop('developer',None)
    m['permissions']=['bookmarks']
    m['background']={'scripts':['autostart.js']}
    m['browser_specific_settings']={'gecko':{'id':'knowledge-graph@patoshi.agency','strict_min_version':'140.0','data_collection_permissions':{'required':['none']}}}
    # Local-only candidate deliberately disables unavailable/untested native AI, WebMCP,
    # active-page capture and prefilled outbound feedback. No host permissions added.
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for p in sorted(src.rglob('*')):
            if not p.is_file(): continue
            name=p.relative_to(src).as_posix()
            data=p.read_bytes()
            if name=='manifest.json':
                data=(json.dumps(m,ensure_ascii=False,indent=2)+'\n').encode()
            elif name in {'index.html','popup.html','app.js','advanced-ui.js','autostart.js','release-ui.js','resource-icons.js','popup.js','automation-ui.js','ai-ui.js','feedback.js','adapter.js','i18n.js'}:
                s=data.decode()
                if name in {'index.html','popup.html','app.js','i18n.js','advanced-ui.js'}:
                    s=re.sub(r'(?<![./])\bOpera\b(?![./])','Firefox',s)
                if name=='index.html':
                    for view in ('ai','semantic','mcp'):
                        s,n=re.subn(r'<button data-view="'+view+r'">.*?</button>','',s); assert n==1
                    s=replace_once(s,'Al abrir GitHub se comparte este texto con GitHub. Allí podrás decidir si lo publicas; puede ser público y requiere cuenta.','Copia el texto manualmente si decides publicar una propuesta. Abrir GitHub no transmite el borrador.')
                if name=='i18n.js':
                    s=replace_once(s,'["Al abrir GitHub se comparte este texto con GitHub. Allí podrás decidir si lo publicas; puede ser público y requiere cuenta.", "Opening GitHub shares this text with GitHub. You then decide whether to publish it; it may be public and requires an account.", "Deschiderea GitHub transmite acest text către GitHub. Acolo decizi dacă îl publici; poate fi public și necesită cont."]','["Copia el texto manualmente si decides publicar una propuesta. Abrir GitHub no transmite el borrador.", "Copy the text manually if you decide to submit feedback. Opening GitHub does not transmit the draft.", "Copiază manual textul dacă decizi să trimiți o propunere. Deschiderea GitHub nu transmite ciorna."]')
                if name=='popup.html':
                    s=replace_once(s,'<button id="summary">Resumir página actual</button>','')
                if name=='popup.js':
                    s='\n'.join(line for line in s.splitlines() if not line.startswith("document.getElementById('summary').onclick="))+'\n'
                    assert 'scripting.executeScript' not in s
                if name=='app.js':
                    s=replace_once(s,'await new Promise((resolve,reject)=>chrome.bookmarks.getTree(t=>chrome.runtime.lastError?reject(Error(chrome.runtime.lastError.message)):resolve(t)))','await browser.bookmarks.getTree()')
                if name=='advanced-ui.js':
                    s=replace_once(s,'new Promise((ok,no)=>chrome.bookmarks.getTree(v=>chrome.runtime.lastError?no(Error(chrome.runtime.lastError.message)):ok(v)))','browser.bookmarks.getTree()')
                    s=replace_once(s,'new Promise((ok,no)=>chrome.bookmarks.create(data,v=>chrome.runtime.lastError?no(Error(chrome.runtime.lastError.message)):ok(v)))','browser.bookmarks.create(data)')
                    s=replace_once(s,'new Promise((ok,no)=>chrome.bookmarks.remove(id,()=>chrome.runtime.lastError?no(Error(chrome.runtime.lastError.message)):ok()))','browser.bookmarks.remove(id)')
                    s=s.replace('document.modelContext','null').replace('root.SemanticEmbedder','undefined').replace('root.DecisionModel','undefined')
                    s=replace_once(s,'for(const f of KGBookmarks.inventory(tree).folders){','for(const f of KGBookmarks.inventory(tree).folders.filter(f=>!tree.some(n=>String(n.id)===f.id))){')
                if name=='automation-ui.js': s=s.replace('root.SemanticEmbedder','undefined')
                if name=='ai-ui.js': s=s.replace('root.LanguageModel','undefined')
                if name=='adapter.js':
                    s=replace_once(s,'function visit(n,path){','function visit(n,path){if(n.type==="separator")return;')
                    s=replace_once(s,'function render(n){','function render(n){if(n.type==="separator")return "";')
                if name=='feedback.js':
                    s=replace_once(s,"const url=new URL(base);url.searchParams.set('title',x.title);url.searchParams.set('body',x.body);return url.href;","return base;")
                s=s.replace('chrome.','browser.')
                data=s.encode()
            info=zipfile.ZipInfo(name,(2026,12,15,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
            z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None
        for n in ('CORE-ENGINE.js','COGNITIVE-ENGINE.js','REASONING-ENGINE.js','SECURITY-ENGINE.js','LICENSE','icons/icon128.png'):
            assert z.read(n)==(src/n).read_bytes()
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('output',type=pathlib.Path);build(p.parse_args().output)
