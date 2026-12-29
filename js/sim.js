{
// ---------- static content ----------
const ico={
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v8M8 12h8"/>',
 anchor:'<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="8" r="1.2"/><circle cx="8" cy="16" r="1.2"/><circle cx="16" cy="16" r="1.2"/>',
 home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
 key:'<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 flag:'<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>'};
const ben=[
 ['shield','שכבה שנייה','נעילה נוספת, אחרי נעילת הכספת.'],
 ['lock','נעילה על האקדח עצמו','הכספת נפתחה, והאקדח עדיין נעול למתקן.'],
 ['anchor','מוברג לכספת','ברגי ג׳מבו 10 מ״מ, לדופן הכספת.'],
 ['home','הקוד לא מספיק','מי שיודע את קוד הכספת עדיין צריך את המפתח.'],
 ['key','נפתח במפתח','נעילה ושחרור בסיבוב.'],
 ['gear','מכני לגמרי','בלי חשמל ובלי סוללות.'],
 ['flag','פיתוח ישראלי','נולד מפריצה אמיתית.']];


const STEPS=[
 {n:'הערכה המפורקת',h:'כל החלקים, לפני ההתקנה',p:'פלטה, ברגים, מכסה ומנעול עם מפתח.',r:'חלקים'},
 {n:'שלב 1 מתוך 4',h:'מקבעים את הפלטה',p:'ברגי ג׳מבו 10 מ״מ לדופן הכספת.',r:'פלטה וברגים',img:'p_base',alt:'פלטת הבסיס מוברגת לרצפת הכספת, הפין עומד במרכז'},
 {n:'שלב 2 מתוך 4',h:'מניחים את האקדח',p:'הפין עובר דרך שמורת ההדק, והלשוניות המכופפות מונעות תזוזה.',r:'הנשק',img:'p_gun',alt:'אקדח מונח על הפלטה כשהפין עובר דרך שמורת ההדק'},
 {n:'שלב 3 מתוך 4',h:'סוגרים את המכסה',p:'ההדק מכוסה בפלדה.',r:'מכסה',img:'p_cover',alt:'המכסה העליון סגור מעל האקדח והפין בולט דרכו'},
 {n:'שלב 4 מתוך 4',h:'נועלים במפתח',p:'סיבוב אחד, והאקדח נעול.',r:'נעילה',img:'p_locked',alt:'צילינדר מגנום נעול על הפין עם המפתח'}];

const rail=document.getElementById('rail');
rail.innerHTML=STEPS.map(s=>`<span>${s.r}</span>`).join('');
const railEls=[...rail.children];
const $=id=>document.getElementById(id);
let curStep=-1;
function setStep(i,frac){
  if(i!==curStep){curStep=i;const s=STEPS[i];$('cn').textContent=s.n;$('ch').textContent=s.h;$('cp').textContent=s.p;railEls.forEach((e,k)=>e.classList.toggle('on',k===i));}
  $('cb').style.width=(frac*100).toFixed(1)+'%';
}
setStep(0,0);
// step boundaries (progress 0..1); the prev/next buttons jump between these
const B=[0,.08,.29,.49,.67,.9],STOPS=[...B,1];

// ---------- 3D ----------
const sim=$('sim'),cv=$('cv'),stage=sim.querySelector('.stage'),navEl=$('simnav'),navP=$('simPrev'),navN=$('simNext');
let ok=!!window.THREE;
let renderer;
if(ok){try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});}catch(e){ok=false}}
if(!ok){$('nogl').style.display='grid';cv.style.display='none';sim.classList.add('off');stage.removeAttribute('tabindex');}
else{
const T=THREE;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color(0x0e0f11);
const cam=new T.PerspectiveCamera(34,1,0.5,500);cam.userData.k=1;

// ---- procedural textures ----
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function canv(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
const speckFn=(g,w,h)=>{g.fillStyle='#8c8f93';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const r=rnd()*1.6+.3;g.fillStyle=rnd()<.55?`rgba(60,62,66,${.12+rnd()*.3})`:`rgba(220,223,227,${.08+rnd()*.2})`;g.beginPath();g.arc(rnd()*w,rnd()*h,r,0,7);g.fill()}};
const wallMap=canv(512,512,speckFn,[4,3.2]);wallMap.encoding=T.sRGBEncoding;
const noiseFn=a=>(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);g.globalAlpha=a;for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'#000':'#fff';const s=1+rnd()*2;g.fillRect(rnd()*w,rnd()*h,s,s)}};
const stip=canv(256,256,noiseFn(.6),[1.1,1.1]);
const fine=canv(256,256,noiseFn(.35),[.25,.25]);
const floorBump=canv(256,256,noiseFn(.5),[4,3]);
const thread=canv(8,64,(g,w,h)=>{for(let y=0;y<h;y+=8){const gr=g.createLinearGradient(0,y,0,y+8);gr.addColorStop(0,'#000');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,y,w,8)}},[1,3]);
const keyText=canv(256,128,(g,w,h)=>{g.fillStyle='#c9cdd2';g.fillRect(0,0,w,h);g.fillStyle='#5d6168';g.font='bold 44px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('MAGNUM',w/2,h/2)});keyText.encoding=T.sRGBEncoding;

// ---- environment (studio panels) for metal reflections ----
{const es=new T.Scene();
 es.add(new T.Mesh(new T.BoxGeometry(60,40,60),new T.MeshBasicMaterial({color:0x0c0d0f,side:T.BackSide})));
 const pan=(w,h,c,x,y,z,ry,rx)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);es.add(m)};
 pan(30,6,0xffffff,0,19,0,0,Math.PI/2);pan(8,24,0xd8dde6,29,4,0,Math.PI/2);pan(8,20,0x9aa3ae,-29,2,-6,Math.PI/2);pan(26,4,0xffffff,0,6,-29,0);pan(20,3,0x777c84,0,-6,29,0);
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,0.035).texture;}

