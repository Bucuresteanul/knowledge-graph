(function(root){'use strict';
function counts(rows){const m=new Map();for(const r of rows){const a=m.get(r.u)||[];a.push(r);m.set(r.u,a);}return m;}
function compare(actual,expected){const a=counts(actual),e=counts(expected);
const missing=[],extra=[],duplicates=[],pathDifferences=[];
for(const [url,rows] of e){const found=a.get(url)||[];if(!found.length)missing.push({url,expected:rows});else if(!rows.some(w=>found.some(f=>Array.isArray(f.path)&&Array.isArray(w.path)&&w.path.every((part,i)=>f.path[f.path.length-w.path.length+i]===part))))pathDifferences.push({url,expected:rows,actual:found});}
for(const [url,rows] of a){if(!e.has(url))extra.push({url,actual:rows});if(rows.length>1)duplicates.push({url,actual:rows});}
return {actual:actual.length,actualUnique:a.size,expected:expected.length,expectedUnique:e.size,missing,extra,duplicates,pathDifferences};
}
function parseHTML(html,doc){if(!/<!DOCTYPE\s+NETSCAPE-Bookmark-file-1\s*>/i.test(html))throw Error('No es una exportación Netscape HTML');
const template=doc.createElement('template');template.innerHTML=html;const rows=[],folders=[];let pending=null;function walk(node,path){for(const el of node.children){const tag=el.tagName;if(tag==='H3'){pending=el.textContent;continue;}if(tag==='DL'){const folder=pending;pending=null;const next=folder!==null?[...path,folder]:path;if(folder!==null)folders.push(next);walk(el,next);pending=null;continue;}if(tag==='A'){if(el.hasAttribute('href'))rows.push({u:el.getAttribute('href'),t:el.textContent,p:path.join(' / '),path:[...path]});pending=null;continue;}if(['DT','DD','P'].includes(tag))walk(el,path);}}
walk(template.content,[]);if(!rows.length)throw Error('Archivo sin marcadores reconocibles');return {rows,folders};}
const api={compare,parseHTML};root.KGAudit=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
