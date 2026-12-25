const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
const ty={html:'text/html',js:'text/javascript',wasm:'application/wasm'};
http.createServer((q,r)=>{const f=__dirname+'/../heyabato'+(q.url=='/'?'/index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(+process.argv[2]);
const mock=([skew,lag])=>{const real=Date.now.bind(Date);window.real=real;Date.now=()=>real()+skew;
const id=Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map(),cb=[];let me={},due=0;window.starts=[];
const peers=()=>[...P.values()];const put=(p,d)=>{P.set(p,{peer:p,sameTab:p===id,isMe:true,kind:'viewer',presence:d,updatedAt:Date.now()});cb.forEach(f=>f({peers:peers()}))};
bc.onmessage=e=>{const n=performance.now();due=Math.max(due,n+lag+Math.random()*lag);setTimeout(()=>put(e.data.p,e.data.d),due-n)};
window.claude={use:async n=>n==='room'?{peers,onPeers:f=>{cb.push(f)},presence:async d=>{me={...me,...d};put(id,me);bc.postMessage({p:id,d:me})}}:null};
addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{const x=document.getElementById('big').textContent;if(x)starts.push([x,real()])}).observe(document.getElementById('big'),{childList:true}))};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+__dirname+'/out/person.y4m','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const c=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});
if(process.argv[5]){await c.route('**/gun.js',r=>r.fulfill({contentType:'text/javascript',body:'throw 0'}));await c.route('**/vision_bundle.js',r=>r.fulfill({contentType:'text/javascript',body:'export const PoseLandmarker={createFromOptions:async()=>({detect:()=>({landmarks:[]})})}'}))}const [sk,lg]=[+process.argv[3],+process.argv[4]];const A=await c.newPage(),B=await c.newPage();await A.addInitScript(mock,[0,lg]);await B.addInitScript(mock,[sk,lg]);
for(const[n,p]of[['A',A],['B',B]]){p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&!/INFO|W0000|I0000/.test(m.text())&&console.log(n,m.text().slice(0,200)));await p.goto('http://localhost:'+process.argv[2]+'/')}
const S=n=>__dirname+'/out/'+n+'.png',st=async p=>p.evaluate(()=>['title','lobby','end'].find(i=>!document.getElementById(i).hidden)+' | '+['score','big','small','rounds','eh','es','sAi','sNet','sOp','lnote'].map(i=>document.getElementById(i).textContent).join(' | ')+' my '+myHp.style.width+' op '+opHp.style.width);
await A.click('#go');await B.click('#go');for(const p of[A,B])await p.waitForFunction(()=>!ready.disabled,null,{timeout:35000});await A.waitForTimeout(1500);
const go=async(x,y,s)=>{for(const p of[A,B])await p.evaluate(()=>{starts.length=0});await x.click(s);await x.waitForTimeout(700);await y.click(s);await A.waitForTimeout(6900);const[a,b]=[await A.evaluate(()=>starts),await B.evaluate(()=>starts)];
console.log(process.argv.slice(2).join(' '),'A-B ms:',a.map(([k,t])=>{const o=b.find(z=>z[0]===k);return k+':'+(o?t-o[1]:'none')}).join(' '))};
await go(A,B,'#ready');for(const p of[A,B])await p.evaluate(()=>quit.click());await A.waitForTimeout(1500);await go(B,A,'#ready');await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)});