// ---- lights ----
scene.add(new T.HemisphereLight(0xdfe6f0,0x111111,0.28));
const sun=new T.DirectionalLight(0xffffff,1.1);sun.position.set(16,48,28);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:5,far:150});sun.shadow.bias=-0.0004;sun.shadow.radius=3;scene.add(sun);
const rim=new T.DirectionalLight(0xb8c6ff,0.45);rim.position.set(-30,20,-20);scene.add(rim);
const led=new T.PointLight(0xfff3e0,0.5,60,2);led.position.set(0,30,-6);scene.add(led);

// ---- materials ----
const S=(o)=>new T.MeshStandardMaterial(o);
const M={
 coat:S({color:0x141518,roughness:.5,metalness:.45,bumpMap:fine,bumpScale:.015,envMapIntensity:.5}),
 poly:S({color:0x161719,roughness:.82,metalness:.05,bumpMap:stip,bumpScale:.012,envMapIntensity:.35}),
 polyS:S({color:0x121314,roughness:.6,metalness:.1,envMapIntensity:.4}),
 slide:S({color:0x1d1f22,roughness:.28,metalness:.85,envMapIntensity:.75}),
 chrome:S({color:0xf5f7fa,roughness:.06,metalness:1,envMapIntensity:1.25}),
 zinc:S({color:0xc8ccd2,roughness:.3,metalness:1}),
 thr:S({color:0xbfc3c9,roughness:.35,metalness:1,bumpMap:thread,bumpScale:.05}),
 nickel:S({color:0xd5d8dc,roughness:.2,metalness:1}),
 keyhead:S({color:0xffffff,map:keyText,roughness:.25,metalness:.9}),
 dark:S({color:0x050505,roughness:.9}),
 wall:S({color:0xb4b7bc,map:wallMap,bumpMap:wallMap,bumpScale:.004,roughness:.85,metalness:.3,envMapIntensity:.4}),
 floor:S({color:0x26282b,roughness:.7,metalness:.4,bumpMap:floorBump,bumpScale:.008,envMapIntensity:.35}),
 body:S({color:0x17181a,roughness:.45,metalness:.5,envMapIntensity:.5}),
 seam:S({color:0xa9adb3,roughness:.6,metalness:.6})};
const box=(w,h,d,m,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x||0,y||0,z||0);return b};
const shad=o=>{o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});return o};
// top-view outline in world (x,z), extruded up along +y
function slab(pts,depth,mat,holes,bev){
  const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));
  (holes||[]).forEach(h=>{const p=new T.Path();if(h.length===3)p.absarc(h[0],-h[1],h[2],0,Math.PI*2,true);else h.forEach((q,i)=>i?p.lineTo(q[0],-q[1]):p.moveTo(q[0],-q[1]));s.holes.push(p)});
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelSegments:2,curveSegments:28});
  g.rotateX(-Math.PI/2);return new T.Mesh(g,mat);
}
// side profile of pistol in (u,v): u along barrel, v up. Lying flat: world x=u+2.4, z=-v-1.95
const OX=2.4,OZ=-1.95,G=(u,v)=>[u+OX,-v+OZ];
function prof(pts,depth,mat,bev,holes){
  const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));
  (holes||[]).forEach(h=>{const p=new T.Path();h.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));s.holes.push(p)});
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:(bev||0)*.8,bevelSegments:3,curveSegments:16});
  g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.set(OX,0,OZ);return m;
}

// ================= SAFE (selectable) =================
// real published interiors of pistol safes sold in Israel (cm, 1 unit = 1 cm).
// Owner rule 2026-12-24: no maker or model names on the page — category + size only. Sources: internal research only.
// wy = height of the plate centre-line in wall mode: plate spans world y wy-8.3 .. wy+7.2, centred in H
const SAFES={
 s1:{g:'s',n:'קטנה 1',W:34,H:24,D:20,wall:0x8d9196,body:0x1b1c1f},
 s2:{g:'s',n:'קטנה 2',W:34,H:24,D:22.5,wall:0xa3a6ab,body:0x222428},
 m1:{g:'m',n:'בינונית 1',W:36,H:28.5,D:20,wall:0xb4b7bc,body:0x17181a},
 m2:{g:'m',n:'בינונית 2',W:39.4,H:27,D:22,wall:0x9da3a9,body:0x2b2f34},
 l1:{g:'l',n:'גדולה',W:35,H:43.5,D:27,wall:0xc7c2b5,body:0x2a2d31}};
