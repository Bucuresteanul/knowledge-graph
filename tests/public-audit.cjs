const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const demo=require('../extension/demo.js'),root=path.join(__dirname,'..');
const neutral=demo.samples.map(x=>x[2]),featured=demo.projects.map(x=>x[1]);
const publicUrls=new Set([...neutral,...featured,'https://next.opera.com/blog/web-ai-build-extension/']);
const files=fs.readdirSync(root,{recursive:true}).map(x=>String(x)).filter(x=>fs.statSync(path.join(root,x)).isFile()&&!x.startsWith('.git/'));
for(const f of files){assert(!/^(?:private|gold-source)\/|\.(?:zip|sqlite|pem|kgv|kgvault|key)$|(?:^|\/)(?:DATA\.json|SESSION.*\.json|.*BOOKMARKS.*\.html|\.env.*)$/.test(f),f);const s=fs.readFileSync(path.join(root,f),'utf8');for(const m of s.matchAll(/https?:\/\/[^\s"'<>\x60\\]+/g)){const u=m[0].replace(/[).]+$/,'');if(f.startsWith('tests/')){if(!publicUrls.has(u)){assert(/(?:\.test(?:[/?]|$)|^https:\/\/private$)/.test(u),f);}}else assert(publicUrls.has(u),f+' contains unexpected URL');}assert(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|sk-[A-Za-z0-9]{40,}/.test(s),f);}
const extract=f=>[...fs.readFileSync(path.join(root,f),'utf8').matchAll(/HREF="([^"]+)"/gi)].map(x=>x[1]);
assert.deepEqual(extract('examples/demo-bookmarks.html').sort(),neutral.sort());assert.deepEqual(extract('examples/featured-projects.html').sort(),featured.sort());const session=JSON.parse(fs.readFileSync(path.join(root,'examples/demo-session.json')));assert.deepEqual(session.resources.map(x=>x.u).sort(),neutral.sort());assert(session.resources.every(x=>x.source==='public-demo'&&!x.notes_user));
console.log('Public source allowlist, sample separation and basic secret-pattern checks passed for '+files.length+' files; historical Git not assessed.');
