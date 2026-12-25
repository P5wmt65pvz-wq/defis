/* Contexte de test. PEER_LOCAL=1 (et PEER_PORT=9132… pour lancer plusieurs suites à la fois) : la mise en relation passe par un serveur PeerJS lancé ici (npm i peer) au lieu de
   0.peerjs.com, sans rien changer au site ; le service worker est alors bloqué pour pouvoir remplacer la bibliothèque. */
const fs=require('fs');let srv=null;const PORT=+(process.env.PEER_PORT||9131);
exports.aller=(p,v)=>p.click(':is(nav,.tete) button[data-v='+v+']');
exports.contexte=async(b,opt)=>{
  if(!process.env.PEER_LOCAL)return b.newContext(opt);
  if(!srv){srv=1;require('peer').PeerServer({port:PORT,host:'127.0.0.1',path:'/'})}
  const c=await b.newContext({...opt,serviceWorkers:'block'});
  const js=fs.readFileSync(__dirname+'/../lib/peerjs.min.js','utf8')+`;(()=>{const P=window.Peer,L={host:'127.0.0.1',port:${PORT},path:'/',secure:false,config:{iceServers:[]}};window.Peer=class extends P{constructor(a,o){if(typeof a==='string')super(a,{...o,...L});else super({...a,...L})}}})();`;
  await c.route('**/lib/peerjs.min.js',r=>r.fulfill({contentType:'text/javascript',body:js}));return c};
