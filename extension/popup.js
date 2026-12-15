document.getElementById('open').addEventListener('click',()=>chrome.tabs.create({url:chrome.runtime.getURL('index.html')}));

document.getElementById('import').addEventListener('click',()=>chrome.tabs.create({url:chrome.runtime.getURL('index.html')+'#import'}));