Object.values(SAFES).forEach(s=>{s.wy=s.H/2-1});
let safe=null,SD=SAFES.m1,WL,WR,WB;
function buildSafe(cfg){
 if(safe){scene.remove(safe);safe.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
 SD=cfg;const W=cfg.W,H=cfg.H,D=cfg.D;led.position.y=H*.8;
 const mw=M.wall.clone();mw.color.set(cfg.wall);const mb=M.body.clone();mb.color.set(cfg.body);
 const g=new T.Group();
 g.add(box(W,2,D,M.floor,0,-1,0));
 WB=box(W,H,1.2,mw,0,H/2,-D/2-.4);g.add(WB);
 WL=box(1.2,H,D,mw,-W/2-.6,H/2,0);g.add(WL);
 WR=box(1.2,H,D,mw,W/2+.6,H/2,0);g.add(WR);
 g.add(box(W+3.4,3.2,2.6,mb,0,.4,D/2+.7));
 [[0,.15,-D/2+.25,W,.3,.3],[-W/2+.05,.15,0,.3,.3,D],[W/2-.05,.15,0,.3,.3,D],[-W/2+.05,H/2,-D/2+.25,.3,H,.3],[W/2-.05,H/2,-D/2+.25,.3,H,.3]].forEach(s=>g.add(box(s[3],s[4],s[5],M.seam,s[0],s[1],s[2])));
 // back-wall details sit right of the wall-mount plate (plate reaches x = -W/2+24.6)
 const wb=new T.Mesh(new T.CylinderGeometry(.9,.9,.6,6),M.zinc);wb.rotation.x=Math.PI/2;wb.position.set(W/2-2.6,H*.63,-D/2+.4);g.add(wb);
 const gm=new T.Mesh(new T.TorusGeometry(1.1,.35,10,24),S({color:0x111111,roughness:.6}));gm.position.set(W/2-4.7,H*.45,-D/2+.3);g.add(gm);
 const gh=new T.Mesh(new T.CircleGeometry(1,24),M.dark);gh.position.set(W/2-4.7,H*.45,-D/2+.25);g.add(gh);
 const door=new T.Group();door.position.set(-W/2-1.4,-.6,D/2+2);door.rotation.y=-1.98;
 door.add(box(W+2.6,H+2,4.4,mb,(W+2.6)/2,(H+2)/2-.4,2.2));
 door.add(box(W-4,H-4,.4,S({color:0x202225,roughness:.6,metalness:.4}),(W+2.6)/2,(H+2)/2-.4,-.15));
 [H*.21,H*.52,H*.82].forEach(y=>{const b=new T.Mesh(new T.CylinderGeometry(1,1,3.2,24),M.chrome);b.rotation.z=Math.PI/2;b.position.set(W+3.6,y,2.2);door.add(b)});
 const hd=new T.Mesh(new T.TorusGeometry(2.2,.35,10,32),M.chrome);hd.position.set(W*.8,H*.52,4.9);door.add(hd);
 const dial=new T.Mesh(new T.CylinderGeometry(2.6,2.6,.8,40),M.chrome);dial.position.set(W*.8,H*.71,4.7);dial.rotation.x=Math.PI/2;door.add(dial);
 g.add(door);
 g.traverse(c=>{if(c.isMesh)c.receiveShadow=true});door.traverse(c=>{if(c.isMesh)c.castShadow=true});
 scene.add(g);safe=g;
}
buildSafe(SAFES.m1);
// everything that mounts to the safe lives in "rig": floor = identity, wall = rotated onto the left wall
const rig=new T.Group();scene.add(rig);
const HOLES=[[-9.6,2.37],[-9.6,-4.37],[8.65,2.37],[8.65,-4.37]]; // 4 holes for 10 mm jumbo bolts; 2 (under the gun) are enough
HOLES.forEach(h=>{const c=new T.Mesh(new T.CircleGeometry(.55,20),M.dark);c.rotation.x=-Math.PI/2;c.position.set(h[0],.02,h[1]);rig.add(c)});
let WALL=true; // wall mount recommended; floor only in large safes
const qWall=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,-1,0)));
function setMount(){
 // wall: plate back sits on the back wall's inner face (z = -D/2+.2)
 if(WALL){rig.quaternion.copy(qWall);rig.position.set(-SD.W/2+12.6,SD.wy,-SD.D/2+.2)}else{rig.quaternion.identity();rig.position.set(0,0,0)}
 rig.updateMatrixWorld(true);
 STEPS[1].p=WALL?'ברגי ג׳מבו 10 מ״מ לדופן הכספת.':'ברגי ג׳מבו 10 מ״מ לרצפת הכספת.';curStep=-1;
}
setMount();

