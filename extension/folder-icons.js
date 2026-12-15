(function(root){'use strict';
function identities(folders){const map=new Map();const sorted=[...folders].sort((a,b)=>String(a.id).localeCompare(String(b.id),'en',{numeric:true}));for(const [i,f] of sorted.entries())map.set(String(f.id),{code:(i+1).toString(36).toUpperCase(),hue:(i*137.508)%360});return map;}
root.KGFolderIcons={identities};if(typeof module!=='undefined')module.exports=root.KGFolderIcons;
})(globalThis);
