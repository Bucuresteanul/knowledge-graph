/* Automatic virtual organisation. No bookmark mutation or external API calls. */
(function(root){'use strict';
const categories=[
['Technology','Tecnología','Tehnologie','software,programming,developer,coding,github,linux,opensource,open source,code,tecnología,programación,informática,software libre,tehnologie,programare'],
['AI & data','IA y datos','AI și date','artificial intelligence,machine learning,llm,chatgpt,claude,neural,embeddings,modelos de lenguaje,inteligencia artificial,inteligență artificială,date,ai'],
['Business & work','Negocios y trabajo','Afaceri și muncă','business,commerce,marketing,seo,company,work,finance,entrepreneur,negocios,empresa,trabajo,afaceri,muncă'],
['Research & education','Investigación y educación','Cercetare și educație','research,science,university,education,learning,course,paper,ciencia,investigación,educación,curso,cercetare,educație'],
['Privacy & security','Privacidad y seguridad','Confidențialitate și securitate','privacy,security,cryptography,cybersecurity,vpn,anonymous,privacidad,seguridad,ciberseguridad,confidențialitate,securitate'],
['Design & creativity','Diseño y creatividad','Design și creativitate','design,art,creative,photography,typography,ui,graphic,diseño,arte,fotografía,creativitate'],
['Health & wellbeing','Salud y bienestar','Sănătate și bunăstare','health,medical,medicine,clinical,wellbeing,salud,medicina,clínico,sănătate,medicină'],
['Society & culture','Sociedad y cultura','Societate și cultură','culture,society,history,language,religion,faith,news,cultura,sociedad,historia,idioma,religión,știri,cultură,istorie'],
['Travel & everyday','Viajes y vida cotidiana','Călătorii și viață cotidiană','travel,transport,food,recipe,shopping,hotel,journey,viaje,transporte,comida,receta,călătorii,mâncare'],
['Money & digital assets','Dinero y activos digitales','Bani și active digitale','crypto,bitcoin,blockchain,wallet,investment,currency,bank,cripto,inversión,banca,moneda,bani,investiții'],
['Unclassified','Por revisar','De verificat','']
];
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const terms=s=>new Set(normalize(s).split(' ').filter(x=>x.length>2));
function classify(r){const text=' '+normalize([r.t,r.h,r.p].join(' '))+' ';const considered=categories.slice(0,-1).map((c,i)=>({i,score:c[3].split(',').filter(k=>text.includes(' '+normalize(k)+' ')).length})).sort((a,b)=>b.score-a.score);const best=considered[0],next=considered[1];return {category:best.score&&best.score>next.score?best.i:categories.length-1,method:'rules',score:best.score,tags:[...terms(r.t)].slice(0,5)};}
function label(i,lang='es'){return categories[i]?.[lang==='en'?0:lang==='ro'?2:1]||categories.at(-1)[1];}
function analysis(rows){const resources=rows.map(r=>({...classify(r),r})),groups=new Map(),titles=new Map(),domains=new Map();for(const x of resources){if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push(x);const k=normalize(x.r.t);if(k.length>12){if(!titles.has(k))titles.set(k,[]);titles.get(k).push(x.r);}if(x.r.h){if(!domains.has(x.r.h))domains.set(x.r.h,new Set());domains.get(x.r.h).add(x.category);}}
return {resources,groups,duplicateCandidates:[...titles.values()].filter(g=>new Set(g.map(r=>r.u)).size>1).slice(0,100),bridges:[...domains].filter(([,v])=>v.size>1).map(([domain,v])=>({domain,categories:[...v]})).slice(0,100)};}
async function native(api,resources,sem,signal,progress=()=>{},limit=120){if(!api?.create||(api.availability&&await api.availability()!=='available'))return {processed:0,changed:0,similar:[],available:false};const anchors=categories.slice(0,-1).map((c,i)=>({id:String(i),t:c.slice(0,3).join(' / ')+' '+c[3],h:'',p:''}));const index=await sem.build(api,anchors,signal);const sample=resources.filter(x=>x.category===categories.length-1).concat(resources.filter(x=>x.category!==categories.length-1)).slice(0,limit);if(!sample.length)return {processed:0,changed:0,similar:[],available:true};const data=await sem.build(api,sample.map(x=>x.r),signal,progress);const map=new Map(sample.map(x=>[x.r.id,x]));let changed=0;for(const entry of data){if(signal?.aborted)throw Error('Cancelled');const x=map.get(entry.r.id);const rank=index.map(a=>({i:Number(a.r.id),score:sem.cosine(a.vector,entry.vector)})).sort((a,b)=>b.score-a.score);if(rank[0].score>=.62&&rank[0].score-rank[1].score>=.07){x.category=rank[0].i;x.method='embedding';x.score=rank[0].score;changed++;}}
const similar=[];for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++){if(data[i].r.u===data[j].r.u)continue;const score=sem.cosine(data[i].vector,data[j].vector);if(score>=.92&&similar.length<100)similar.push({a:data[i].r,b:data[j].r,score});}return {processed:data.length,changed,similar:similar.sort((a,b)=>b.score-a.score),available:true};}
function organize(items,lang){if(root.KGCompact)return root.KGCompact.organize(items,lang,api);return items.map(r=>({...r,path:[label(classify({...r,h:host(r.u),p:r.path.join(' / ')}).category,lang)]}));}
function host(u){try{return new URL(u).hostname;}catch{return '';}}
const api={categories,normalize,classify,label,analysis,native,organize,host};root.KGAutomation=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
