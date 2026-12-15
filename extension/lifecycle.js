/* Local user-led virtual categorisation and complete, bounded-batch native analysis. */
(function(root){'use strict';
const key='kg-taxonomy-v1',limit=10000;
function valid(p){if(!p||p.version!==1||!Array.isArray(p.custom)||!p.overrides||!p.domains)return {version:1,custom:[],overrides:{},domains:{}};return p;}
function read(storage=localStorage){try{return valid(JSON.parse(storage.getItem(key)));}catch{return valid(null);}}
function save(p,storage=localStorage){storage.setItem(key,JSON.stringify(p));}
async function digest(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');}
const identity=r=>digest(JSON.stringify([String(r.id),r.t,r.u,r.p]));
const domain=r=>r.h?digest(r.h.toLowerCase()):null;
function allowed(p,c){return Number.isInteger(c)&&c>=0&&c<=10||typeof c==='string'&&p.custom.some(x=>x.id===c);}
function label(p,c,lang,engine){return typeof c==='string'?p.custom.find(x=>x.id===c)?.name||engine.label(10,lang):engine.label(c,lang);}
function add(p,name){name=String(name).trim();if(!name||name.length>60||p.custom.length>=100||p.custom.some(x=>x.name.toLowerCase()===name.toLowerCase()))throw Error('Invalid or duplicate category');const id='c-'+crypto.randomUUID();p.custom.push({id,name});return id;}
async function correct(p,r,c,learn){if(!allowed(p,c))throw Error('Invalid category');p.overrides[await identity(r)]=c;if(learn&&r.h)p.domains[await domain(r)]=c;}
async function preferences(p,resources){const hasOwn=Object.keys(p.overrides).length,hasDomains=Object.keys(p.domains).length;if(!hasOwn&&!hasDomains)return;for(const x of resources){const k=hasOwn?await identity(x.r):null,d=hasDomains?await domain(x.r):null,own=k?p.overrides[k]:undefined,learned=d?p.domains[d]:undefined;if(allowed(p,own)){x.category=own;x.method='user';}else if(allowed(p,learned)){x.category=learned;x.method='learned-domain';}}}
function quality(r,duplicates){const flags=[];let u;try{u=new URL(r.u);}catch{}if(!u||!['https:','http:'].includes(u.protocol))flags.push('non-web');if(u?.protocol==='http:')flags.push('http');if(!r.t||r.t===r.u)flags.push('missing-title');if(duplicates>1)flags.push('exact-duplicate');return flags;}
async function full(api,resources,sem,engine,signal,progress=()=>{},cache=new Map()){if(!api?.create||(api.availability&&await api.availability()!=='available'))return {available:false,processed:0,total:resources.length,similar:[],changed:0};if(resources.length>limit)throw Error('Automatic native index limit: 10,000 resources');if(!resources.length)return {available:true,processed:0,total:0,similar:[],changed:0};
const anchors=await sem.build(api,engine.categories.slice(0,-1).map((c,i)=>({id:String(i),t:c.slice(0,3).join(' / ')+' '+c[3],h:'',p:''})),signal);const space=anchors[0]?.vector.space;const dimension=anchors[0]?.vector.v.length;const reusable=space!==null&&space!==undefined;const similar=[],pool=[];let processed=0,changed=0,cached=0;const maxPool=Math.min(300,Math.max(1,Math.floor(16*1024*1024/(4*dimension))));
const keyOf=x=>JSON.stringify([x.r.id,sem.metadata(x.r)]);
const nextCache=new Map();
for(let start=0;start<resources.length;start+=100){if(signal?.aborted)throw Error('Cancelled');const batch=resources.slice(start,start+100);const missing=batch.filter(x=>{const hit=cache.get(keyOf(x));return !reusable||!hit||hit.space!==space||hit.dimension!==dimension;});const data=missing.length?await sem.build(api,missing.map(x=>x.r),signal,(n)=>progress(processed+n,resources.length,cached)):[];const vectors=new Map(data.map(x=>[x.r.id,x.vector]));
for(const x of batch){if(signal?.aborted)throw Error('Cancelled');const k=keyOf(x),v=vectors.get(x.r.id);let best,margin;if(v){const rank=anchors.map(a=>({i:Number(a.r.id),score:sem.cosine(a.vector,v)})).sort((a,b)=>b.score-a.score);best=rank[0];margin=best.score-rank[1].score;for(const prev of pool){if(prev.r.u===x.r.u)continue;const score=sem.cosine(prev.vector,v);if(score>=.92&&similar.length<100)similar.push({a:prev.r,b:x.r,score});}pool.push({r:x.r,vector:v});if(pool.length>maxPool)pool.shift();}else{const old=cache.get(k);if(!old)continue;best=old.best;margin=old.margin;cached++;}
if(best&&reusable)nextCache.set(k,{best,margin,space,dimension});if(best&&best.score>=.62&&margin>=.07&&!['user','learned-domain'].includes(x.method)){x.category=best.i;x.method='embedding';x.score=best.score;changed++;}processed++;}
progress(processed,resources.length,cached);}
if(signal?.aborted)throw Error('Cancelled');cache.clear();for(const [k,v] of nextCache)cache.set(k,v);
return {available:true,processed,total:resources.length,changed,cached,similar:similar.sort((a,b)=>b.score-a.score)};}
const api={read,save,identity,domain,allowed,label,add,correct,preferences,quality,full};root.KGLifecycle=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
