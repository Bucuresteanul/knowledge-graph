/* One capability policy, independent of browser branding. No probing user data or network. */
(function(root){'use strict';
const models={language:'LanguageModel',embeddings:'SemanticEmbedder',decision:'DecisionModel',summary:'LanguageModel'};
const features=Object.freeze(['language','embeddings','decision','webmcp','favicon','summary']);
function inspect(feature,env=root){
 try{
  const b=env.browser?.runtime?.getManifest?env.browser:env.chrome;
  const manifest=b?.runtime?.getManifest?.();
  if(!manifest||manifest.browser_specific_settings?.gecko)return null;
  const permissions=manifest.permissions||[];
  if(feature==='favicon')return permissions.includes('favicon')&&typeof b.runtime.getURL==='function'?b.runtime:null;
  if(feature==='webmcp'){const x=env.document?.modelContext;return typeof x?.registerTool==='function'?x:null;}
  if(!Object.hasOwn(models,feature))return null;
  if(feature==='summary'&&(!permissions.includes('activeTab')||!permissions.includes('scripting')||typeof b.tabs?.query!=='function'||typeof b.scripting?.executeScript!=='function'))return null;
  const api=env[models[feature]];
  return typeof api?.availability==='function'&&typeof api?.create==='function'?api:null;
 }catch{return null;}
}
async function status(api,ms=2000){
 if(!api)return 'unsupported';
 let timer;
 try{
  const result=await Promise.race([Promise.resolve().then(()=>api.availability()),new Promise(resolve=>{timer=setTimeout(()=>resolve('timeout'),ms);})]);
  return ['available','unavailable','downloadable','downloading','timeout'].includes(result)?result:'unknown';
 }catch{return 'error';}finally{clearTimeout(timer);}
}
function provider(feature,env=root){
 const api=inspect(feature,env);
 if(!api||!Object.hasOwn(models,feature))return api;
 return {availability:()=>status(api),create:async(...args)=>{
  if(await status(api)!=='available')throw Error('Local model unavailable');
  return api.create(...args);
 }};
}
async function report(env=root,ms=2000){
 return Object.fromEntries(await Promise.all(features.map(async f=>{
  const api=inspect(f,env);
  return [f,Object.hasOwn(models,f)?await status(api,ms):api?'detected':'unsupported'];
 })));
}
const api={features,provider,report};root.KGCompat=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
