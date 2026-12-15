const assert=require('node:assert/strict'),I=require('../extension/importer.js'),R=require('../extension/recovery.js');global.crypto=require('node:crypto').webcrypto;
(async()=>{
const tree=[{id:'root',title:'',children:[{id:'bar',title:'Bar',children:[{id:'science',title:'🔬 Science',children:[{id:'math',title:'Math',children:[]}]},{id:'other',title:'Other',children:[{id:'math2',title:'Math',children:[]}]},{id:'managed',title:'Managed',unmodifiable:'managed',children:[{id:'locked',title:'Locked',children:[]}]},{id:'sep',title:'',type:'separator'},{id:'old',title:'Original',url:'https://old.test/'}]}]}];
const input=[{u:'https://a.test/',t:'a',path:['Imported','Science','Math']},{u:'https://b.test/',t:'b',path:['Math']},{u:'https://c.test/',t:'c',path:['Unmatched']},{u:'https://old.test/',path:['Science']},{u:'https://d.test/',path:['Locked']}];
const p=I.plan(input,[{u:'https://old.test/'}]);assert.equal(p.duplicates,1);
const groups=I.conservativePlan(p.items,tree);assert.equal(groups[0].match.id,'math');assert(groups[1].ambiguous);assert.equal(groups[2].match,null);assert.equal(groups[3].match,null);assert(!I.destinations(tree).some(x=>['root','managed','locked','sep','old'].includes(x.id)));
let r=I.resolveConservative(groups,new Map(),'bar',tree);assert.equal(r.count,1);assert.equal(r.skipped,3);
const choices=new Map([[groups[1].key,{mode:'target',target:'math2'}],[groups[2].key,{mode:'create',title:'New category',target:'science'}]]);
r=I.resolveConservative(groups,choices,'bar',tree);assert.equal(r.count,3);assert.equal(r.skipped,1);assert.equal(r.actions[2].parent,'science');
assert.throws(()=>I.resolveConservative(groups,new Map([[groups[2].key,{mode:'create',title:'Math',target:'science'}]]),'bar',tree));
assert.throws(()=>I.resolveConservative(groups,new Map([[groups[2].key,{mode:'target',target:'locked'}]]),'bar',tree));
const before=JSON.stringify(tree),j=await R.createJournal(tree,'bar');let n=0;
const find=(id,ns=tree)=>{for(const x of ns){if(x.id===id)return x;const v=find(id,x.children||[]);if(v)return v;}};
const create=async d=>{const x={...d,id:'new'+(++n)};if(!d.url)x.children=[];find(d.parentId).children.push(x);return x;};
const result=await I.applyConservative(r.actions,d=>R.trackedCreate(j,async()=>{},create,d));assert.equal(result.created.length,3);assert.equal(j.entries.length,4);assert.equal(find('science').title,'🔬 Science');assert.equal(find('math').title,'Math');j.status='complete';
const undo=await R.rollback(j,{tree:async()=>tree,remove:async id=>{const x=find(id),parent=find(x.parentId);parent.children=parent.children.filter(c=>c.id!==id);}},async()=>{});assert.equal(undo.removed,4);assert(undo.exact);assert.equal(JSON.stringify(tree),before);
console.log('Protected import: unique routes, ambiguity, managed roots, duplicates, explicit new folder, collision, add-only, exact mock rollback passed');
})().catch(e=>{console.error(e);process.exitCode=1});
