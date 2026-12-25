/* Two phones joined by a shared number, for pages served outside Claude (GitHub Pages).
   Gives the same calls the game uses on Claude's `room`: peers(), onPeers(fn), presence(patch).
   Whoever comes first takes seat "a"; the next takes "b" and calls "a". PeerJS's public server only
   introduces them; the game's messages then go from phone to phone. */
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('peerjs.min.js',import.meta.url);s.onload=ok;s.onerror=()=>no(Error('peerjs.min.js'));document.head.append(s)});

/* onState: 'joining' | 'open' (seated, waiting or playing) | 'full' (both seats taken) | 'offline' (server unreachable) */
export async function joinRoom(code,onState){
 await load();
 const label=Math.random().toString(36).slice(2,12), seatId=s=>`heyabato-${code}-${s}`;
 let me={}, mine={peer:label,sameTab:true,isMe:true,kind:'viewer',presence:me,updatedAt:Date.now()}, other=null;
 let peer=null, link=null, gone=false, timer=0, full=0, queued=false;
 const heard=[];
 const tell=()=>{for(const f of heard)f({peers:api.peers()})};
 const again=ms=>{clearTimeout(timer);if(!gone)timer=setTimeout(()=>sit('a'),ms)};
 const clear=()=>{clearTimeout(timer);const p=peer;peer=null;link=null;if(p)try{p.destroy()}catch{}if(other){other=null;tell()}};
 const flush=()=>{queued=false;if(link?.open)try{link.send({id:label,d:me})}catch(e){console.warn(e)}};
 function use(c,seat){
  c.on('open',()=>{if(gone||peer!==c.provider){c.close();return}clearTimeout(timer);if(link&&link!==c)link.close();link=c;flush()});
  c.on('data',m=>{if(c!==link||!m||typeof m.id!=='string'||m.id===label||typeof m.d!=='object'||!m.d)return;
   other={peer:m.id,sameTab:false,isMe:false,kind:'viewer',presence:m.d,updatedAt:Date.now()};tell()});
  const end=()=>{if(c!==link)return;link=null;other=null;tell();if(seat==='b'){clear();again(500)}};
  c.on('close',end);c.on('error',end);
 }
 function sit(seat){
  clear();if(gone)return;
  const p=peer=new window.Peer(seatId(seat),{debug:0});
  p.on('open',()=>{if(p!==peer)return;full=0;onState('open');
   if(seat==='b'){use(p.connect(seatId('a'),{reliable:true,serialization:'json'}),seat);timer=setTimeout(()=>{if(p===peer&&!link){clear();again(0)}},8000)}});
  p.on('connection',c=>{if(p!==peer||seat!=='a'){c.close();return}
   /* A live opponent keeps the place; a silent one (page reloaded) gives way. */
   if(link?.open&&other&&Date.now()-other.updatedAt<3500){c.on('open',()=>c.close());return}
   use(c,seat)});
  p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{if(p===peer&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch{}},1500)});
  p.on('error',e=>{if(p!==peer)return;
   if(e.type==='unavailable-id'){if(seat==='a')sit('b');else{if(++full>2)onState('full');clear();again(2000)}return}
   if(e.type==='peer-unavailable'){clear();again(700);return}
   if(link?.open)return; /* the server dropped but the phones are still joined */
   console.warn(e.type,e);if(['browser-incompatible','network','server-error','socket-error','socket-closed','ssl-unavailable'].includes(e.type))onState('offline');clear();again(3000)});
 }
 const api={
  peers:()=>other?[mine,other]:[mine],
  onPeers(f){heard.push(f)},
  async presence(patch){me={...me,...patch};mine={...mine,presence:me,updatedAt:Date.now()};if(!queued){queued=true;setTimeout(flush,25)}},
  leave(){gone=true;clear()}
 };
 addEventListener('pagehide',()=>{if(peer)try{peer.destroy()}catch{}});
 addEventListener('pageshow',e=>{if(e.persisted&&!gone)again(0)});
 onState('joining');sit('a');
 return api;
}
