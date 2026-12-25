/* Weapons built from primitives, in millimetres: x = right, y = up (0 = bore), forward = -z.
   Profiles are written as [u, v]: u = distance forward from the back of the slide or receiver, v = height.
   Each model gives its parts, its poses and move(t), which places the moving parts for a moment in time. */
import * as T from './three.module.min.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
const go=(t,a,b)=>ease((t-a)/(b-a)), hump=(t,a,l)=>t>a&&t<a+l?Math.sin((t-a)/l*Math.PI):0;
/* How far a magazine is out: falls from t0 to t1, a new one comes up from t1 to t2. */
const swap=(r,t0,t1,t2)=>r<t0||r>=t2?0:r<t1?420*((r-t0)/(t1-t0))**2:230*(1-ease((r-t1)/(t2-t1)));

export function createGun(canvas){
 const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.7;
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(45,1,10,3000);
 /* A small studio of light panels, so the metal has something to reflect. */
 const room=new T.Scene();room.background=new T.Color(0x59616e);
 for(const[x,y,z,w,h,c]of[[0,300,0,260,260,9],[-300,60,60,160,260,4],[300,90,-40,120,260,3],[0,120,320,300,90,2.2]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c,c*1.04),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(room,.03,1,1000).texture;pm.dispose();
 const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-160,300,200);scene.add(key);const fill=new T.DirectionalLight(0xcfe0ff,1.5);fill.position.set(60,40,300);scene.add(fill);

 const mat=(color,metalness,roughness,o={})=>new T.MeshStandardMaterial({color,metalness,roughness,...o});
 const wood=mat(0x4a220e,.05,.5), olive=mat(0x2f3522,.05,.75), poly=mat(0x24262a,.1,.6), redShell=mat(0xc32030,.1,.5), glass=mat(0x3f6fb8,.9,.08);
 const cv=document.createElement('canvas');cv.width=cv.height=32;const q=cv.getContext('2d');
 q.fillStyle='#fff';q.fillRect(0,0,32,32);q.strokeStyle='#444';q.lineWidth=7;q.beginPath();q.moveTo(-4,-4);q.lineTo(36,36);q.moveTo(36,-4);q.lineTo(-4,36);q.stroke();
 const checker=new T.CanvasTexture(cv);checker.wrapS=checker.wrapT=T.RepeatWrapping;checker.repeat.set(.36,.36);
 const steel=mat(0x4a4e56,.8,.36), frameM=mat(0x3a3e45,.55,.48), barrelM=mat(0x7b808a,.95,.24), dark=mat(0x08090b,.3,.8), small=mat(0x1b1d21,.8,.4),
  grip=mat(0x2e3034,.05,.75,{map:checker}), white=new T.MeshBasicMaterial({color:0xf4f4ee}), red=new T.MeshBasicMaterial({color:0xe0212f}), brass=mat(0xd9a441,.95,.25);

 const shape=p=>{const s=new T.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
 const bev=b=>({bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:16});
 const side=(to,s,w,m,x=0,b=.8)=>{const g=new T.ExtrudeGeometry(s instanceof T.Shape?s:shape(s),{depth:w-2*b,...bev(b)});g.translate(0,0,-w/2+b);g.rotateY(Math.PI/2);const o=new T.Mesh(g,m);o.position.x=x;to.add(o);return o};
 const cross=(to,p,u0,u1,m,b=.8)=>{const g=new T.ExtrudeGeometry(shape(p),{depth:u1-u0-2*b,...bev(b)});g.translate(0,0,-u1+b);const o=new T.Mesh(g,m);to.add(o);return o};
 const box=(to,x,v,u,w,h,l,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,l),m);o.position.set(x,v,-u);to.add(o);return o};
 const rod=(to,v,u0,u1,r,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,u1-u0,28),m);o.rotation.x=Math.PI/2;o.position.set(0,v,-(u0+u1)/2);to.add(o);return o};
 const pin=(to,x,v,u,r,l,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,l,20),m);o.rotation.z=Math.PI/2;o.position.set(x,v,-u);to.add(o);return o};


 const rig=new T.Group();scene.add(rig);
 const at=(o,x,v,u)=>{o.position.set(x,v,-u);return o}, grp=to=>{const o=new T.Group();to.add(o);return o};
 const hole=(s,p)=>{s.holes.push(new T.Path(p.map(a=>new T.Vector2(...a))));return s};
 const ringAt=(to,v,u,R,r,m)=>{const o=new T.Mesh(new T.TorusGeometry(R,r,10,28),m);to.add(at(o,0,v,u));return o};

 const build={
 m92f(gun){
 const slide=grp(gun),mag=grp(gun);
 /* slide: solid rear block, open top showing the barrel, front bridge */
 const sec=[[-13.5,-9],[-13.5,6],[-9,13],[9,13],[13.5,6],[13.5,-9]];
 cross(slide,sec,0,72,steel);cross(slide,[[-12.5,-9],[-12.5,5],[-8,11.5],[8,11.5],[12.5,5],[12.5,-9]],186,204,steel);
 const wall=[[70,-9],[70,10],[74,10],[84,3],[178,3],[188,8],[188,-9]];
 side(slide,wall,4.6,steel,-11.1);side(slide,wall,4.6,steel,11.1);
 for(const x of[-13.5,13.5])for(let i=0;i<9;i++)box(slide,x,-1.5,8+i*2.7,.9,13,1.2,dark);
 box(slide,0,13,40,9,.5,58,small);
 box(slide,-5.6,16.2,9,5.2,6.4,9,small);box(slide,5.6,16.2,9,5.2,6.4,9,small);box(slide,0,14.2,9,8,2.4,9,small);
 box(slide,-5.6,16.8,4.4,2.2,2.2,.3,white);box(slide,5.6,16.8,4.4,2.2,2.2,.3,white);
 side(slide,[[191,11],[192,18.5],[196,18.5],[201,11]],3.2,small);box(slide,0,16.4,191,2,2.2,.4,red);
 box(slide,13.4,5,66,1,3,24,small);box(slide,13.9,5,55,.5,2,3,red);
 for(const x of[-1,1]){pin(slide,x*14.5,3,13,5,3,small);const l=side(slide,[[10,1],[10,7],[26,3],[26,-1]],2.6,small,x*16);l.position.y=0;pin(slide,x*13.7,-3,28,1.3,.6,red)}
 box(slide,0,2,0,7,9,.6,dark);

 /* barrel and guide rod stay with the frame */
 rod(gun,0,62,214,7.4,barrelM);rod(gun,0,213,214.3,4.6,dark);box(gun,0,1,86,15.5,14,26,barrelM);rod(gun,-13,100,197,3.8,barrelM);

 /* frame with trigger guard and grip */
 const f=shape([[-15,-9.5],[160,-9.5],[163,-14],[160,-22],[112,-25],[110,-34],[114,-52],[108,-58],[62,-58],[51,-54],[45,-72],[33,-119],[-23,-119],[-24,-108],[-12,-66],[-5,-40],[-7,-28],[-20,-19],[-21,-13]]);
 f.holes.push(new T.Path([[56,-28],[102,-28],[103,-36],[104,-51],[64,-52],[56,-46]].map(a=>new T.Vector2(...a))));
 side(gun,f,25,frameM,0,1.6);
 side(gun,[[72,-24],[80,-24],[78,-34],[80,-46],[75,-47],[71,-36]],7,small);
 const gp=[[8,-32],[46,-32],[47,-58],[31,-114],[-19,-114],[-8,-68],[1,-44]];
 for(const x of[-1,1]){side(gun,gp,5,grip,x*14.4,1.5);pin(gun,x*17,-42,30,3,1.2,barrelM);pin(gun,x*17,-104,8,3,1.2,barrelM);pin(gun,x*17,-74,17,6,.9,small)}
 side(gun,[[58,-10],[58,-16],[96,-15],[100,-11],[98,-9]],3,small,-14);pin(gun,-14,-14,122,4.5,3,small);box(gun,-14.5,-17,122,2.4,8,5,small);
 pin(gun,-14.5,-40,52,4,4,small);pin(gun,13.4,-15,122,3,1.6,small);side(gun,[[60,-15],[60,-18],[92,-18],[92,-15]],2,small,13.2);
 /* ring hammer, cocked */
 const ham=new T.Group();ham.position.set(0,-10,3);gun.add(ham);
 const ring=new T.Mesh(new T.TorusGeometry(4.2,2,10,24),small);ring.rotation.y=Math.PI/2;ring.position.set(0,9,8);ring.scale.z=2;ham.add(ring);
 const arm=box(ham,0,3,-4,6,10,5,small);arm.rotation.x=.7;

 /* magazine: own axis runs down the grip */
 const ax=new T.Vector3(0,-96,22).normalize();
 side(mag,[[14,-24],[44,-24],[28,-117],[-16,-117]],16,barrelM,0,1);side(mag,[[-22,-117],[33,-117],[33,-124],[-24,-124]],25,small,0,1.4);
 const br=pin(mag,0,-22,30,4.8,1,brass);br.rotation.set(Math.PI/2,0,0);br.scale.y=22;


 return{pivot:[20,-40],muzzle:[214,0],ms:1900,kick:1,tall:[-104,-300],wide:[-96,-270],pitch:.13,
  show:{tall:[-22,-52,-560],wide:[-10,-34,-470],rot:[.33,-1.02,.24]},bump:[[980,170]],snap:[1340,140],shell:[25,12,8,84],
  move({s,r,busy,empty,locked}){
   /* blowback: 50 mm back in 35 ms, home by 125 ms; stays back on the last round */
   let back=s<35?clamp(s/35):s<50?1:1-ease((s-50)/75);
   if(locked)back=s<35?clamp(s/35):.92;
   if(busy&&empty)back=r<1330?.92:.92*(1-clamp((r-1330)/45));
   slide.position.z=50*back;ham.rotation.x=.45*clamp(back*2);
   mag.position.copy(ax).multiplyScalar(busy?swap(r,300,680,1020):0)}}},

 /* .357 revolver, 6 shots, swing-out cylinder */
 python(gun){
  const blue=mat(0x3c4250,.92,.2);
  rod(gun,0,60,172,8,blue);rod(gun,0,171,172.6,4.9,dark);rod(gun,-15,64,168,7,blue);box(gun,0,-7,116,9,16,104,blue);
  box(gun,0,11,116,7,7,108,blue);for(let i=0;i<4;i++)box(gun,0,10,80+i*22,7.4,3,12,dark);
  side(gun,[[146,14],[162,23],[168,23],[168,14]],3.4,small);box(gun,0,20,155,3.6,5,3,red);
  const f=hole(shape([[-10,-14],[-4,6],[4,14.5],[68,14.5],[68,-38],[56,-42],[14,-44],[-6,-38]]),[[18,8.5],[60,8.5],[60,-34.5],[18,-34.5]]);side(gun,f,17,blue,0,1.2);
  cross(gun,[[-17,-22],[-14,-2],[0,8],[14,-2],[17,-22],[10,-33],[-10,-33]],8,17,blue);
  const tg=hole(shape([[20,-40],[66,-40],[64,-58],[52,-68],[32,-67],[18,-54]]),[[26,-42],[60,-42],[58,-56],[50,-62],[34,-61],[25,-53]]);side(gun,tg,9,blue);side(gun,[[38,-38],[46,-38],[43,-50],[46,-60],[41,-60],[37,-50]],6,small);
  side(gun,[[-10,-12],[2,-26],[18,-44],[16,-62],[2,-118],[-42,-112],[-32,-72],[-20,-42],[-18,-22]],29,wood,0,5);
  for(const x of[-1,1]){pin(gun,x*14.6,-40,-8,4.5,1,barrelM);box(gun,x*4.6,17,6,3.6,5,7,small);box(gun,x*4.6,17.5,2.4,1.6,1.8,.3,white)}
  const ham=at(grp(gun),0,-10,2);side(ham,[[2,0],[2,16],[-6,21],[-17,24],[-15,17],[-6,11],[-5,0]],7,small);
  const cyl=grp(gun),drum=grp(cyl),rounds=grp(drum);
  rod(drum,0,19,59,20,blue);rod(drum,0,58,70,3.4,barrelM);
  for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/2,b=a+Math.PI/6;const c=rod(rounds,0,17.9,40,5.6,brass);c.position.x=Math.cos(a)*12.6;c.position.y=Math.sin(a)*12.6;
   const p=rod(rounds,0,17.6,18.5,2,small);p.position.x=c.position.x;p.position.y=c.position.y;const h=rod(drum,0,18.7,19.5,5.8,dark);h.position.x=c.position.x;h.position.y=c.position.y;
   const fl=rod(drum,0,30,59.6,4.6,dark);fl.position.x=Math.cos(b)*20.5;fl.position.y=Math.sin(b)*20.5}
  let turn=0;
  return{pivot:[0,-50],muzzle:[173,0],ms:2600,kick:2,tall:[-112,-310],wide:[-104,-280],pitch:.13,
   show:{tall:[14,-34,-440],wide:[14,-26,-380],rot:[.42,.8,-.24]},bump:[[1560,170]],snap:[2230,140],
   events:[[620,(_,ej)=>{for(let i=0;i<6;i++)ej(-34+(i%3)*10,-20+i*3,14,-.35,1.1)}]],
   fire(){turn++},
   move({s,r,busy}){
    drum.rotation.z=(turn-1+clamp(s/60))*-Math.PI/3;ham.rotation.x=s<40?-.55:-.55*go(s,480,250);
    const open=busy?go(r,250,430)*(1-go(r,2080,2260)):0;cyl.position.set(-36*open,-13-7*open,0);
    rounds.visible=!busy||r<620||r>1150;rounds.position.z=busy&&r>1150?150*(1-go(r,1150,1650)):0;
    return{tilt:busy?.75*(go(r,430,600)-go(r,800,1000)):0}}}},

 /* MP5: roller-delayed 9 mm, 30-round curved magazine */
 mp5(gun){
  cross(gun,[[-15,-15],[-16.5,6],[-9,21],[9,21],[16.5,6],[15,-15]],0,196,steel,1.2);rod(gun,24,120,298,9.5,steel);
  for(const x of[-1,1])box(gun,x*16.2,-3,100,1.4,4,170,small);
  box(gun,0,-1,-3,27,30,8,poly);pin(gun,0,-9,4,3,32,barrelM);
  cross(gun,[[-14,-20],[-21,-10],[-21,10],[-13,19],[13,19],[21,10],[21,-10],[14,-20]],198,296,poly,2.5);for(let i=0;i<6;i++)for(const x of[-1,1])box(gun,x*20.8,0,214+i*13,1.2,18,5,dark);
  rod(gun,0,290,338,8,barrelM);rod(gun,0,337,338.6,4.6,dark);
  box(gun,0,14,302,12,28,9,small);ringAt(gun,36,302,12.5,2.2,small);box(gun,0,31,302,2,12,2.4,small);box(gun,0,37.5,300.6,1.6,2.6,.3,white);
  box(gun,0,23,16,20,7,24,small);const dr=new T.Mesh(new T.CylinderGeometry(9,9,14,24),small);gun.add(at(dr,0,33,16));dr.rotation.x=-.35;ringAt(gun,36,7.5,3.4,1.3,white);
  const f=hole(shape([[-6,-14],[122,-14],[122,-30],[104,-32],[100,-60],[58,-60],[46,-64],[30,-130],[-14,-124],[4,-62],[0,-36],[-8,-26]]),[[52,-34],[95,-34],[92,-54],[58,-54],[52,-50]]);side(gun,f,30,poly,0,2.5);
  side(gun,[[72,-30],[80,-30],[77,-40],[80,-50],[75,-50],[70,-40]],7,small);
  side(gun,[[124,-12],[166,-12],[164,-44],[126,-44]],27,steel);for(const x of[-1,1]){pin(gun,x*16,-26,30,5,2,small);box(gun,x*16.4,-26,38,2,4,16,white)}
  box(gun,16.6,8,118,1,11,38,dark);const bolt=box(gun,16.4,8,118,1.6,9,36,barrelM);
  const mag=grp(gun);side(mag,[[130,-24],[160,-24],[163,-84],[174,-150],[186,-196],[158,-204],[144,-156],[133,-88]],19,barrelM,0,1.2);for(let i=0;i<4;i++)for(const x of[-1,1]){const l=box(mag,x*9.7,-70-i*30,147+i*4.5,.8,2,24,small);l.rotation.x=.16}
  const br=rod(mag,-20,135,157,4.8,brass);
  const h=grp(gun);pin(h,-14,24,262,4,24,small);pin(h,-28,24,262,5.5,6,small);
  return{pivot:[30,-50],muzzle:[340,0],ms:2300,kick:.42,tall:[-142,-310],wide:[-130,-290],pitch:.1,
   show:{tall:[46,-34,-640],wide:[30,-10,-540],rot:[.3,.98,-.22]},bump:[[1150,170]],snap:[1720,130],shell:[15,18,8,118],
   move({s,r,busy,empty}){
    bolt.position.z=-118+30*(s<20?clamp(s/20):1-clamp((s-20)/40));
    const o=busy?swap(r,480,860,1190):0;mag.position.set(0,-o,-o*.08);
    h.position.z=busy&&empty?62*(go(r,250,420)-clamp((r-1700)/50)):0}}},

 /* Pump shotgun with a wooden stock */
 m870(gun){
  side(gun,[[-6,-22],[-2,10],[12,21],[204,21],[204,-28],[0,-28]],33,steel,0,3);rod(gun,8,200,520,11.5,steel);rod(gun,8,519,520.6,9,dark);rod(gun,-19,200,452,11.5,steel);rod(gun,-19,446,460,13.5,small);
  box(gun,0,-6,440,8,16,12,small);const bead=new T.Mesh(new T.SphereGeometry(3.4,16,12),brass);gun.add(at(bead,0,23,512));
  box(gun,0,21.4,100,7,1,190,small);box(gun,16.7,7,110,1,15,66,dark);const bolt=box(gun,16.6,7,110,1.6,13,62,barrelM);
  box(gun,0,-28.6,120,18,1.4,72,dark);
  const tg=hole(shape([[-2,-27],[70,-27],[64,-46],[52,-56],[18,-55],[4,-44]]),[[8,-31],[60,-31],[56,-44],[48,-50],[22,-49],[11,-41]]);side(gun,tg,11,small);side(gun,[[32,-28],[40,-28],[37,-38],[40,-48],[35,-48],[31,-38]],6,barrelM);
  side(gun,[[0,8],[-2,-26],[-30,-44],[-58,-46],[-96,-62],[-330,-112],[-332,6],[-92,-4],[-44,4]],34,wood,0,8);
  const pump=grp(gun);rod(pump,-17,268,408,21,wood);for(let i=0;i<9;i++)rod(pump,-17,284+i*13,288+i*13,21.6,dark);
  const shell=grp(gun);rod(shell,0,0,52,9.6,redShell);rod(shell,0,-12,2,10.2,brass);
  return{pivot:[10,-30],muzzle:[522,8],ms:2900,kick:2.6,tall:[-92,-330],wide:[-84,-300],pitch:.09,
   show:{tall:[-34,-10,-640],wide:[-20,8,-540],rot:[.42,-.85,.75]},snap:[2420,200],
   bump:[[560,120],[940,120],[1320,120],[1700,120]],
   shotEvents:[[430,(_,ej)=>ej(20,8,110,1,2,'red')]],
   move({s,r,busy,empty}){
    let p=go(s,260,420)-go(s,480,660);if(busy)p=go(r,2060,2220)-go(r,2300,2460);
    pump.position.z=74*p;bolt.position.z=-110+60*p;
    /* four shells go in from below, one by one */
    const n=(r-300)/380,i=Math.floor(n),q=n-i;shell.visible=busy&&n>=0&&n<4;
    shell.position.set(0,mix(-170,-30,ease(q*1.5)),-(70+60*ease((q-.55)*2.4)));if(q>.97)shell.visible=false;
    return{tilt:-.12*p}}}},

 /* Bolt-action sniper rifle with a scope */
 m700(gun){
  rod(gun,0,-6,130,17,steel);const b=new T.Mesh(new T.CylinderGeometry(9,13,470,28),steel);b.rotation.x=-Math.PI/2;gun.add(at(b,0,0,360));rod(gun,0,594,612,11.5,small);rod(gun,0,611,612.6,5,dark);
  side(gun,[[360,-4],[362,-26],[180,-42],[130,-46],[30,-46],[8,-56],[-20,-112],[-62,-114],[-52,-66],[-90,-62],[-350,-116],[-352,2],[-130,2],[-74,-14],[-30,-10],[0,-4]],46,olive,0,9);
  const tg=hole(shape([[6,-44],[72,-44],[66,-62],[54,-68],[22,-67],[8,-58]]),[[14,-48],[62,-48],[58,-58],[50,-62],[26,-61],[15,-55]]);side(gun,tg,10,small);side(gun,[[34,-44],[41,-44],[38,-52],[41,-60],[37,-60],[33,-52]],6,barrelM);
  rod(gun,50,-20,190,13,poly);const oc=new T.Mesh(new T.CylinderGeometry(20,13,46,32),poly);oc.rotation.x=Math.PI/2;gun.add(at(oc,0,50,-28));rod(gun,50,-62,-46,20.5,poly);
  const ob=new T.Mesh(new T.CylinderGeometry(13,25,44,32),poly);ob.rotation.x=Math.PI/2;gun.add(at(ob,0,50,206));rod(gun,50,226,262,25,poly);rod(gun,50,-62.8,-61.5,16.5,glass);rod(gun,50,261,262.8,21,glass);
  box(gun,0,50,90,30,30,30,poly);const tu=new T.Mesh(new T.CylinderGeometry(10,10,20,24),small);gun.add(at(tu,0,72,90));pin(gun,20,50,90,10,16,small);
  for(const u of[24,150]){rod(gun,50,u-8,u+8,16,small);box(gun,0,28,u,16,24,14,small)}
  box(gun,16.4,6,82,2,14,56,dark);
  const bolt=grp(gun),hd=grp(bolt);rod(bolt,0,-22,100,9,barrelM);const st=box(hd,30,0,8,34,7,7,barrelM);const kn=new T.Mesh(new T.SphereGeometry(9.5,20,14),small);hd.add(at(kn,50,0,6));
  const mag=grp(gun);side(mag,[[80,-40],[142,-40],[142,-84],[80,-78]],24,small,0,1.4);
  return{pivot:[10,-40],muzzle:[614,0],ms:2700,kick:3,tall:[-156,-370],wide:[-148,-340],pitch:.075,
   show:{tall:[-50,-20,-640],wide:[-30,0,-560],rot:[.34,-.95,.26]},bump:[[1180,170]],snap:[2080,150],
   shotEvents:[[620,(_,ej)=>ej(16,10,80,.9,1,'long')]],
   move({s,r,busy,empty}){
    let up=go(s,340,460)-go(s,1000,1120),bk=go(s,460,640)-go(s,800,1000);
    if(busy){up=go(r,1450,1560)-go(r,2030,2140);bk=go(r,1560,1740)-go(r,1840,2030)}
    hd.rotation.z=-.65+1.15*up;bolt.position.z=78*bk;
    mag.position.y=-(busy?swap(r,420,820,1210):0);
    return{tilt:-.05*bk}}}}
 };

 /* spent cases */
 const shells=[...Array(12)].map(()=>{const o=new T.Mesh(new T.CylinderGeometry(4.8,4.8,19,14),brass);o.visible=false;scene.add(o);return{o,t:-1e9,p:new T.Vector3,v:new T.Vector3}});let sn=0;
 const ej=now=>(x,v,u,dir=1,_=1,kind)=>{const c=shells[sn++%12];rig.updateMatrixWorld(true);c.p.set(x,v,-u);cur.gun.localToWorld(c.p);
  c.v.set((260+Math.random()*120)*dir,(330+Math.random()*90)*(dir<0?.2:1),110+Math.random()*60);c.t=now;c.r=Math.random()*6;c.o.material=kind==='red'?redShell:brass;c.o.scale.set(...(kind==='red'?[1.9,2.8,1.9]:kind==='long'?[1.2,2.6,1.2]:[1,1,1]))};

 const made={};let cur,id;
 let shotAt=-1e9,relAt=-1e9,locked=false,wasEmpty=false,W=1,H=1,sPrev=1e9,rPrev=1e9;
 const vec=new T.Vector3;
 const pick=k=>{if(cur)cur.hold.visible=false;id=k;if(!made[k]){const hold=grp(rig),gun=grp(hold),m=build[k](gun);gun.position.set(0,-m.pivot[1],m.pivot[0]);made[k]={...m,hold,gun}}cur=made[k];cur.hold.visible=true};
 pick('m92f');
 const api={
  ready(k){if(k!==id){pick(k);api.reset()}},
  size(w,h,d){W=w;H=h;gl.setPixelRatio(d);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},
  fire(now,last){shotAt=now;sPrev=-1;cur.fire?.();if(last)locked=true},
  reload(now){relAt=now;rPrev=-1;wasEmpty=locked},
  reset(){shotAt=relAt=-1e9;locked=false;for(const c of shells)c.t=-1e9},
  muzzle(){vec.set(0,cur.muzzle[1],-cur.muzzle[0]);cur.gun.localToWorld(vec).project(cam);return{x:(vec.x+1)/2*W,y:(1-vec.y)/2*H}},
  render(now){
   const tall=H>W, s=now-shotAt, r=now-relAt, m=cur, busy=r>=0&&r<m.ms, a=tall?m.tall:m.wide, b=tall?m.show.tall:m.show.wide, R=m.show.rot;
   if(busy&&r>m.ms*.8)locked=false;
   const extra=m.move({s,r,busy,empty:wasEmpty,locked})||{};
   const kick=(s<40?clamp(s/40):Math.exp(-(s-40)/(60+m.kick*22)))*m.kick;
   const k=busy?ease(r/280)*(1-ease((r-m.ms+420)/400)):0;
   let up=0;if(busy)for(const[x,l]of m.bump)up+=hump(r,x,l);const snap=busy?hump(r,...m.snap):0;
   rig.position.set(mix(0,b[0],k),mix(a[0],b[1],k)+kick*6+up*11,mix(a[1],b[2],k)+kick*18+snap*12);
   rig.rotation.set(mix(m.pitch,R[0],k)+kick*.12+snap*.07+(extra.tilt||0),R[1]*k,R[2]*k,'YXZ');
   const run=(list,t,prev)=>{if(list)for(const[x,f]of list)if(t>=x&&prev<x)f(now,ej(now))};
   if(m.shell&&s>=m.shell[0]&&sPrev<m.shell[0])ej(now)(...m.shell.slice(1));
   if(!busy)run(m.shotEvents,s,sPrev);sPrev=s;run(m.events,r,rPrev);rPrev=r;
   for(const c of shells){const a=(now-c.t)/1000;c.o.visible=a>=0&&a<.9;if(c.o.visible){c.o.position.set(c.p.x+c.v.x*a,c.p.y+c.v.y*a-900*a*a,c.p.z+c.v.z*a);c.o.rotation.set(1.57+a*15,c.r+a*9,a*20)}}
   gl.render(scene,cam);
  },
  /* Side view on a clear ground: this is how the pictures in guns/ were made. */
  portrait(k,w,h){
   pick(k);api.reset();api.size(w,h,1);cur.move({s:1e9,r:-1,busy:false});rig.position.set(0,0,0);rig.rotation.set(0,-Math.PI/2,0);rig.updateMatrixWorld(true);
   const b=new T.Box3().setFromObject(cur.gun),c=b.getCenter(new T.Vector3),z=b.getSize(new T.Vector3),o=new T.OrthographicCamera(),q=Math.max(z.x/w,z.y/h)*.53;
   o.left=-w*q;o.right=w*q;o.top=h*q;o.bottom=-h*q;o.near=1;o.far=2000;o.position.set(c.x,c.y,c.z+1000);o.updateProjectionMatrix();gl.render(scene,o)}
 };
 return api;
}
