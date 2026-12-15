(function(root){'use strict';
function localUrl(u,getURL){try{const p=new URL(u);if(!['http:','https:'].includes(p.protocol)||p.username||p.password)return null;const out=new URL(getURL('/_favicon/'));if(out.protocol!=='chrome-extension:')return null;out.searchParams.set('pageUrl',p.href);out.searchParams.set('size','32');return out.href;}catch{return null;}}
function node(r){const box=document.createElement('span');box.className='resource-icon kg-favicon';box.setAttribute('aria-hidden','true');box.textContent='🌐';const url=localUrl(r.u,path=>chrome.runtime.getURL(path));if(url){const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>{box.classList.add('has-image');});img.addEventListener('error',()=>{img.remove();box.classList.remove('has-image');});img.src=url;box.append(img);}return box;}
root.KGResourceIcons={localUrl,node};if(typeof module!=='undefined')module.exports=root.KGResourceIcons;
})(globalThis);
