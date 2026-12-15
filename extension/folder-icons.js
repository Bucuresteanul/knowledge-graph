(function(root){'use strict';
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const symbols=['⚙','✦','▤','⌕','◆','✎','✚','◎','⌖','◇','▱'];
function identities(folders){const map=new Map(),used=new Set();for(const f of [...folders].sort((a,b)=>String(a.id).localeCompare(String(b.id)))){const key=String(f.id);let code=/^\d+$/.test(key)?BigInt(key).toString(36).toUpperCase():hash(key).toString(36).toUpperCase();if(used.has(code)){let n=1;while(used.has(code+'-'+n))n++;code+='-'+n;}used.add(code);map.set(key,{code,hue:hash(key)%360,symbol:symbols[hash((f.path||[]).join('/'))%symbols.length]});}return map;}
function virtual(id){return {code:String(id).slice(0,4).toUpperCase(),hue:hash(id)%360,symbol:symbols[Number.isInteger(id)?id%symbols.length:hash(id)%symbols.length]};}
root.KGFolderIcons={identities,virtual};if(typeof module!=='undefined')module.exports=root.KGFolderIcons;
})(globalThis);
