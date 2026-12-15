(function(root){'use strict';
function project(session,hist){
 if(!session||session.schema_version!==3||!Array.isArray(session.resources)||!Array.isArray(session.projects))throw Error('Sesión incompatible');
 const ids=new Map(),urls=new Set();for(const r of session.resources){if(!r||!r.id||!r.u||ids.has(r.id)||urls.has(r.u)||!Array.isArray(r.projects)||!Array.isArray(r.relations))throw Error('Identidad o ficha inválida');ids.set(r.id,r);urls.add(r.u)}
 for(const [id,url] of Object.entries(hist.identities))if(ids.get(id)?.u!==url)throw Error('Identidad canónica ausente o modificada');
 const key=(...x)=>JSON.stringify(x), knownEdges=new Map(hist.edges.map(e=>[key(...e.slice(0,3)),e[3]])), knownProjects=new Set(hist.proposals.map(e=>key(...e)));
 const projects=new Map(session.projects.map(p=>[p,0])),areas=new Map(),sources=new Map(),relations=[],rows=[];
 for(const r of session.resources){const area=r.p.split(' / ')[0];areas.set(area,(areas.get(area)||0)+1);sources.set(r.source,(sources.get(r.source)||0)+1);
 for(const p of new Set(r.projects))projects.set(p,(projects.get(p)||0)+1);
 const q=Object.hasOwn(hist.quality,r.id)?hist.quality[r.id]:null;
 for(const e of r.relations){const target=ids.get(e.target);if(!target)throw Error('Relación sin destino');relations.push({source:r.id,target:e.target,type:e.type,from:r.t,to:target.t,history:knownEdges.get(key(r.id,e.target,e.type))||'Sin expediente CE-03 coincidente'})}
 rows.push({id:r.id,title:r.t,area,path:r.p,source:r.source,projects:[...new Set(r.projects)],proposals:r.projects.filter(p=>knownProjects.has(key(r.id,p))),documents:(r.documents||[]).length,relations:r.relations.length,quality:q,notes:!!r.notes_user,review:r.evolution?.review?.state||'',status:r.status});}
 return {rows,relations,projects:[...projects],areas:[...areas],sources:[...sources],metrics:{resources:rows.length,documents:rows.reduce((n,r)=>n+r.documents,0),relations:relations.length,projects:projects.size,notes:rows.filter(r=>r.notes).length,historical:rows.filter(r=>r.quality).length}};
}
const api={project};if(typeof module!=='undefined')module.exports=api;else root.KGCore=api;
})(globalThis);