// ================= BASE PLATE =================
// ASSUMPTION (2026-12-24, not confirmed by the owner): kit footprint ~24 x 15.5 cm (plate x -10.4..13.6, z -7.2..8.3),
// taken from the existing 3D model, not from a drawing. Change these numbers when the owner sends the real size.
// Rebuilt 2026-12-29 from the owner's photo of the plate: ~22.5 x 15.5 cm (size estimated from the 10 mm bolt holes),
// a raised bridge across the middle with two slots for the cover legs, the pin off-centre on the bridge,
// 4 corner holes for 10 mm jumbo bolts, and one bent stop tab on the right edge, bottom corner (owner: "צד ימין").
const PT=.35,PH=1.5,Z0=-9.81,Z1=5.69,XL=-11.7,XR=10.8;
const plate=new T.Group();
const cr=.7;
plate.add(slab([[XL,Z0+cr],[XL+cr,Z0],[-6.4,Z0],[-6.4,Z1],[XL+cr,Z1],[XL,Z1-cr]],PT,M.coat,[[-9.6,2.37,.6],[-9.6,-4.37,.6]]));
plate.add(slab([[6.15,Z0],[XR-cr,Z0],[XR,Z0+cr],[XR,Z1],[6.15,Z1]],PT,M.coat,[[8.65,2.37,.6],[8.65,-4.37,.6]]));
const SLOTA=[[-2.05,3.32],[1.8,3.32],[1.8,4.12],[-2.05,4.12]],SLOTB=[[-2.05,-8.55],[1.8,-8.55],[1.8,-7.75],[-2.05,-7.75]];
const pf=slab([[-5,Z0],[4.75,Z0],[4.75,Z1],[-5,Z1]],PT,M.coat,[SLOTA,SLOTB]);pf.position.y=PH-PT;plate.add(pf);
{const len=Math.hypot(1.4,PH-PT)+.06,ang=Math.atan2(PH-PT,1.4);
 [[-5.7,1],[5.45,-1]].forEach(([x,s])=>{const b=box(len,PT,Z1-Z0,M.coat,x,(PH+PT)/2-PT/2,(Z0+Z1)/2);b.rotation.z=s*ang;plate.add(b)});}
{const tp=new T.Group();tp.position.set(XR-.05,PT/2,3.45);tp.rotation.z=.95;tp.add(box(3,PT,4.4,M.coat,1.5,0,0));plate.add(tp);} // bent stop tab
{const lp=[[0,0],[.5,0],[.5,4.5],[.33,4.65],[.33,4.95],[.5,5.1],[.5,5.3],[.4,5.4],[0,5.42]].map(p=>new T.Vector2(p[0],p[1]));
 const pin=new T.Mesh(new T.LatheGeometry(lp,40),M.chrome);pin.position.y=PH;plate.add(pin);
 const weld=new T.Mesh(new T.TorusGeometry(.55,.14,8,28),M.seam);weld.rotation.x=Math.PI/2;weld.position.y=PH+.05;plate.add(weld);}
shad(plate);rig.add(plate);

// ================= BOLTS (stud + washer, then nut) =================
const bolts=HOLES.slice(2).map(h=>{const g=new T.Group();
  const stud=new T.Group();
  const thr=new T.Mesh(new T.CylinderGeometry(.42,.42,5.2,20),M.thr);thr.position.y=-2.3;stud.add(thr);
  const wash=new T.Mesh(new T.CylinderGeometry(.98,.98,.12,28),M.zinc);wash.position.y=PT+.06;stud.add(wash);
  g.add(stud);
  const nut=new T.Mesh(new T.CylinderGeometry(.78,.78,.62,6),M.zinc);nut.position.y=PT+.43;g.add(nut);
  const ch=new T.Mesh(new T.CylinderGeometry(.6,.78,.08,6),M.zinc);ch.position.y=.35;nut.add(ch);
  g.position.set(h[0],0,h[1]);g.userData={stud,nut};shad(g);rig.add(g);return g});

// ================= PISTOL (generic, lying on its side) =================
const gun=new T.Group();
{const frame=[[-8.9,.75],[-8.9,-.35],[-8.6,-.75],[-4.6,-.75],[-4.8,-1.3],[-4.95,-2.5],[-4.6,-3.15],[-4,-3.4],[-.2,-3.4],[.6,-3.05],[1.05,-2.55],[1.35,-2.7],[1.75,-4.2],[2.2,-6.4],[2.6,-8.9],[7,-8.9],[7.35,-7.2],[7.9,-4.6],[8.5,-2.7],[9.3,-1.9],[9.5,-1.3],[9.1,-.9],[8.7,-.5],[8.6,.75]];
 const hole=[[-4.3,-1.05],[-4.45,-2.35],[-4.05,-2.9],[-.35,-2.9],[.3,-2.6],[.75,-1.95],[.6,-1.05]];
 const fm=prof(frame,2.7,M.poly,.15,[hole]);fm.position.y=.15;gun.add(fm);
 const sl=prof([[-9.4,.65],[8.9,.65],[9.2,1],[9.15,3.1],[8.9,3.35],[-9,3.35],[-9.4,3]],2.3,M.slide,.12);sl.position.y=.35;gun.add(sl);
 const at=(w,h,d,m,u,y,v)=>{const p=G(u,v);gun.add(box(w,h,d,m,p[0],y,p[1]))};
 for(let i=0;i<8;i++)at(.12,.05,2.1,M.dark,5.8+i*.36,2.79,2);
 for(let i=0;i<4;i++)at(.12,.05,2.1,M.dark,-7.9+i*.36,2.79,2);
 at(4.2,.04,.5,M.dark,1.2,2.79,3.0);                // slide/port line
 for(let i=0;i<4;i++)at(.4,.06,.45,M.dark,-8.3+i*.85,3.02,-.37); // rail notches
 at(3,.12,.4,M.polyS,.9,3.06,.55);                   // slide stop
 at(1,.1,.35,M.polyS,-2.3,3.05,.42);                 // takedown lever
 at(.45,.7,.45,M.slide,-8.6,1.5,3.57);               // front sight
 at(.8,1.2,.55,M.slide,8.4,1.5,3.6);                 // rear sight
 const mz=G(-9.45,2);const mr=new T.Mesh(new T.CylinderGeometry(.6,.6,.3,24),M.slide);mr.rotation.z=Math.PI/2;mr.position.set(mz[0],1.5,mz[1]);gun.add(mr);
 const mh=new T.Mesh(new T.CircleGeometry(.36,20),M.dark);mh.rotation.y=-Math.PI/2;mh.position.set(mz[0]-.16,1.5,mz[1]);gun.add(mh);
 const tr=prof([[-.1,-1.05],[.35,-1.05],[.3,-1.9],[.05,-2.55],[-.25,-2.7],[-.35,-2.5],[-.1,-2]],.6,M.polyS,.05);tr.position.y=1.2;gun.add(tr);
 const mb=prof([[2.6,-8.9],[7.2,-8.9],[7.35,-9.3],[7.1,-9.6],[2.8,-9.6],[2.5,-9.3]],2.9,M.polyS,.1);mb.position.y=.05;gun.add(mb);
}
shad(gun);rig.add(gun);

