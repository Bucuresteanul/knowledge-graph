(function(root){'use strict';
function inventory(tree){const rows=[],folders=[];function visit(n,path){if(n.url!==undefined){rows.push({id:String(n.id),t:n.title||n.url,u:n.url,h:host(n.url),p:path.join(' / '),path:[...path],kind:'bookmark',projects:[],tags:[],relations:[]});}else{if(n.title)folders.push({id:String(n.id),path:[...path,n.title]});for(const c of n.children||[])visit(c,n.title?[...path,n.title]:path);}}for(const n of tree)visit(n,[]);return {rows,folders};}
function host(u){try{return new URL(u).hostname;}catch{return '';}}
function duplicates(rows){const m=new Map();for(const r of rows){if(!m.has(r.u))m.set(r.u,[]);m.get(r.u).push(r);}return [...m.values()].filter(g=>g.length>1);}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function exportHTML(tree){function render(n){if(n.url!==undefined)return '<DT><A HREF="'+escape(n.url)+'">'+escape(n.title||n.url)+'</A>\n';return (n.title?'<DT><H3>'+escape(n.title)+'</H3>\n':'')+'<DL><p>\n'+(n.children||[]).map(render).join('')+'</DL><p>\n';}return '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n'+tree.map(render).join('');}
const api={inventory,duplicates,exportHTML};root.KGBookmarks=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
