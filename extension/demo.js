/* Fictional sample collection based exclusively on public URLs; no user export. */
(function(root){'use strict';
const projects=[
['LOL.FARM','https://lol.farm/','pending'],
["d’ORO",'https://doro.vip/','verified'],
['d’ORO Shop','https://shop.doro.vip/','linked'],
['PATOSHI','https://patoshi.agency/','pending'],
['PHYGITAL.ART','https://phygital.art/','pending'],
['DOT.FLORIST','https://dot.florist/','pending']
];
const samples=[
['Open technology','WHATWG','https://whatwg.org/'],['Open technology','Linux Foundation','https://www.linuxfoundation.org/'],['Open technology','GitHub','https://github.com/'],['Open technology','Apache Software Foundation','https://www.apache.org/'],['Open technology','Python','https://www.python.org/'],['Open technology','W3C','https://www.w3.org/'],
['AI & data','Hugging Face','https://huggingface.co/'],['AI & data','OpenAI','https://openai.com/'],['AI & data','Ollama','https://ollama.com/'],['AI & data','arXiv','https://arxiv.org/'],
['Research & education','Wikipedia','https://www.wikipedia.org/'],['Research & education','OpenStreetMap','https://www.openstreetmap.org/'],['Research & education','Internet Archive','https://archive.org/'],['Research & education','Project Gutenberg','https://www.gutenberg.org/'],['Research & education','DOAJ','https://doaj.org/'],['Research & education','Europeana','https://www.europeana.eu/'],
['Design & creativity','Blender','https://www.blender.org/'],['Design & creativity','Krita','https://krita.org/'],['Design & creativity','Inkscape','https://inkscape.org/'],['Design & creativity','Openverse','https://openverse.org/'],
['Privacy & security','EFF','https://www.eff.org/'],['Privacy & security','Tor Project','https://www.torproject.org/'],['Privacy & security','OWASP','https://owasp.org/'],
['Web standards','Opera Web AI','https://next.opera.com/web-ai/'],['Web standards','WebMCP example','https://next.opera.com/webmcp/hello/'],['Web standards','Model Context Protocol','https://modelcontextprotocol.io/']
];
const api={projects,samples};root.KGDemo=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
