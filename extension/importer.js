(function(root){'use strict';
function url(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
function plan(incoming,existing){const seen=new Set(existing.map(r=>url(r.u)).filter(Boolean)),items=[];let duplicates=0,invalid=0;for(const r of incoming){const u=url(r.u);if(!u){invalid++;continue;}if(seen.has(u)){duplicates++;continue;}if(!Array.isArray(r.path)||r.path.length>40||r.path.some(x=>typeof x!=='string'||x.length>255)){invalid++;continue;}seen.add(u);items.push({u,t:String(r.t||u).slice(0,1024),path:r.path.map(x=>x.trim()||'Untitled')});}return {items,duplicates,invalid};}
async function apply(items,parent,create,folderName,progress=()=>{}){if(!items.length||items.length>10000||!parent)throw Error('Invalid import plan');const folders=new Map(),created=[];let rootFolder;try{rootFolder=await create({parentId:parent,title:folderName});folders.set('[]',rootFolder.id);for(const r of items){let p=rootFolder.id;for(let i=1;i<=r.path.length;i++){const k=JSON.stringify(r.path.slice(0,i));if(!folders.has(k)){const n=await create({parentId:p,title:r.path[i-1]});folders.set(k,n.id);}p=folders.get(k);}const n=await create({parentId:p,title:r.t,url:r.u});created.push({id:n.id,url:r.u});progress(created.length,items.length);}return {created,root:rootFolder.id,error:null};}catch(e){return {created,root:rootFolder?.id??null,error:String(e.message||e)};}}
// Match existing folders without changing any native names or paths.
const norm=s=>String(s).normalize('NFKC').trim().replace(/^[\p{Extended_Pictographic}\p{Symbol}\uFE0F\u200D]+\s+/u,'').toLowerCase();
function destinations(tree){const out=[];function visit(n,path,blocked,depth){if(n.type==='separator'||n.url!==undefined)return;const deny=blocked||!!n.unmodifiable||n.folderType==='managed';const next=depth?[...path,n.title||'']:path;if(depth&&!deny)out.push({id:String(n.id),path:next,parentId:String(n.parentId??''),title:n.title||'',childNames:(n.children||[]).filter(c=>c.type!=='separator'&&c.url===undefined).map(c=>norm(c.title||''))});for(const c of n.children||[])visit(c,next,deny,depth+1);}for(const n of tree)visit(n,[],false,0);return out;}
function conservativePlan(items,tree){
 const dirs=destinations(tree),groups=new Map();
 for(const r of items){const key=JSON.stringify(r.path);if(!groups.has(key))groups.set(key,{key,path:r.path,items:[]});groups.get(key).items.push(r);}
 if(groups.size>1000)throw Error('Maximum 1,000 source folders per import');
 // Prefer the longest matching suffix; refuse all ties and paths without a folder.
 for(const g of groups.values()){let score=0,best=[];const a=g.path.map(norm);for(const d of dirs){const b=d.path.map(norm);let k=0;while(k<a.length&&k<b.length&&a[a.length-1-k]===b[b.length-1-k]&&a[a.length-1-k])k++;if(k>score){score=k;best=[d];}else if(k&&k===score)best.push(d);}g.match=best.length===1?best[0]:null;g.ambiguous=best.length>1;}
 return [...groups.values()];
}
function resolveConservative(groups,choices,target,tree){
 const dirs=destinations(tree),byId=new Map(dirs.map(d=>[d.id,d])),actions=[],reserved=new Set();let skipped=0;
 for(const g of groups){const c=choices.get(g.key)||{mode:g.match?'match':'skip'};
 if(c.mode==='skip'){skipped+=g.items.length;continue;}
 if(c.mode==='match'){if(!g.match||!byId.has(g.match.id))throw Error('Matched destination unavailable');actions.push({parent:g.match.id,items:g.items});continue;}
 const fallback=byId.get(String(c.target||target));if(!fallback)throw Error('Destination unavailable');
 if(c.mode==='target'){actions.push({parent:fallback.id,items:g.items});continue;}
 if(c.mode!=='create')throw Error('Invalid import choice');
 const title=String(c.title||'').trim(),key=JSON.stringify([fallback.id,norm(title)]);
 if(!title||title.length>255||fallback.childNames.includes(norm(title))||reserved.has(key))throw Error('Missing or conflicting new folder name: '+title);
 reserved.add(key);actions.push({parent:fallback.id,title,items:g.items});
 }
 return {actions,skipped,count:actions.reduce((n,a)=>n+a.items.length,0)};
}
async function applyConservative(actions,create,progress=()=>{}){const created=[];const total=actions.reduce((n,a)=>n+a.items.length,0);if(!total||total>10000)throw Error('Invalid import plan');try{for(const a of actions){const parent=a.title?(await create({parentId:a.parent,title:a.title})).id:a.parent;for(const r of a.items){const n=await create({parentId:parent,title:r.t,url:r.u});created.push({id:n.id,url:r.u});progress(created.length,total);}}return {created,error:null};}catch(e){return {created,error:String(e.message||e)};}}
const api={url,plan,apply,destinations,conservativePlan,resolveConservative,applyConservative};root.KGImport=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
