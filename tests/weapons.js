const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
const ty={html:'text/html',js:'text/javascript',wasm:'application/wasm',png:'image/png'};
http.createServer((q,r)=>{const f=__dirname+'/../heyabato'+(q.url=='/'?'/index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8142);
const mock=()=>{const id=Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map(),cb=[];let me={};
const peers=()=>[...P.values()];const put=(p,d)=>{P.set(p,{peer:p,sameTab:p===id,isMe:true,kind:'viewer',presence:d,updatedAt:Date.now()});cb.forEach(f=>f({peers:peers()}))};
bc.onmessage=e=>put(e.data.p,e.data.d);
window.claude={use:async n=>n==='room'?{peers,onPeers:f=>{cb.push(f)},presence:async d=>{me={...me,...d};put(id,me);bc.postMessage({p:id,d:me})}}:null}};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+__dirname+'/out/person.y4m','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const c=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});await c.addInitScript(mock);
const A=await c.newPage(),B=await c.newPage();
for(const[n,p]of[['A',A],['B',B]]){p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&!/INFO|W0000|I0000/.test(m.text())&&console.log(n,m.text().slice(0,200)));await p.goto('http://localhost:8142/')}
const S=n=>__dirname+'/out/'+n+'.png',st=async p=>p.evaluate(()=>['title','lobby','end'].find(i=>!document.getElementById(i).hidden)+' | '+['score','big','small','rounds','eh','es','sAi','sNet','sOp','lnote'].map(i=>document.getElementById(i).textContent).join(' | ')+' my '+myHp.style.width+' op '+opHp.style.width);
await A.click('#go');await B.click('#go');for(const p of[A,B])await p.waitForFunction(()=>!ready.disabled,null,{timeout:40000});
const hold=async(p,sel)=>{const q=await p.locator(sel).boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down()};const tap=p=>p.mouse.click(200,300);const L=async(n,p)=>console.log(n,(await st(p)).slice(0,60),(await st(p)).slice(-20));await A.click('#m1');for(const n of[3,4,5]){await A.click('#arms button:nth-child('+n+')');await A.click('#solo');await A.waitForTimeout(1300);
if(n==3){await A.mouse.move(200,300);await A.mouse.down();await A.waitForTimeout(700);await A.screenshot({path:S('v_3')});await A.mouse.up();await A.waitForTimeout(200)}else{await tap(A);await A.waitForTimeout(n==4?350:700);await A.screenshot({path:S('v_'+n)})}
await L('w'+n,A);await A.click('#ammo');await A.waitForTimeout(700);await A.screenshot({path:S('v_r'+n)});await A.waitForTimeout(3000);await L('reloaded',A);
if(n==5){await A.click('#zoom');await A.waitForTimeout(500);await A.screenshot({path:S('v_scope')});await tap(A);await A.waitForTimeout(300);await L('scoped',A);await A.setViewportSize({width:844,height:390});await A.waitForTimeout(300);await A.screenshot({path:S('v_land')})}
await A.click('#quit')}await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)});
