(function(root){'use strict';
const base='https://github.com/Bucuresteanul/knowledge-graph/issues/new';
function draft(title,body){title=String(title).trim();body=String(body).trim();if(!title||title.length>100||!body||body.length>2000)throw Error('Title: 1–100; text: 1–2000 characters');return {title,body:body+'\n\nExtension version: 1.2.0'};}
function href(x){const url=new URL(base);url.searchParams.set('title',x.title);url.searchParams.set('body',x.body);return url.href;}
root.KGFeedback={draft,href,base};if(typeof module!=='undefined')module.exports=root.KGFeedback;
})(globalThis);
