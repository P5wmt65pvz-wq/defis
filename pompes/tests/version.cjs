/* node version.cjs [numéro] : même numéro de version dans sw.js, index.html et mentions-legales.html (sans numéro : le suivant). */
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/';const sw=fs.readFileSync(R+'sw.js','utf8'),v=+process.argv[2]||+sw.match(/pompes-v(\d+)/)[1]+1;
fs.writeFileSync(R+'sw.js',sw.replace(/pompes-v\d+/,'pompes-v'+v));
for(const f of ['index.html','mentions-legales.html'])fs.writeFileSync(R+f,fs.readFileSync(R+f,'utf8').replace(/((?:src|href)="[\w-]+\.(?:js|css))(?:\?v=\d+)?"/g,'$1?v='+v+'"'));console.log('version',v);
