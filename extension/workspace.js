(function(root){'use strict';
function browse(rows,query,sort,reason){let result=query.trim()?reason.discover(rows,query,rows.length).map(x=>x.id):rows.map(x=>x.id);const map=new Map(rows.map(r=>[r.id,r]));let out=result.map(id=>map.get(id)).filter(Boolean);if(sort==='title')out.sort((a,b)=>a.t.localeCompare(b.t));if(sort==='domain')out.sort((a,b)=>a.h.localeCompare(b.h)||a.t.localeCompare(b.t));return out;}
function folderCounts(rows){const counts=new Map();for(const r of rows){let path=r.path||[];for(let i=1;i<=path.length;i++){const parts=path.slice(0,i),key=JSON.stringify(parts);const v=counts.get(key)||{path:parts,count:0};v.count++;counts.set(key,v);}}return [...counts.values()];}
function goldMetrics(rows){return {resources:rows.length,documents:rows.reduce((n,r)=>n+(r.documents||[]).length,0),relations:rows.reduce((n,r)=>n+(Array.isArray(r.relations)?r.relations.length:0),0),projects:new Set(rows.flatMap(r=>r.projects||[])).size};}
const api={browse,folderCounts,goldMetrics};root.KGWorkspace=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
