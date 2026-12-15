(function(root){'use strict';
const key='kg-folder-prefix-journal-v1';
function plan(tree,icon){const out=[];function visit(n,depth,blocked){const managed=blocked||!!n.unmodifiable;const t=String(n.title||'');if(n.url!==undefined)return;if(depth>=2&&!managed&&!n.folderType&&t&&!/^[\p{Extended_Pictographic}\p{Symbol}]/u.test(t))out.push({id:String(n.id),before:t,after:icon(t)+' '+t});for(const c of n.children||[])visit(c,depth+1,managed);}for(const n of tree)visit(n,0,false);return out;}
function read(storage=localStorage){try{const j=JSON.parse(storage.getItem(key));return j?.version===1&&Array.isArray(j.entries)?j:null;}catch{return null;}}
function save(j,storage=localStorage){storage.setItem(key,JSON.stringify(j));}
async function run(entries,api,persist,undo=false){const results={changed:0,conflicts:0};for(const e of entries){try{const current=(await api.get(e.id))[0];const from=undo?e.after:e.before,to=undo?e.before:e.after;if(!current||current.url!==undefined||current.unmodifiable||current.folderType){results.conflicts++;continue;}if(current.title===to)continue;if(current.title!==from){results.conflicts++;continue;}await api.update(e.id,{title:to});results.changed++;}catch{results.conflicts++;}await persist();}return results;}
root.KGFolderPrefix={key,plan,read,save,run};if(typeof module!=='undefined')module.exports=root.KGFolderPrefix;
})(globalThis);