// ================= TOP COVER =================
const cover=new T.Group();
{// Rebuilt 2026-12-29 from the owner's photos: 4 mm steel, long hexagon along the pistol, legs 11.9 apart into the plate slots
 cover.add(slab([[-12.6,-4.3],[-2.6,-8.15],[2.6,-8.15],[12.3,-4.2],[12.3,-.2],[2.6,3.72],[-2.6,3.72],[-12.6,-.1]],.4,M.coat,[[0,0,.62]],.04));
 const LH=3.47;
 [[-.12,3.72,3.6],[-.12,-8.15,3.6]].forEach(l=>{cover.add(box(l[2],LH,.4,M.coat,l[0],-LH/2+.02,l[1]));
   const b=new T.Mesh(new T.CylinderGeometry(.3,.3,l[2],12,1,false,0,Math.PI/2),M.coat);b.rotation.z=Math.PI/2;cover.add(b);b.position.set(l[0],0,l[1]);});
 // third, angled tab next to the near leg: a stop under the front of the frame
 const t3=new T.Group();t3.position.set(-4.7,0,3.2);t3.rotation.set(-.45,-.38,0);t3.add(box(2.8,2.4,.4,M.coat,0,-1.2,0));cover.add(t3);}
shad(cover);rig.add(cover);

// ================= LOCK CYLINDER + KEY =================
const lock=new T.Group();
const plug=new T.Group();
const keyPivot=new T.Group();
{const pr=[[0,-2.7],[1.2,-2.7],[1.42,-2.62],[1.5,-2.45],[1.5,1.78],[1.43,1.84],[1.43,1.96],[1.5,2.02],[1.5,2.45],[1.42,2.62],[1.2,2.7],[0,2.7]].map(p=>new T.Vector2(p[0],p[1]));
 const body=new T.Mesh(new T.LatheGeometry(pr,56),M.chrome);body.rotation.z=-Math.PI/2;lock.add(body);
 const hole=new T.Mesh(new T.CylinderGeometry(.58,.58,.06,24),M.dark);hole.position.y=-1.47;lock.add(hole);
 plug.position.x=2.71;lock.add(plug);
 const pf=new T.Mesh(new T.CylinderGeometry(1.02,1.02,.06,40),M.nickel);pf.rotation.z=Math.PI/2;plug.add(pf);
 plug.add(box(.08,1.3,.26,M.dark,.02,0,0));
 const rim2=new T.Mesh(new T.TorusGeometry(1.06,.05,8,40),M.dark);rim2.rotation.y=Math.PI/2;plug.add(rim2);
 // key: blade into lock along -x, head outside (+x)
 const kg=new T.Group();
 const bl=new T.Shape([[0,.4],[-3,.4],[-3.25,.15],[-3.05,-.2],[-2.65,-.42],[-2.35,-.12],[-2,-.42],[-1.6,-.1],[-1.25,-.42],[-.9,-.18],[-.5,-.42],[0,-.42]].map(p=>new T.Vector2(p[0],p[1])));
 const bg=new T.ExtrudeGeometry(bl,{depth:.16,bevelEnabled:false});bg.translate(0,0,-.08);kg.add(new T.Mesh(bg,M.nickel));
 const hs=new T.Shape();const r=.35,x0=.15,x1=2.7,y0=-1.15,y1=1.15;
 hs.moveTo(x0+r,y0);hs.lineTo(x1-r,y0);hs.quadraticCurveTo(x1,y0,x1,y0+r);hs.lineTo(x1,y1-r);hs.quadraticCurveTo(x1,y1,x1-r,y1);hs.lineTo(x0+r,y1);hs.quadraticCurveTo(x0,y1,x0,y1-r);hs.lineTo(x0,y0+r);hs.quadraticCurveTo(x0,y0,x0+r,y0);
 const hh=new T.Path();hh.absarc(2.15,0,.3,0,Math.PI*2,true);hs.holes.push(hh);
 const hg=new T.ExtrudeGeometry(hs,{depth:.18,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2});hg.translate(0,0,-.09);
 kg.add(new T.Mesh(hg,M.nickel));
 const lab=new T.Mesh(new T.PlaneGeometry(1.5,.75),M.keyhead);lab.position.set(1.15,0,.125);kg.add(lab);
 kg.add(box(.25,1.1,.2,M.nickel,.1,0,0));
 const ring=new T.Mesh(new T.TorusGeometry(.95,.07,8,36),M.nickel);ring.position.set(2.75,-.6,0);ring.rotation.set(.3,1.1,0);kg.add(ring);
 keyPivot.add(kg);keyPivot.position.x=2.74;lock.add(keyPivot);
}
shad(lock);rig.add(lock);

