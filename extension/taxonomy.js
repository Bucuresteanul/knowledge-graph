/* MPL-2.0 — BanIKa / patoshi.agency. Folder-only profiles; no network or bookmark writes. */
(function(root){'use strict';
const key=p=>JSON.stringify(p);
function validate(v){
 if(!v||v.schema!=='kg-taxonomy-profile'||v.version!==1||!Array.isArray(v.paths)||v.paths.length>10000||Object.keys(v).some(k=>!['schema','version','paths'].includes(k)))throw Error('Invalid taxonomy profile');
 const seen=new Set(),paths=[];
 for(const p of v.paths){if(!Array.isArray(p)||p.length<1||p.length>40||p.some(s=>typeof s!=='string'||!s.trim()||s.length>255))throw Error('Invalid folder path');const k=key(p);if(seen.has(k))throw Error('Duplicate folder path');seen.add(k);paths.push([...p]);}
 for(const p of paths)if(p.length>1&&!seen.has(key(p.slice(0,-1))))throw Error('Missing parent path');
 return {schema:v.schema,version:1,paths};
}
function fromFolders(folders){const m=new Map();for(const f of folders)for(let i=1;i<=f.path.length;i++){const p=f.path.slice(0,i);m.set(key(p),p);}return validate({schema:'kg-taxonomy-profile',version:1,paths:[...m.values()]});}
const labels=[
['Projects','Proyectos','Proiecte'],['Technology','Tecnología','Tehnologie'],['AI & data','IA y datos','AI și date'],['Web & publishing','Web y publicaciones','Web și publicații'],['Business & work','Negocios y trabajo','Afaceri și muncă'],['Finance','Finanzas','Finanțe'],['Digital assets','Activos digitales','Active digitale'],['Privacy & security','Privacidad y seguridad','Confidențialitate și securitate'],['Research','Investigación','Cercetare'],['Education','Educación','Educație'],['Design & creativity','Diseño y creatividad','Design și creativitate'],['Health','Salud','Sănătate'],['Society & culture','Sociedad y cultura','Societate și cultură'],['Law & institutions','Derecho e instituciones','Drept și instituții'],['Travel & mobility','Viajes y movilidad','Călătorii și mobilitate'],['Home & everyday','Hogar y vida cotidiana','Casă și viață cotidiană'],['Environment','Medio ambiente','Mediu'],['Engineering','Ingeniería','Inginerie'],['Shopping & services','Compras y servicios','Cumpărături și servicii'],['Review','Por revisar','De verificat']];
const column=l=>l==='en'?0:l==='ro'?2:1;
function professional(lang='es'){return validate({schema:'kg-taxonomy-profile',version:1,paths:labels.map(x=>[x[column(lang)]])});}
const specific=[
[0,'project,proyecto,proiect'],[3,'publishing,wordpress,website,publicación,publicare'],[5,'bank,banking,finance,banca,finanzas,finanțe'],[6,'bitcoin,crypto,blockchain,cripto'],[9,'education,course,learning,educación,curso,educație'],[13,'law,legislation,legal,derecho,legislación,drept'],[14,'travel,transport,hotel,viaje,transporte,călătorii'],[16,'environment,climate,ecology,medio ambiente,clima,mediu'],[17,'engineering,manufacturing,ingeniería,inginerie'],[18,'shopping,shop,compras,cumpărături']];
function route(profile,items,engine,lang='es',isProfessional=false){
 const p=validate(profile),paths=new Map(p.paths.map(x=>[key(x),x]));
 let review=lang==='en'?'Review (profile)':lang==='ro'?'De verificat (profil)':'Por revisar (perfil)';
 while(paths.has(key([review])))review+=' ·';
 const fallback=[1,2,4,8,7,10,11,12,15,6,19];
 return items.map(r=>{
  // Only an exact full path or suffix (e.g. imported bookmarks wrapper) is evidence of a match.
  for(let i=0;i<r.path.length;i++){const match=paths.get(key(r.path.slice(i)));if(match)return {...r,path:[...match]};}
  if(isProfessional&&engine){const text=' '+engine.normalize([r.t,engine.host(r.u),r.path.join(' ')].join(' '))+' ';const votes=specific.map(([i,terms])=>[i,terms.split(',').filter(t=>text.includes(' '+engine.normalize(t)+' ')).length]).sort((a,b)=>b[1]-a[1]);const id=votes[0][1]>votes[1][1]?votes[0][0]:votes[0][1]?19:fallback[engine.classify({...r,h:engine.host(r.u),p:r.path.join(' / ')}).category]??19;return {...r,path:[...p.paths[id]]};}
  return {...r,path:[review]};
 });
}
const api={validate,fromFolders,professional,route};root.KGTaxonomy=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
