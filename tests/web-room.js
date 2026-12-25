const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
const ty={html:'text/html',js:'text/javascript',wasm:'application/wasm',png:'image/png'};
http.createServer((q,r)=>{const f=__dirname+'/../heyabato'+(q.url=='/'?'/index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8161);
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+__dirname+'/out/person.y4m','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const c=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});
/* REAL=1 uses PeerJS's public server; otherwise a local one stands in. */
if(!process.env.REAL){const {PeerServer}=require(process.env.PEER||'peer');PeerServer({port:8171,host:'127.0.0.1',path:'/'});
await c.route('**/peerjs.min.js',async r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(__dirname+'/../heyabato/peerjs.min.js','utf8')+';{const P=window.Peer;window.Peer=class extends P{constructor(i,o){super(i,{...o,host:"localhost",port:8171,path:"/",secure:false,config:{iceServers:[]}})}}}'}));}

const A=await c.newPage(),B=await c.newPage();
for(const[n,p]of[['A',A],['B',B]]){p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&!/INFO|W0000|I0000/.test(m.text())&&console.log(n,m.text().slice(0,200)));await p.goto('http://localhost:8161/')}
const S=n=>__dirname+'/out/'+n+'.png',st=async p=>p.evaluate(()=>['title','lobby','end'].find(i=>!document.getElementById(i).hidden)+' | '+['score','big','small','rounds','eh','es','sAi','sNet','sOp','lnote'].map(i=>document.getElementById(i).textContent).join(' | ')+' my '+myHp.style.width+' op '+opHp.style.width);
const look=async n=>console.log(n,await A.evaluate(()=>[sNet.textContent,sOp.textContent,lnote.textContent].join(' / ')),'||',await B.evaluate(()=>[sNet.textContent,sOp.textContent].join(' / ')));
const found=(p,ms=25000)=>p.waitForFunction(()=>!ready.disabled,null,{timeout:ms});const tap=p=>p.mouse.click(200,300);
await A.click('#go');await A.waitForTimeout(1500);await look('before');await A.screenshot({path:S('web_code')});
await A.fill('#num',''+(process.env.REAL?Date.now()%1e8:48213)+'');await A.click('#code button');await A.waitForTimeout(1500);console.log('link',A.url());await A.screenshot({path:S('web_wait')});
await B.goto(A.url());await B.reload();await B.click('#go');await found(A,40000);await found(B,40000);await look('joined by link');
const C=await c.newPage();await C.goto(A.url());await C.reload();await C.click('#go');await C.waitForFunction(()=>sNet.textContent==='満員です',null,{timeout:20000});console.log('third phone:',await C.evaluate(()=>lnote.textContent));await C.close();await look('still joined');
await A.click('#ready');await A.waitForTimeout(400);await B.click('#ready');await A.waitForTimeout(5900);
await tap(A);await A.waitForTimeout(700);console.log('A',(await st(A)).slice(-25),'B',(await st(B)).slice(-25));
await B.reload();await A.waitForFunction(()=>!lobby.hidden,null,{timeout:15000});await look('B reloaded');await B.click('#go');await found(B,40000);await found(A);await look('B back');
await A.reload();await A.click('#go');await found(A,40000);await found(B);await look('A back');await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)});