// ================= GUIDES (target glows) =================
const glow=(geo)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;rig.add(m);return m};
const gHoles=HOLES.slice(2).map(h=>{const m=glow(new T.RingGeometry(.7,1.05,32));m.position.set(h[0],.04,h[1]);return m});
const gPin=glow(new T.RingGeometry(.75,1.1,40));gPin.position.y=PH+.04;
const gSlots=[[-.12,3.72,4.2],[-.12,-8.15,4.2]].map(s=>{const m=glow(new T.PlaneGeometry(s[2],.6));m.position.set(s[0],PH+.03,s[1]);return m});
const gTop=glow(new T.RingGeometry(.65,.95,40));gTop.position.y=PH+5.44;
const axisGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(0,PH+5.5,0),new T.Vector3(0,PH+18,0)]);
const axis=new T.Line(axisGeo,new T.LineDashedMaterial({color:0xffffff,dashSize:.5,gapSize:.4,transparent:true,opacity:0}));axis.computeLineDistances();rig.add(axis);
const flash=new T.Mesh(new T.RingGeometry(1.6,1.9,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));scene.add(flash);

// ================= TIMELINE =================
const cl=x=>x<0?0:x>1?1:x;
const seg=(p,a,b)=>cl((p-a)/(b-a));
const eo=t=>1-(1-t)**3, eio=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const settle=t=>t>=1?1:1-(1-t)**3*Math.cos(t*Math.PI*1.5); // tiny landing overshoot
const pulse=(a,time)=>a*(.55+.45*Math.sin(time*5));
const COVER_Y=4.62,LOCK_Y=6.42,GUN_Y=1.47;
// camera keyframes: p, azimuth, elevation, distance, target x,y,z
const KF=[[0,.75,.6,68,0,13,1],[.09,.55,.8,46,1,2,1],[.24,.35,.72,42,1,2.5,1],[.32,.1,.62,40,0,5,1],[.42,-.12,.55,35,0,3,.5],[.5,.25,.75,38,0,4,0],[.6,.4,1.05,36,0,3,0],[.68,.55,.5,36,0,7,0],[.79,.95,.33,23,1,6,0],[.88,1.12,.24,17,2,6,0],[1,.38,.52,64,0,5,1.5]];
// fixed framing (sized for the large safe), so the difference between the safes stays visible
const safeScale=()=>1.13;
function camAt(p){let i=0;while(i<KF.length-2&&p>KF[i+1][0])i++;
  const a=KF[Math.max(0,i-1)],b=KF[i],c=KF[i+1],d=KF[Math.min(KF.length-1,i+2)],t=cl((p-b[0])/(c[0]-b[0]));
  const o=[];for(let k=1;k<7;k++){const p0=a[k],p1=b[k],p2=c[k],p3=d[k];o.push(.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t))}return o}
let cur=0,target=0,time=0;
const nextStop=()=>STOPS.find(s=>s>target+.001)??1;
const prevStop=()=>[...STOPS].reverse().find(s=>s<target-.001)??0;
function setTarget(v){target=cl(v);navP.disabled=target<=0;navN.disabled=target>=1;sim.dataset.progress=target.toFixed(4)}
const labels=[
 {t:'פלטת בסיס + פין נעילה',o:plate,a:[-8,2,-6],f:p=>1-seg(p,.10,.17)},
 {t:'ברגי ג׳מבו 10 מ״מ',o:bolts[0],a:[0,3,0],f:p=>1-seg(p,.16,.22)},
 {t:'הנשק',o:gun,a:[-6,3.6,-4],f:p=>1-seg(p,.32,.39)},
 {t:'מכסה עליון',o:cover,a:[5.5,.6,-3],f:p=>1-seg(p,.51,.57)},
 {t:'צילינדר מגנום + מפתח',o:lock,a:[0,2.6,0],f:p=>1-seg(p,.69,.74)}];
const LBH=$('labels');LBH.innerHTML=labels.map(l=>`<div class="lb">${l.t}</div>`).join('');
const lbEls=[...LBH.children];
const v3=new T.Vector3(),tq=new T.Vector3();

