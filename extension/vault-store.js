/* Only encrypted KGVAULT1 bytes are stored in the extension origin. */
(function(root){'use strict';
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('kg-encrypted-session',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Cierra otras ventanas de Knowledge Graph'));});}
async function run(mode,fn){const d=await db();try{return await new Promise((ok,no)=>{const tx=d.transaction('vault',mode),req=fn(tx.objectStore('vault'));tx.oncomplete=()=>ok(req.result);tx.onerror=()=>no(tx.error||req.error);tx.onabort=()=>no(tx.error||Error('Operación cancelada'));});}finally{d.close();}}
function check(bytes){if(!(bytes instanceof Uint8Array)||bytes.length<=52||bytes.length>64*1024*1024+52||new TextDecoder().decode(bytes.slice(0,8))!=='KGVAULT1')throw Error('Formato de bóveda inválido');return bytes;}
const api={read:async()=>{const v=await run('readonly',s=>s.get('session'));return v?check(v):null;},save:async bytes=>run('readwrite',s=>s.put(check(bytes),'session')),remove:async()=>run('readwrite',s=>s.delete('session')),check};
root.KGVaultStore=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
