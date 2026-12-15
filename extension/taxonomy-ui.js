(function(root){'use strict';
const $=id=>document.getElementById(id),t=s=>root.KGI18n.t(s);
let current=null,custom=null;
const storageKey='kg-folder-profile-v1';
try{const raw=localStorage.getItem(storageKey);if(raw)custom=KGTaxonomy.validate(JSON.parse(raw));}catch{}
const lang=()=>document.documentElement.lang;
const chosen=()=> $('taxonomy-mode').value;
function active(){if(chosen()==='professional')return KGTaxonomy.professional(lang());if(chosen()==='custom')return custom;return current;}
function render(){const p=active(),out=$('taxonomy-tree');out.replaceChildren();$('taxonomy-export').disabled=!p;$('taxonomy-forget').disabled=!custom;if(!p){$('taxonomy-status').textContent=t('No hay perfil disponible.');return;}
const top=p.paths.filter(x=>x.length===1).length,depth=Math.max(0,...p.paths.map(x=>x.length));
$('taxonomy-status').textContent=top+' '+t('principales')+' · '+p.paths.length+' '+t('carpetas')+' · '+depth+' '+t('niveles');
const fragment=document.createDocumentFragment(),nodes=new Map();for(const path of [...p.paths].sort((a,b)=>a.length-b.length)){const li=document.createElement('li'),label=document.createElement('span');label.textContent='📁 '+path.at(-1);li.append(label);const ul=document.createElement('ul');li.append(ul);nodes.set(JSON.stringify(path),ul);(nodes.get(JSON.stringify(path.slice(0,-1)))||fragment).append(li);}out.append(fragment);}
function changed(){render();root.dispatchEvent(new Event('kg-taxonomy-changed'));}
$('taxonomy-mode').onchange=changed;
$('taxonomy-file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4*1024*1024)throw Error('Maximum 4 MiB');const p=KGTaxonomy.validate(JSON.parse(await f.text()));localStorage.setItem(storageKey,JSON.stringify(p));custom=p;$('taxonomy-mode').value='custom';changed();}catch(err){$('taxonomy-status').textContent=err.message;}finally{e.target.value='';}};
$('taxonomy-forget').onclick=()=>{try{localStorage.removeItem(storageKey);custom=null;changed();}catch(e){$('taxonomy-status').textContent=e.message;}};
$('taxonomy-export').onclick=()=>{const p=active();if(!p)return;const u=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='KG-TAXONOMY-PRIVATE.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
$('language').addEventListener('change',()=>queueMicrotask(changed));
root.KGTaxonomyUI={refresh(folders){try{current=KGTaxonomy.fromFolders(folders);}catch{current=null;}render();},route(items){const p=active();if(!p)throw Error(t('No hay perfil disponible.'));return KGTaxonomy.route(p,items,KGAutomation,lang(),chosen()==='professional');},signature(){return JSON.stringify([chosen(),lang(),active()]);}};
render();
})(globalThis);