function pose(p){
  const bob=k=>Math.sin(time*1.3+k)*.35;
  // ---- step 1: plate, studs, nuts ----
  let t=seg(p,.08,.16),e=eo(t);
  plate.position.set(0,(1-e)*(5+bob(0)),0);plate.rotation.set(0,(1-e)*-.25,0);
  bolts.forEach((b,i)=>{const s=seg(p,.15+i*.012,.21+i*.012),n=seg(p,.205+i*.014,.26+i*.014);
    b.userData.stud.position.y=(1-eo(s))*(9+bob(i+1));
    b.userData.nut.position.y=PT+.43+(1-eo(s))*(9+bob(i+1))+(1-n)*2.6;
    b.userData.nut.rotation.y=(1-n)*Math.PI*8;});
  gHoles.forEach(g=>g.material.opacity=pulse(seg(p,.08,.12)*(1-seg(p,.15,.2)),time));
  // ---- step 2: pistol aligns above the pin, then lowers onto it ----
  t=seg(p,.30,.48);const a1=eo(cl(t/.5)),a2=settle(cl((t-.55)/.45));
  gun.position.set((1-a1)*-3,GUN_Y+(1-a1)*(11+bob(2))+(1-a2)*5.8,(1-a1)*10*(WALL?-1:1));
  gun.rotation.set((1-a1)*.35,(1-a1)*.55,(1-a1)*-.2);
  gPin.material.opacity=pulse(seg(p,.30,.34)*(1-seg(p,.43,.47)),time);
  // ---- step 3: cover ----
  t=seg(p,.50,.66);const c1=eo(cl(t/.5)),c2=settle(cl((t-.55)/.45));
  cover.position.set(0,COVER_Y+(1-c1)*(14+bob(3))+(1-c2)*4.2,0);
  cover.rotation.set((1-c1)*-.3,(1-c1)*.6,0);
  gSlots.forEach(g=>g.material.opacity=.8*pulse(seg(p,.5,.54)*(1-seg(p,.62,.65)),time));
  // ---- step 4: lock, key in, key turn ----
  t=seg(p,.68,.79);const l1=eo(cl(t/.55)),l2=settle(cl((t-.58)/.42));
  lock.position.set(0,LOCK_Y+(1-l1)*(17+bob(4))+(1-l2)*3,0);
  lock.rotation.set(0,(1-l1)*1.2,(1-l1)*.3);
  gTop.material.opacity=pulse(seg(p,.68,.71)*(1-seg(p,.75,.78)),time);
  const ax=Math.max(seg(p,.32,.35)*(1-seg(p,.42,.45)),seg(p,.69,.72)*(1-seg(p,.76,.78)));axis.material.opacity=ax*.6;
  const k=eio(seg(p,.80,.85));keyPivot.position.x=2.74+(1-k)*5;keyPivot.rotation.x=0;
  const turn=eio(seg(p,.86,.89))*Math.PI/2;keyPivot.rotation.x=turn;plug.rotation.x=turn;
  const f=seg(p,.888,.93);lock.localToWorld(v3.set(2.8,0,0));flash.position.copy(v3);flash.lookAt(cam.position);
  flash.scale.setScalar(1+f*3.5);flash.material.opacity=f>0&&f<1?(1-f)*.9:0;
  // ---- camera ----
  // KF was tuned for a 50x38x34 box: wide shots scale with the safe, close-ups on the kit do not
  const c=camAt(p),kk=cam.userData.k,wide=cl((c[2]-17)/(64-17)),sc=1+(safeScale()-1)*wide;
  if(!WALL)c[4]*=1+(SD.H/38-1)*wide*.8;
  // phone: a bit farther back, so the kit in the early steps is not cut off under the picker
  const dist=c[2]*sc*kk*1.3*(phone.matches?1.12:1),sway=Math.sin(time*.25)*.04*(1-seg(p,0,.1));
  const az=(WALL?Math.PI-c[0]:c[0])+sway,el=c[1];
  cam.position.set(c[3]+Math.sin(az)*Math.cos(el)*dist,c[4]+Math.sin(el)*dist,c[5]+Math.cos(az)*Math.cos(el)*dist);
  tq.set(c[3],c[4],c[5]);
  if(WALL){cam.position.applyMatrix4(rig.matrixWorld);tq.applyMatrix4(rig.matrixWorld)}
  cam.lookAt(tq);
  // ---- UI ----
  const si=p<B[1]?0:p<B[2]?1:p<B[3]?2:p<B[4]?3:4;
  setStep(si,seg(p,B[si],B[si+1]));
  $('locked').classList.toggle('show',p>.9);
  
  const W=cv.clientWidth,H=cv.clientHeight;
  labels.forEach((l,i)=>{const op=l.f(p),el=lbEls[i];
    if(op<.02){el.style.opacity=0;return}
    v3.set(...l.a);l.o.localToWorld(v3);v3.project(cam);
    el.style.opacity=op.toFixed(2);
    el.style.transform=`translate(${((v3.x+1)/2*W).toFixed(1)}px,${((1-v3.y)/2*H).toFixed(1)}px) translate(-50%,-50%)`;});
}
// phone: center the model in the free band between the picker (top) and the step card (bottom),
// and tell the CSS how tall the card is so "נעול." sits just above it instead of on the kit
const navEl0=document.querySelector('nav'),pickEl=$('pick'),cardEl=$('card'),phone=matchMedia('(max-width:700px)');
function frame(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  // links to #sim must land below the sticky nav (it wraps to two rows on phones), or inView() refuses
  if(navEl0)sim.style.scrollMarginTop=(navEl0.offsetHeight+4)+'px';
  if(!phone.matches){cam.clearViewOffset();stage.style.removeProperty('--cardH');cam.updateProjectionMatrix();return}
  const top=pickEl&&!pickEl.hidden?pickEl.offsetTop+pickEl.offsetHeight:0,bot=cardEl?cardEl.offsetTop:h;
  const mid=(top+bot)/2,s=Math.max(-h*.25,Math.min(h*.25,h/2-mid));
  cam.setViewOffset(w,h,0,s,w,h);cam.updateProjectionMatrix();
  stage.style.setProperty('--cardH',Math.max(0,h-bot)+'px');}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;
  cam.userData.k=w/h<1?Math.min(2.1,1.1/(w/h)):1;frame();}
