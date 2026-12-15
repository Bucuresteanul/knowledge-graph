const assert=require('node:assert/strict'),kg=require('../extension/compatibility.js');
(async()=>{
 let creations=0,registers=0;
 const model={availability:async()=> 'available',create:async()=>{creations++;return 'session';}};
 const env={chrome:{runtime:{getManifest:()=>({permissions:['bookmarks','favicon','activeTab','scripting']}),getURL:()=>''},tabs:{query(){}},scripting:{executeScript(){throw Error('must not capture');}}},LanguageModel:model,document:{modelContext:{registerTool(){registers++;}}}};
 let r=await kg.report(env);assert.equal(r.language,'available');assert.equal(r.summary,'available');assert.equal(r.favicon,'detected');assert.equal(r.webmcp,'detected');assert.equal(r.embeddings,'unsupported');assert.equal(creations,0);assert.equal(registers,0);
 assert.equal(await kg.provider('language',env).create(),'session');assert.equal(creations,1);
 env.SemanticEmbedder={...model,availability:async()=> 'downloadable'};assert.equal((await kg.report(env)).embeddings,'downloadable');await assert.rejects(kg.provider('embeddings',env).create());assert.equal(creations,1);
 env.SemanticEmbedder={...model,availability:()=>new Promise(()=>{})};assert.equal((await kg.report(env,10)).embeddings,'timeout');
 env.DecisionModel={...model,availability:async()=>{throw Error('failed');}};assert.equal((await kg.report(env,10)).decision,'error');
 env.chrome.runtime.getManifest=()=>({permissions:['bookmarks']});assert.equal(kg.provider('summary',env),null);assert.equal(kg.provider('favicon',env),null);
 env.browser={runtime:{getManifest:()=>({browser_specific_settings:{gecko:{}},permissions:['bookmarks']})}};assert(Object.values(await kg.report(env)).every(x=>x==='unsupported'));
 assert(Object.values(await kg.report({})).every(x=>x==='unsupported'));
 assert.equal(kg.provider('toString',env),null);
 console.log('Compatibility: capability policy, bounded detection, no implicit downloads or registration, Firefox restriction, permission fallback passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
