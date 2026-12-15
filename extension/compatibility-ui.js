(function(){'use strict';
const labels={
 es:['Compatibilidad de este navegador','Comprobar de nuevo','Asistente IA','Embeddings','Relevancia IA','WebMCP','Favicons locales','Resumen de página','Disponible según API','No disponible','Descarga pendiente','Descargando','API detectada (sin prueba funcional)','Sin soporte habilitado','Error al comprobar','Tiempo agotado','Estado desconocido','Sin IA nativa: usa la búsqueda y clasificación por reglas. Sin favicon local: se muestra un icono genérico.'],
 en:['Browser compatibility','Check again','AI assistant','Embeddings','AI relevance','WebMCP','Local favicons','Page summary','Available according to API','Unavailable','Download required','Downloading','API detected (not functionally tested)','Support not enabled','Check failed','Timed out','Unknown status','Without native AI, use keyword search and rule-based classification. Without local favicons, a generic icon is shown.'],
 ro:['Compatibilitatea browserului','Verifică din nou','Asistent AI','Embeddings','Relevanță AI','WebMCP','Faviconuri locale','Rezumatul paginii','Disponibil conform API','Indisponibil','Necesită descărcare','Se descarcă','API detectat (netestat funcțional)','Suport neactivat','Verificare eșuată','Timp expirat','Stare necunoscută','Fără AI nativă, folosește căutarea și clasificarea prin reguli. Fără favicon local, se afișează o pictogramă generică.']
};
const states=['available','unavailable','downloadable','downloading','detected','unsupported','error','timeout','unknown'];
const $=id=>document.getElementById(id);
let last={},revision=0;
function draw(){
 const l=labels[document.documentElement.lang]||labels.en;
 $('compat-title').textContent=l[0];$('compat-refresh').textContent=l[1];$('compat-fallback').textContent=l[17];
 $('compat-status').replaceChildren(...KGCompat.features.map((f,i)=>{
  const item=document.createElement('li');item.textContent=l[i+2]+': '+(last[f]?l[8+states.indexOf(last[f])]:'…');return item;
 }));
}
async function refresh(){const r=++revision;$('compat-refresh').disabled=true;try{last=await KGCompat.report();if(r===revision)draw();}finally{if(r===revision)$('compat-refresh').disabled=false;}}
$('compat-refresh').onclick=refresh;
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
draw();refresh();
})();