const ro=new ResizeObserver(size);ro.observe(cv);size();
const ro2=new ResizeObserver(frame);if(pickEl)ro2.observe(pickEl);if(cardEl)ro2.observe(cardEl);
// ---- input: progress moves only from gestures inside the stage ----
// wheel: ~2500px of deltaY = full assembly; at 0 (up) or 1 (down) the event passes through and the page scrolls
const WHEEL_RUN=2500,TOUCH_RUN=1600,KEY_STEP=.03;
const canMove=d=>d>0?target<1:d<0?target>0:false;
// the stage only takes the gesture when it is (almost) fully on screen; while it is only partly
// visible, wheel/touch scroll the page, so passing by the simulation never traps the user
// a short stage must also clear the sticky nav (navEl0), or its top (card, picker) is cut off under it
// "short" = fits in the visible area below the nav; a taller stage must cover that whole area
const inView=()=>{const r=stage.getBoundingClientRect(),vh=innerHeight||document.documentElement.clientHeight,tol=Math.max(24,r.height*.12),navH=navEl0?navEl0.offsetHeight:0;
  return r.height>=vh-navH-8?(r.top<=navH+tol&&r.bottom>=vh-tol):(r.top>=-tol&&r.bottom<=vh+tol)};
// once we take the gesture with the stage top under the sticky nav, ease the page so the top sits just below it
const tuck=()=>{const r=stage.getBoundingClientRect(),n=navEl0?navEl0.offsetHeight:0;if(r.top<n)window.scrollBy({top:r.top-n,behavior:still?'auto':'smooth'})};
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey)return; // pinch-zoom on trackpads
  let dy=e.deltaY;if(e.deltaMode===1)dy*=16;else if(e.deltaMode===2)dy*=stage.clientHeight;
  if(Math.abs(e.deltaX)>Math.abs(dy)||!canMove(dy)||!inView())return;
  e.preventDefault();tuck();setTarget(target+dy/WHEEL_RUN);
},{passive:false});
let tY=0,tX=0,tMode=0; // tMode: 0 undecided, 1 vertical (ours), 2 not ours (horizontal / pinch / page scroll)
stage.addEventListener('touchstart',e=>{if(e.touches.length!==1){tMode=2;return}tMode=0;tX=e.touches[0].clientX;tY=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchmove',e=>{
  if(tMode===2||e.touches.length!==1){tMode=2;return}
  const t=e.touches[0],dx=t.clientX-tX,d=tY-t.clientY; // finger up = forward
  if(tMode===0){
    // first move decides: sideways, already at the end in this direction, or stage not fully shown -> the page scrolls natively for the whole gesture
    if(Math.abs(dx)>Math.abs(d)||!canMove(d)||!inView()||!e.cancelable){tMode=2;return}
    tMode=1;tuck();
  }
  tX=t.clientX;tY=t.clientY;
  if(!e.cancelable)return;
  e.preventDefault();
  // reached an end inside a gesture we own: the browser will not start a native scroll now, so hand the rest of the swipe to the page ourselves
  if(!canMove(d)){try{window.scrollBy({top:d,left:0,behavior:'instant'})}catch(_){window.scrollBy(0,d)}return}
  setTarget(target+d/TOUCH_RUN);
},{passive:false});
stage.addEventListener('keydown',e=>{
  if(e.target.closest('button'))return;
  const k=e.key;let v=null;
  if(k==='ArrowDown')v=target+KEY_STEP;else if(k==='ArrowUp')v=target-KEY_STEP;
  else if(k==='PageDown')v=nextStop();else if(k==='PageUp')v=prevStop();
  else if(k==='Home')v=0;else if(k==='End')v=1;
  if(v===null||!canMove(v-target))return;
  e.preventDefault();setTarget(v);
});
navP.addEventListener('click',()=>setTarget(prevStop()));
navN.addEventListener('click',()=>setTarget(nextStop()));
navEl.hidden=false;setTarget(0);
let vis=true;
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting},{rootMargin:'100px'});io.observe(sim);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=performance.now();
const shEl=$('sh');let shT=-1,shIdle=0;
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!vis)return;
  if(!still)time+=dt;
  if(Math.abs(target-shT)>.0005){shT=target;shIdle=now}
  shEl.classList.toggle('on',target<.015||(now-shIdle>3500&&target<.86));
  cur+=(target-cur)*(still?1:Math.min(1,dt*5));
  pose(cur);WL.visible=cam.position.x>-SD.W/2;WR.visible=cam.position.x<SD.W/2;WB.visible=cam.position.z>-SD.D/2;renderer.render(scene,cam);
}
const pick=$('pick'),models=$('models');
const press=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};
function renderModels(g){
  models.innerHTML=Object.entries(SAFES).filter(([,s])=>s.g===g).map(([k,s])=>
    `<button type="button" class="mdl${s===SD?' on':''}" data-model="${k}" aria-pressed="${s===SD}" title="רוחב × גובה × עומק, מידות פנים"><b>${s.n}</b><small><span dir="ltr">${s.W}×${s.H}×${s.D}</span> ס״מ (פנים)</small></button>`).join('');
}
if(pick){pick.hidden=false;renderModels(SD.g);
  pick.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.size){const g=b.dataset.size;if(SD.g!==g)buildSafe(Object.values(SAFES).find(s=>s.g===g));renderModels(g)}
  if(b.dataset.model){buildSafe(SAFES[b.dataset.model]);renderModels(SD.g)}
  if(b.dataset.mount)WALL=b.dataset.mount==='wall';
  if(!b.dataset.model)b.parentNode.querySelectorAll('button').forEach(x=>press(x,x===b));
  syncMount();});
  syncMount();}
function syncMount(){const big=SD.g==='l',fl=pick.querySelector('[data-mount="floor"]'),wl=pick.querySelector('[data-mount="wall"]');
  fl.disabled=!big;if(!big)WALL=true;press(wl,WALL);press(fl,!WALL);setMount()}
sim.dataset.ready='1';
requestAnimationFrame(loop);
}
}
