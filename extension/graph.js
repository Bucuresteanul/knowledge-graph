(function(root){'use strict';
function index(resources){const map=new Map(resources.map(r=>[r.id,r])),adj=new Map(),edges=[];for(const r of resources)for(const e of r.relations||[]){if(!map.has(e.target))continue;const edge={from:r.id,to:e.target,type:e.type};edges.push(edge);for(const id of new Set([edge.from,edge.to])){if(!adj.has(id))adj.set(id,[]);adj.get(id).push(edge);}}return {map,adj,edges};}
function ranked(g,q='',limit=60){const tokens=String(q).trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').split(/\s+/).filter(Boolean);return [...g.adj.keys()].map(id=>({r:g.map.get(id),degree:g.adj.get(id).length})).filter(({r})=>{const s=[r.t,r.h,r.p].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');return tokens.every(t=>s.includes(t));}).sort((a,b)=>b.degree-a.degree||a.r.t.localeCompare(b.r.t)).slice(0,limit);}
root.KGGraph={index,ranked};if(typeof module!=='undefined')module.exports=root.KGGraph;
})(globalThis);
