(function(root){'use strict';
const categories=[
{ids:[0,1,4],name:['Technology','Tecnología','Tehnologie'],icon:'⚙'},
{ids:[2,9],name:['Work & money','Trabajo y dinero','Muncă și bani'],icon:'💼'},
{ids:[3,5],name:['Learning & creation','Aprendizaje y creación','Învățare și creație'],icon:'📚'},
{ids:[6,8],name:['Personal & everyday','Vida personal','Viață personală'],icon:'🌿'},
{ids:[7],name:['Culture & news','Cultura y noticias','Cultură și știri'],icon:'🌍'},
{ids:[10],name:['To review','Por revisar','De verificat'],icon:'📥'}];
const language=l=>l==='en'?0:l==='ro'?2:1;
function group(id){return typeof id==='string'?6:Math.max(0,categories.findIndex(x=>x.ids.includes(id)));}
function title(id,lang){return id===6?['My categories','Mis categorías','Categoriile mele'][language(lang)]:categories[id].name[language(lang)];}
function organize(items,lang,engine){return items.map(r=>{const c=engine.classify({...r,h:engine.host(r.u),p:r.path.join(' / ')}).category,g=group(c),top=title(g,lang),sub=engine.label(c,lang);return {...r,path:top===sub||c===10?[top]:[top,sub]};});}
root.KGCompact={categories,group,title,organize};if(typeof module!=='undefined')module.exports=root.KGCompact;
})(globalThis);
