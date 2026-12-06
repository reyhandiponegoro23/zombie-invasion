// Dunia 3D: kota voxel, model lobi, efek visual, animasi super
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
/* ---------- 3D (semua dari BoxGeometry) ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(SAVE.gfx==='low'?1:Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.92;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0a1740');scene.fog=new THREE.Fog('#07112f',48,145);
const camera=new THREE.PerspectiveCamera(64,1,.5,210);camera.position.set(0,14,16);
const hemiL=new THREE.HemisphereLight(0xdce7ff,0x4c527b,.82),ambL=new THREE.AmbientLight(0xbacbff,.34);scene.add(hemiL);scene.add(ambL);const pLight=new THREE.PointLight(0xfff3d0,1.05,22);scene.add(pLight);const hitL=new THREE.PointLight(0xffffff,0,15);scene.add(hitL);
const dl=new THREE.DirectionalLight(0xe6edff,.68);
dl.position.set(6,16,8);dl.castShadow=true;
dl.shadow.mapSize.set(1024,1024);
dl.shadow.camera.left=-24;dl.shadow.camera.right=24;
dl.shadow.camera.top=28;dl.shadow.camera.bottom=-28;
dl.shadow.bias=-.00025;scene.add(dl);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
const BOX=new THREE.BoxGeometry(1,1,1);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const box=(m,p,s,parent)=>{const o=new THREE.Mesh(BOX,m);o.position.set(...p);o.scale.set(...s);parent.add(o);return o};
const pivot=(p,parent)=>{const g=new THREE.Group();g.position.set(...p);parent.add(g);return g};
function blocky(m,hat){
 const body=new THREE.Group(),rig={body};
 rig.legL=pivot([-.2,.7,0],body);box(m.pants,[0,-.35,0],[.36,.7,.36],rig.legL);
 rig.legR=pivot([.2,.7,0],body);box(m.pants,[0,-.35,0],[.36,.7,.36],rig.legR);
 box(m.shirt,[0,1.1,0],[.9,.8,.5],body);
 const cuff=mat('#d7e5ff');
 for(const [S,x] of [['L',.62],['R',-.62]]){
  const a=pivot([x,1.42,0],body),f=pivot([0,-.35,0],a);box(m.skin,[0,-.19,0],[.3,.36,.3],a);box(m.skin,[0,-.16,0],[.28,.34,.28],f);box(cuff,[0,-.36,0],[.31,.1,.31],f);
  const hb=pivot([0,.35,0],f),hr=pivot([0,-.62,.05],hb),hg=pivot([0,.62,-.05],hr);
  rig['arm'+S]=a;rig['fore'+S]=f;rig['hr'+S]=hr;rig['hand'+S]=hg}
 box(m.skin,[0,1.8,0],[.6,.6,.6],body);
 box(m.eyes,[-.15,1.85,.31],[.12,.12,.04],body);box(m.eyes,[.15,1.85,.31],[.12,.12,.04],body);
 // Detail karakter: sepatu, sabuk, pelindung dada dan bahu
 const boot=mat('#20243d'),trim=mat('#d7e5ff'),armor=mat('#385477');
 box(boot,[-.2,-.18,.04],[.4,.22,.5],rig.legL);box(boot,[.2,-.18,.04],[.4,.22,.5],rig.legR);
 box(armor,[0,1.12,.27],[.68,.48,.08],body);
 box(trim,[0,.83,.29],[.78,.12,.1],body);
 box(mat('#e0b84d'),[0,.83,.36],[.18,.14,.06],body);
 box(armor,[-.66,1.39,0],[.42,.3,.38],body);box(armor,[.66,1.39,0],[.42,.3,.38],body);
 box(trim,[0,1.28,.33],[.12,.28,.04],body);
 if(hat)box(hat,[0,2.14,0],[.66,.14,.66],body);
 const g=new THREE.Group();g.add(body);return{g,rig};
}
function bendArms(r,dt){if(!r.foreR)return;const k=Math.min(1,dt*16);for(const S of['L','R']){const a=r['arm'+S].rotation.x,tg=-(.22+.36*Math.min(2.2,Math.max(0,-a)))-(S==='R'?(r.ex||0):0),f=r['fore'+S];f.rotation.x+=(tg-f.rotation.x)*k;r['hr'+S].rotation.x=-f.rotation.x}}
const lerpAng=(a,b,t)=>a+((((b-a+Math.PI)%(Math.PI*2))+Math.PI*2)%(Math.PI*2)-Math.PI)*t;
const WHITE=new THREE.Color('#fff'),ICE=new THREE.Color('#bfe9ff'),FIRE=new THREE.Color('#ff6a1a');
// pemain
const pm={skin:mat('#ffd2a8'),shirt:mat('#3fa7ff'),pants:mat('#2b4cff'),eyes:mat('#222')};
const pl=blocky(pm,mat('#ff4d6d'));scene.add(pl.g);
// pedang (dari box) di tangan kanan
// HOLD: bilah dibalik (PI) supaya ujung tajam menunjuk ke bawah (agak ke depan), bukan menyamping ke depan.
const HOLD=Math.PI;
const makeBlade=(parent,color)=>{
 const blade=new THREE.Group();blade.position.set(0,-.62,.05);blade.rotation.x=HOLD;parent.add(blade);
 const grip=mat('#392b35'),gold=mat('#e8c65a');
 box(grip,[0,0,0],[.13,.42,.14],blade);
 box(gold,[0,.22,0],[.58,.11,.19],blade);
 box(grip,[0,-.23,0],[.18,.12,.18],blade);
 box(new THREE.MeshBasicMaterial({color}),[0,.85,0],[.16,1.22,.08],blade);
 box(new THREE.MeshBasicMaterial({color:'#ffffff'}),[0,1.5,0],[.1,.12,.07],blade);
 const aura=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({
  color:'#a855f7',transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false
 }));
 aura.position.set(0,.85,-.065);aura.scale.set(.27,1.42,.08);aura.visible=false;blade.add(aura);
 const glow=new THREE.PointLight(0xa855f7,0,3.2);glow.position.set(0,.9,0);blade.add(glow);
 blade.userData={aura,glow};return blade;
};
const sw=makeBlade(pl.rig.handR,'#bff3ff');
const swL=makeBlade(pl.rig.handL,'#8dffda');
const pBase=new THREE.Color('#3fa7ff'),pRed=new THREE.Color('#ff3b3b');
// zombie (pool 30)
const zs=G.zombies.map(()=>{
 const m={skin:mat('#7ed957'),shirt:mat('#ff7eb6'),pants:mat('#4a4a8a'),eyes:mat('#ff2d2d')};
 const o=blocky(m);const bar=new THREE.Group();bar.position.y=2.5;o.g.add(bar);
 box(mat('#222'),[0,0,0],[1.1,.14,.1],bar);
 const fill=box(new THREE.MeshBasicMaterial({color:'#ff4d4d'}),[0,0,.06],[1,.1,.06],bar);
 const crown=box(mat('#ffd23f'),[0,2.35,0],[.8,.3,.8],o.g);o.g.visible=false;scene.add(o.g);return{...o,m,bar,fill,crown};
});
// arena
const _cityStart=scene.children.length;
const tiles=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),81);
const tmp=new THREE.Object3D();
for(let i=0;i<81;i++){tmp.position.set(-8+(i%9)*2,-.2,-8+Math.floor(i/9)*2);tmp.scale.set(1.98,.4,1.98);tmp.updateMatrix();tiles.setMatrixAt(i,tmp.matrix)}
scene.add(tiles);
const floorRing=new THREE.Mesh(new THREE.RingGeometry(7.2,7.28,64),new THREE.MeshBasicMaterial({color:0x477bba,transparent:true,opacity:.38,side:THREE.DoubleSide}));
floorRing.rotation.x=-Math.PI/2;floorRing.position.y=.015;scene.add(floorRing);
const wallM=mat('#ffb86b'),crateM=mat('#c98b4b'),W=HALF+.5;
const crates=[];
// KOTA VOXEL LOW-POLY: mengikuti referensi jalan kota biru tua yang lebar
const bM=mat('#121a40'),bM2=mat('#1b2757'),winM=new THREE.MeshBasicMaterial({color:'#ffe27a'});
const blueGlow=new THREE.MeshBasicMaterial({color:'#5269b7'}),pinkGlow=new THREE.MeshBasicMaterial({color:'#6b6fae'});
const roadM=mat('#354274'),sideM=mat('#6578bb'),curbM=mat('#7b8dcc');
const dashM=new THREE.MeshBasicMaterial({color:'#d6b63c'});
const lampM=new THREE.MeshBasicMaterial({color:'#fff2ad'}),poleM=mat('#202e63');
const haloM=new THREE.MeshBasicMaterial({color:'#a8baff',transparent:true,opacity:.10,depthWrite:false});
const poolM=new THREE.MeshBasicMaterial({color:'#a9baff',transparent:true,opacity:.10,depthWrite:false});
const cityBuildings=[];
// Jalan utama diperlebar menjadi 28 unit; area permainan dan batas gerak tidak diubah.
box(roadM,[0,.035,-31],[56,.12,150],scene);
// Pola ubin besar pada permukaan jalan, seperti gambar referensi.
for(let z=44;z>-108;z-=4.2){
  box(mat('#43528d'),[0,.108,z],[55.9,.025,.055],scene);
}
for(let x=-26.4;x<=26.4;x+=4.4){
  box(mat('#303f76'),[x,.108,-31],[.055,.025,150],scene);
}
// Trotoar lebar di kedua sisi, dengan garis ubin yang jelas.
for(const side of [-1,1]){
  box(sideM,[side*32.1,.035,-29],[8.2,.12,154],scene);
  box(curbM,[side*28.05,.13,-29],[.32,.22,154],scene);
  for(let z=44;z>-108;z-=4.2)box(mat('#8295dc'),[side*32.1,.105,z],[8.05,.025,.055],scene);
  for(let x=29.2;x<=35.2;x+=3)box(mat('#6278bd'),[side*x,.105,-29],[.045,.025,150],scene);
}
// Garis tengah kuning putus-putus.
for(let z=9;z>-100;z-=4.5)box(dashM,[0,.115,z],[.22,.035,2.0],scene);
// Perempatan empat arah: jalan silang timur-barat menyatu dengan jalan utama.
box(roadM,[0,.04,0],[150,.13,56],scene);
// Garis marka pendek pada jalan silang.
for(let x=-72;x<73;x+=4.5)box(dashM,[x,.12,0],[2.0,.035,.22],scene);
// Zebra cross di empat sisi perempatan.
const zebraM=new THREE.MeshBasicMaterial({color:'#dce3ff'});
for(let i=0;i<25;i++){
 const q=-25.2+i*2.1;
 box(zebraM,[q,.14,29.2],[1.25,.035,3.2],scene);
 box(zebraM,[q,.14,-29.2],[1.25,.035,3.2],scene);
 box(zebraM,[29.2,.14,q],[3.2,.035,1.25],scene);
 box(zebraM,[-29.2,.14,q],[3.2,.035,1.25],scene);
}
// Trotoar di sepanjang jalan silang, membingkai keempat arah perempatan.
for(const side of [-1,1]){
 box(sideM,[0,.04,side*32.1],[150,.12,8.2],scene);
 box(curbM,[0,.14,side*28.05],[150,.22,.32],scene);
 for(let x=-72;x<73;x+=4.2)box(mat('#8295dc'),[x,.11,side*32.1],[.055,.025,8.05],scene);
}
// Gedung tinggi sederhana, fasad biru tua dan jendela kuning berulang.
let sd=19;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(let side of [-1,1]){
 for(let i=0;i<15;i++){
  const z=15-i*6.8+(rn()-.5)*1.2;
  const w=5.0+rn()*2.8,depth=5.6+rn()*2.0,h=14+rn()*19;
  const x=side*(36.8+rn()*2.2);
  const body=box(i%3===0?bM2:bM,[x,h/2-.1,z],[w,h,depth],scene);cityBuildings.push(body);
  box(mat('#111943'),[x,h+.18,z],[w*.94,.38,depth*.94],scene);
  box(mat('#10183d'),[x,1.55,z+side*depth*.505],[w*.96,3.0,.18],scene);
  // Jendela kotak kuning, menghadap ke jalan.
  for(let row=0;row<Math.floor((h-2)/2.25);row++){
   for(let col=0;col<3;col++){
    if(rn()<.12)continue;
    const wx=x-side*(w/2+.105),wz=z+(col-1)*Math.min(1.55,w*.29);
    box(winM,[wx,2.8+row*2.15,wz],[.075,1.32,1.05],scene);
   }
  }
  // Lis fasad tipis, tanpa neon warna-warni.
  box(mat('#303d78'),[x-side*(w/2+.15),h*.52,z-depth*.34],[.10,h*.92,.14],scene);
 }
}
// Lampu jalan sederhana dan simetris, seperti siluet pada referensi.
for(let z=10;z>-94;z-=11){
 for(const side of [-1,1]){
  const x=side*26.2;
  box(poleM,[x,2.45,z],[.16,4.9,.16],scene);
  box(poleM,[x-side*.35,4.75,z],[.8,.13,.16],scene);
  box(lampM,[x-side*.68,4.62,z],[.58,.22,.42],scene);
  box(haloM,[x-side*.68,4.42,z],[1.2,.18,1.0],scene);
  box(poolM,[x,.115,z],[3.2,.025,4.5],scene);
  if(z>=-14){const glow=new THREE.PointLight(0xffe7a5,.55,10);glow.position.set(x-side*.6,4.3,z);scene.add(glow)}
 }
}
// Langit malam polos dan gelap; tanpa bulan besar, pohon, atau jembatan agar serupa referensi.
scene.background.set('#06102e');
scene.fog.color.set('#06102e');
// Area jalan dibuka tanpa tumpukan batu penghalang.
const puddleM=new THREE.MeshBasicMaterial({color:'#7fb0ff',transparent:true,opacity:.16,depthWrite:false});
for(let j=0;j<18;j++)box(puddleM,[(rn()-.5)*42,.12,18-rn()*62],[1.2+rn()*2.2,.018,.7+rn()*1.4],scene);
const cityObjs=scene.children.slice(_cityStart); // seluruh kota (disembunyikan di dunia laut/pulau)
let lastRoom=-1;
function applyTheme(){
 const th=THEMES[G.room%3];lastRoom=G.room;
 for(let i=0;i<81;i++){const cx=i%9;tiles.setColorAt(i,new THREE.Color(cx===0||cx===8?'#647394':((i%9)+Math.floor(i/9))%2?'#66799f':'#7183aa'))}
 tiles.instanceColor.needsUpdate=true;wallM.color.set(th.wall);applyWorldSky();
 let s=G.room*97+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 crates.forEach((c,i)=>{const side=i%3;
  c.position.set(side===0?-8+rnd()*1.2:side===1?7+rnd()*1.2:-7+rnd()*14,0,side===2?7.8:-6+rnd()*12);
  c.scale.setScalar(.8+rnd()*.5);c.position.y=c.scale.y/2});
}
// efek gelombang
const shocks=G.fx.map(()=>{const m=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false});const o=new THREE.Mesh(BOX,m);o.visible=false;scene.add(o);return o});
// jejak tebasan: busur sabit dari box, makin tebal di tengah
const SN=48;
const slashes=G.slashes.map(()=>{
 const g=new THREE.Group(),parts=[],mk=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,fog:false});
 for(let k=0;k<SN;k++){const gm=mk('#bff3ff'),bm=mk('#bff3ff'),cm=mk('#ffffff'),gl=new THREE.Mesh(BOX,gm),bd=new THREE.Mesh(BOX,bm),co=new THREE.Mesh(BOX,cm);g.add(gl);g.add(bd);g.add(co);parts.push({gl,bd,co,gm,bm,cm})}
 g.visible=false;scene.add(g);return{g,parts};
});
// bayangan dash (afterimage) + garis kecepatan
const ghosts=G.ghosts.map(()=>{const m=new THREE.MeshBasicMaterial({color:'#cfefff',transparent:true,depthWrite:false,fog:false}),o=blocky({skin:m,shirt:m,pants:m,eyes:m});
 o.rig.body.rotation.x=1.05;o.rig.legL.rotation.x=.9;o.rig.legR.rotation.x=-.9;o.rig.armL.rotation.x=1.6;o.rig.armR.rotation.x=1.9;
 box(m,[0,1.0,-1.5],[.14,.08,2.4],o.g);
 o.g.visible=false;scene.add(o.g);return{...o,m}});
// petir (Storm): sambaran dari langit dibuat dari box
const BN=8;
const bolts=G.bolts.map(()=>{const g=new THREE.Group(),core=new THREE.MeshBasicMaterial({color:'#fffbd0',transparent:true,depthWrite:false,fog:false}),glow=new THREE.MeshBasicMaterial({color:'#8fd3ff',transparent:true,opacity:.4,depthWrite:false,fog:false}),parts=[];
 for(let k=0;k<BN;k++){const a=new THREE.Mesh(BOX,core),c=new THREE.Mesh(BOX,glow);g.add(a);g.add(c);parts.push([a,c])}
 g.visible=false;scene.add(g);return{g,core,glow,parts}});
const prjV=G.prj.map(()=>{const g=new THREE.Group(),gm=new THREE.MeshBasicMaterial({color:'#b04dff',transparent:true,depthWrite:false,fog:false,opacity:.45,blending:THREE.AdditiveBlending}),cm=new THREE.MeshBasicMaterial({color:'#ffffff',fog:false}),tm=new THREE.MeshBasicMaterial({color:'#b04dff',transparent:true,depthWrite:false,fog:false,opacity:.35,blending:THREE.AdditiveBlending}),glow=new THREE.Mesh(BOX,gm),core=new THREE.Mesh(BOX,cm),trail=new THREE.Mesh(BOX,tm);g.add(glow,core,trail);g.visible=false;scene.add(g);return{g,glow,core,trail,gm,cm,tm,k:''}});
const PRJ_S={bolt:{c:'#e3b8ff',g:'#b04dff',core:[.5,.5,.5],gl:[1.2,1.2,1.2],tr:[.34,.34,3]},arrow:{c:'#ffffff',g:'#bff3ff',core:[.09,.09,1.3],gl:[.3,.3,1.6],tr:[.14,.14,3.4]},arrowG:{c:'#fff3b0',g:'#ffd23f',core:[.11,.11,1.4],gl:[.36,.36,1.8],tr:[.18,.18,3.6]},bigbolt:{c:'#f3dcff',g:'#c77dff',core:[.9,.9,.9],gl:[2.1,2.1,2.1],tr:[.7,.7,5]}};
const beamsV=G.beams.map(()=>{const g=new THREE.Group(),gm=new THREE.MeshBasicMaterial({color:'#d69bff',transparent:true,depthWrite:false,fog:false,opacity:.5}),cm=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,fog:false}),glow=new THREE.Mesh(BOX,gm),core=new THREE.Mesh(BOX,cm);g.add(glow);g.add(core);g.visible=false;scene.add(g);return{g,glow,core,gm,cm}});
// penanda bidik Ground Slam: oktagon (radius 5.5) + titik arah, dari box
const aimG=new THREE.Group(),aimM=new THREE.MeshBasicMaterial({color:'#ff4d4d',transparent:true,opacity:.75,depthWrite:false,fog:false});
for(let k=0;k<8;k++){const th=k*Math.PI/4,R=5.5*Math.cos(Math.PI/8),b=new THREE.Mesh(BOX,aimM);b.position.set(Math.cos(th)*R,0,Math.sin(th)*R);b.rotation.y=-(th+Math.PI/2);b.scale.set(4.3,.08,.3);aimG.add(b)}
const aimC=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:'#ff4d4d',transparent:true,opacity:.28,depthWrite:false,fog:false}));aimC.scale.set(3,.06,3);aimG.add(aimC);
aimG.visible=false;scene.add(aimG);
const aimDots=Array.from({length:8},()=>{const m=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:'#ffe14d',fog:false}));m.scale.set(.35,.12,.35);m.visible=false;scene.add(m);return m});
// teks melayang (DOM)
const fts=G.texts.map(()=>{const d=document.createElement('div');d.className='ft';document.body.appendChild(d);return d});
const v3=new THREE.Vector3();

scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
tiles.receiveShadow=true;
// ===== Model 3D lobi (semua dari box) =====
const lobby=new THREE.Group();lobby.position.set(LX,0,0);scene.add(lobby);lobby.visible=false;
const Lm=c=>mat(c),Bm=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false});
// --- Taman plaza: lantai batu kobel, rumput, tebing berkabut ---
let ls=7;const lr=()=>(ls=(ls*16807)%2147483647)/2147483647;
const FM=(c)=>new THREE.MeshPhongMaterial({color:c,flatShading:true,specular:0x000000,shininess:0});
const groundMesh=(()=>{
 const CS=1.5,NX=48,NZ=40,cells=[];
 for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x=(i-NX/2+.5)*CS,z=(j-NZ/2+.5)*CS;cells.push([x,z,Math.hypot(x/19.5,z/15.2)+(lr()-.5)*.2<1]);}
 const gm=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),cells.length),tp=new THREE.Object3D(),col=new THREE.Color();
 const SC=['#6c7192','#777c9d','#62678a','#838aa9','#70759a'],GC=['#2f5f40','#376c47','#285338','#3b7449'];
 cells.forEach(([x,z,st],n)=>{
  tp.position.set(x,st?-.07:-.13,z);tp.scale.set(CS*(st?.95:1.02),.2,CS*(st?.95:1.02));tp.rotation.set(0,0,0);tp.updateMatrix();gm.setMatrixAt(n,tp.matrix);
  col.set(st?SC[Math.floor(lr()*SC.length)]:GC[Math.floor(lr()*GC.length)]);gm.setColorAt(n,col)});
 gm.instanceColor.needsUpdate=true;lobby.add(gm);return gm})();
box(Lm('#1c2630'),[0,-.6,0],[90,.82,80],lobby);
// tebing batu pucat di kejauhan (bertingkat seperti di gambar)
for(let i=0;i<18;i++){const a=i/18*Math.PI*2+lr()*.2,r=40+lr()*10,w=10+lr()*8,h=10+lr()*12,c=['#8f9fb4','#9aaabd','#8394aa'][i%3];
 for(let k=0;k<3;k++)box(Lm(c),[Math.cos(a)*(r+k*2.5),(h*(1-k*.28))/2+k*h*.28*.25,Math.sin(a)*(r+k*2.5)],[w*(1-k*.22),h*(1-k*.28),w*(1-k*.22)],lobby)}
// pohon besar low-poly
const CM=[FM('#2d5a4f'),FM('#3a6e5b'),FM('#244b47')],trunkM=Lm('#4a3d4c');
const tree=(x,z,s)=>{const g=pivot([x,0,z],lobby);box(trunkM,[0,5*s,0],[1.6*s,10*s,1.6*s],g);
 box(trunkM,[1.5*s,8.4*s,0],[2.6*s,.75*s,.75*s],g).rotation.z=.55;box(trunkM,[-1.4*s,7.6*s,0],[2.4*s,.7*s,.7*s],g).rotation.z=-.5;
 [[0,11.2,0,4.6],[-3,9.6,1.4,3.7],[2.8,10.2,-1.2,4],[.6,13.4,.4,3.3],[-1.2,10.6,-2.8,3.2]].forEach(([a,b,c,r],k)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,0),CM[k%3]);m.position.set(a*s,b*s,c*s);m.rotation.set(lr()*3,lr()*3,lr()*3);g.add(m)})};
[[-15.5,-10.5,1.1],[19,-12.5,1.2],[-18.5,3,1],[18.5,5,1.05],[-6,-15.5,1.1],[7.5,-16,1.15],[-23,-4,1.25],[23,-5,1.25],[-22,12,1],[22,13,1],[0,-19,1.3]].forEach(a=>tree(...a));
// semak
for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.9+lr()*.7,0),CM[i%3]);const sx=i%2?1:-1;m.position.set(sx*(14+lr()*3),.5,-12+lr()*22);m.rotation.set(lr()*3,lr()*3,0);m.scale.y=.7;lobby.add(m)}
// air mancur bertingkat di tengah
const stoneF=FM('#8d96a8'),waterM=new THREE.MeshBasicMaterial({color:'#4a82c4'}),sheetM=new THREE.MeshBasicMaterial({color:'#bfe3ff',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
const fountain=pivot([0,0,0],lobby);
const cyl=(m,r1,r2,h,y,open)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,20,1,!!open),m);o.position.set(0,y,0);fountain.add(o);return o};
cyl(stoneF,3.9,4.05,.9,.45);cyl(waterM,3.55,3.55,.1,.88);
cyl(stoneF,.85,.95,1.8,1.35);cyl(stoneF,2.6,2.75,.5,2.1);cyl(waterM,2.3,2.3,.1,2.38);
cyl(stoneF,.5,.6,1.4,2.95);cyl(stoneF,1.5,1.65,.45,3.5);cyl(waterM,1.25,1.25,.1,3.75);cyl(stoneF,.22,.3,1.1,4.25);
cyl(sheetM,1.55,2.3,1.2,3.0,true);cyl(sheetM,2.45,3.5,1.35,1.65,true);
const portal=new THREE.Group();portal.position.set(0,0,-9);lobby.add(portal);
const pRing=new THREE.Group();portal.add(pRing);
for(let k=0;k<8;k++){const th=k*Math.PI/4,R=2.6*Math.cos(Math.PI/8),b=box(Bm('#4df0ff',.95),[Math.cos(th)*R,.12,Math.sin(th)*R],[2.2,.16,.35],pRing);b.rotation.y=-(th+Math.PI/2)}
box(Bm('#4df0ff',.25),[0,.06,0],[4.8,.05,4.8],portal);
const pCol=box(Bm('#4df0ff',.14),[0,4.5,0],[3.6,9,3.6],portal);
[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]].forEach(([x,z])=>box(Lm('#2f3560'),[x,1,z],[.5,2,.5],portal));
const shop=new THREE.Group();shop.position.set(-12,0,-3);lobby.add(shop);
box(Lm('#8a5a2b'),[0,.55,0],[5,1.1,1.8],shop);box(Lm('#ff4d6d'),[0,3.4,0],[6,.35,3.4],shop);
[[-2.8,-1.5],[2.8,-1.5],[-2.8,1.5],[2.8,1.5]].forEach(([x,z])=>box(Lm('#5b3a1b'),[x,1.7,z],[.25,3.4,.25],shop));
const stands=['#bff3ff','#ff7a2f','#7ad7ff'].map((c,i)=>{const g=new THREE.Group();g.position.set(-1.6+i*1.6,1.9,0);shop.add(g);box(Bm(c,.95),[0,.5,0],[.18,1,.06],g);box(Lm('#ffd23f'),[0,0,0],[.6,.1,.16],g);return g});
const board=new THREE.Group();board.position.set(12,0,-3);lobby.add(board);
[-2.4,2.4].forEach(x=>box(Lm('#3a3f66'),[x,1.7,0],[.3,3.4,.3],board));
box(Lm('#15204a'),[0,3,0],[5.6,2.6,.3],board);box(Bm('#ffc323',.95),[-1.4,3.7,.2],[1.8,.35,.05],board);box(Bm('#7b2cff',.95),[1.4,3.7,.2],[1.8,.35,.05],board);
for(let i=0;i<4;i++)box(Bm(['#4dff88','#ffd23f','#ff7a2f','#ff4d4d'][i],.95),[-1.95+i*1.3,2.5,.2],[1,.5,.05],board);
// toko ability (kios sihir ungu)
const ability=new THREE.Group();ability.position.set(12,0,6);lobby.add(ability);
box(Lm('#3b2a5a'),[0,.55,0],[5,1.1,1.8],ability);box(Lm('#7b2cff'),[0,3.4,0],[6,.35,3.4],ability);box(Lm('#a77bff'),[0,3.65,0],[3.4,.3,2],ability);
[[-2.8,-1.5],[2.8,-1.5],[-2.8,1.5],[2.8,1.5]].forEach(([x,z])=>box(Lm('#2a1d44'),[x,1.7,z],[.25,3.4,.25],ability));
box(Bm('#7b2cff',.35),[0,.06,0],[7,.04,4.6],ability);
const abOrbs=['#ff7a2f','#7ad7ff','#fff27a'].map((c,i)=>{const g=new THREE.Group();g.position.set(-1.6+i*1.6,1.95,0);ability.add(g);box(Bm(c,.95),[0,0,0],[.5,.5,.5],g);box(Bm(c,.25),[0,0,0],[.9,.9,.9],g);return g});
// --- Lampu taman, pagar kayu, pilar bata, gubuk, peti, sinar cahaya ---
const poleLM=Lm('#2c3042'),glowBulb=new THREE.MeshBasicMaterial({color:'#ffffff'}),glowHalo=Bm('#cfe0ff',.17);
const lamp=(x,z)=>{box(poleLM,[x,1.6,z],[.2,3.2,.2],lobby);box(poleLM,[x,.2,z],[.55,.4,.55],lobby);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),glowBulb);b.position.set(x,3.55,z);lobby.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.95,10,8),glowHalo);h.position.set(x,3.55,z);lobby.add(h)};
[-10,-4,2,8,12].forEach(z=>{lamp(-16.2,z);lamp(16.2,z)});
[-9,-3,3,9].forEach(x=>{lamp(x,-13)});
[[-6.5,5.5],[6.5,5.5],[-6.5,-5.5],[6.5,-5.5],[-9,11.5],[9,11.5]].forEach(([x,z])=>lamp(x,z));
const woodM=Lm('#5a4838');
const fenceX=(z,x1,x2)=>{for(let x=x1;x<=x2+.01;x+=2.2)box(woodM,[x,.75,z],[.28,1.5,.28],lobby);box(woodM,[(x1+x2)/2,1.15,z],[x2-x1,.18,.14],lobby);box(woodM,[(x1+x2)/2,.65,z],[x2-x1,.18,.14],lobby)};
const fenceZ=(x,z1,z2)=>{for(let z=z1;z<=z2+.01;z+=2.2)box(woodM,[x,.75,z],[.28,1.5,.28],lobby);box(woodM,[x,1.15,(z1+z2)/2],[.14,.18,z2-z1],lobby);box(woodM,[x,.65,(z1+z2)/2],[.14,.18,z2-z1],lobby)};
fenceX(-13.8,-17.6,-4.4);fenceX(-13.8,4.4,17.6);fenceZ(-17.8,-13.8,6);fenceZ(17.8,-13.8,6);
// pilar bata di gerbang depan
[-6,6].forEach(x=>{box(Lm('#94594a'),[x,1.9,12.8],[1.3,3.8,1.3],lobby);box(Lm('#9aa3b5'),[x,1.1,12.8],[1.45,.28,1.45],lobby);box(Lm('#9aa3b5'),[x,2.8,12.8],[1.45,.28,1.45],lobby);box(Lm('#8d96a8'),[x,3.95,12.8],[1.7,.3,1.7],lobby)});
// gubuk kecil
const hut=pivot([15,0,-9],lobby);box(Lm('#6a5348'),[0,1.15,0],[3.4,2.3,3.2],hut);
box(Lm('#2f3340'),[-1.05,2.85,0],[2.5,.28,3.8],hut).rotation.z=.6;box(Lm('#2f3340'),[1.05,2.85,0],[2.5,.28,3.8],hut).rotation.z=-.6;box(Lm('#241b17'),[0,.9,1.62],[.9,1.8,.05],hut);
// peti kayu dekat toko
box(Lm('#a67c4b'),[-8.2,.6,.8],[1.2,1.2,1.2],lobby).rotation.y=.3;box(Lm('#b88b55'),[-8.4,1.6,.7],[.9,.9,.9],lobby).rotation.y=.7;
// sinar cahaya menembus pepohonan
[[-8,12,-6],[4,12,-11],[11,12,3]].forEach(([x,y,z])=>{const r=box(Bm('#fff6dc',.07),[x,y,z],[3.2,28,3.2],lobby);r.rotation.z=.38});
lobby.traverse(o=>{if(o.isMesh&&o.material&&(o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial)){o.castShadow=true;o.receiveShadow=true}});
groundMesh.castShadow=false;groundMesh.receiveShadow=true;
scene.add(dl.target);
let skyOn=false;
const WL=new THREE.Color('#9fd0ff');
function setSky(on){if(on===skyOn)return;skyOn=on;
 if(on){scene.background.set('#a9bccd');scene.fog.color.set('#a9bccd');scene.fog.near=36;scene.fog.far=120;renderer.toneMappingExposure=1.08}
 else{scene.background.set('#06102e');scene.fog.color.set('#06102e');scene.fog.near=48;scene.fog.far=145;renderer.toneMappingExposure=.92;dl.position.set(6,16,8);dl.target.position.set(0,0,0)}}
const labs=[[0,5.4,-9,'ARENA'],[-12,4.6,-3,'WEAPON STORE'],[12,4.9,-3,'PAPAN MISI'],[12,4.7,6,'TOKO ABILITY']].map(([x,y,z,t])=>{const d=document.createElement('div');d.className='lab';d.textContent=t;document.body.appendChild(d);return{d,x:LX+x,y,z}});
const lv3=new THREE.Vector3();
function lobbyAnim(t){
 const on=false;lobby.visible=false;setSky(false);
 if(!on){labs.forEach(l=>{l.d.style.display='none'});return}
 dl.position.set(LX+6,16,8);dl.target.position.set(LX,0,0);waterM.color.set('#4a82c4').lerp(WL,.2+.15*Math.sin(t*2.2));sheetM.opacity=.17+.06*Math.sin(t*5);
 pRing.rotation.y=t*.8;pCol.material.opacity=.1+.06*Math.sin(t*3)+lobbyPT*.12;
 stands.forEach((g,i)=>{g.rotation.y=t*1.5+i;g.position.y=1.9+Math.sin(t*2+i)*.08});
 abOrbs.forEach((g,i)=>{g.rotation.y=t*1.3+i;g.rotation.x=t*.9+i;g.position.y=1.95+Math.sin(t*2+i*1.7)*.1});
 camera.updateMatrixWorld();
 labs.forEach(l=>{lv3.set(l.x,l.y,l.z).project(camera);const vis=lv3.z<1&&lv3.z>-1&&!lobbyBusy;l.d.style.display=vis?'block':'none';l.d.style.left=((lv3.x*.5+.5)*innerWidth)+'px';l.d.style.top=((-lv3.y*.5+.5)*innerHeight)+'px'});
}
// ===== Efek visual: partikel api/es, balok es di zombie, dan model 3D unik tiap pedang =====
const bm=c=>new THREE.MeshBasicMaterial({color:c});
const addM=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const NP=3200;
const pMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.5,7,5),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),NP);
pMesh.frustumCulled=false;scene.add(pMesh);
const PD=Array.from({length:NP},()=>({a:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,l:0,m:1,s:.2,g:0,r:1,gr:1,b:1}));
let pI=0,renderLast=0;const _po=new THREE.Object3D(),_pc=new THREE.Color();
_pc.set('#000000');pMesh.setColorAt(0,_pc);
const FIRE_C=['#ff4d00','#ff9a1a','#ffd23f','#fff3a0'],ICE_C=['#ffffff','#bfefff','#7ad7ff','#e8fbff'];
function emitP(x,y,z,vx,vy,vz,life,size,hex,grav){const p=PD[pI];pI=(pI+1)%NP;_pc.set(hex);p.a=true;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.l=life;p.m=life;p.s=size;p.g=grav||0;p.r=_pc.r;p.gr=_pc.g;p.b=_pc.b}
function pUpdate(dt){
 for(let i=0;i<NP;i++){
  const p=PD[i];
  if(p.a){p.l-=dt;if(p.l<=0)p.a=false}
  if(!p.a){_po.position.set(0,-99,0);_po.scale.setScalar(0);_po.updateMatrix();pMesh.setMatrixAt(i,_po.matrix);continue}
  p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const u=p.l/p.m;_po.position.set(p.x,p.y,p.z);_po.scale.setScalar(p.s*(.35+.65*u));_po.updateMatrix();pMesh.setMatrixAt(i,_po.matrix);
  _pc.setRGB(p.r*u,p.gr*u,p.b*u);pMesh.setColorAt(i,_pc);
 }
 pMesh.instanceMatrix.needsUpdate=true;if(pMesh.instanceColor)pMesh.instanceColor.needsUpdate=true;
}
const burst=(x,y,z,n,cols,sp,up,size,life,grav)=>{for(let k=0;k<n;k++){const a=Math.random()*6.283,v=sp*(.4+Math.random()*.6);emitP(x,y,z,Math.cos(a)*v,up*(.3+Math.random()),Math.sin(a)*v,life*(.7+Math.random()*.6),size*(.6+Math.random()*.8),cols[(Math.random()*cols.length)|0],grav)}};

// balok es & kobaran api pada tiap zombie
zs.forEach(o=>{
 const ice=new THREE.Group();ice.visible=false;o.g.add(ice);
 const im=new THREE.MeshBasicMaterial({color:'#9fe8ff',transparent:true,opacity:.42,depthWrite:false,fog:false});
 const ib=new THREE.Mesh(BOX,im);ib.position.set(0,1.15,0);ib.scale.set(1.6,2.55,1.3);ice.add(ib);
 const em=new THREE.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:.85,depthWrite:false,fog:false});
 [[-.75,.5,.5,.7,.5],[.78,.9,-.5,.9,-.5],[0,2.45,.1,.8,.3],[.5,.1,.7,.5,-.4]].forEach(([x,y,z,h,r])=>{const sh=new THREE.Mesh(BOX,em);sh.position.set(x,y+h/2,z);sh.scale.set(.2,h,.2);sh.rotation.z=r;ice.add(sh)});
 o.ice=ice;o.iceM=im;o.iceT=0;
 const fire=new THREE.Mesh(BOX,addM('#ff7a1a',.22));fire.position.set(0,1.1,0);fire.scale.set(1.35,2.3,1.15);fire.visible=false;o.g.add(fire);
 o.fire=fire;o.wasF=false;
});
function zombieFx(o,z,i,d,t,dt){
 const fr=z.freeze>0&&!z.dead,bn=z.burn>0&&!z.dead,sc=d.scale,R=Math.random;
 // --- es ---
 o.ice.visible=fr;
 if(fr){o.iceT+=dt;const pop=Math.min(1,o.iceT/.16);o.ice.scale.setScalar(.65+.35*pop);o.iceM.opacity=.38+.1*Math.sin(t*6+i);
  if(!o.wasF)burst(z.x,1.0*sc,z.z,10,ICE_C,2.4,1.5,.16*sc,.55,4);
  if(R()<.35)emitP(z.x+(R()-.5)*1.2*sc,R()*2.2*sc,z.z+(R()-.5)*1.2*sc,(R()-.5)*.3,.3+R()*.4,(R()-.5)*.3,.9,(.06+R()*.08)*sc,ICE_C[(R()*4)|0],-.2)}
 else o.iceT=0;
 if(o.wasF&&!fr)burst(z.x,1.1*sc,z.z,26,ICE_C,5.5,4.5,.2*sc,.8,10);   // pecah!
 o.wasF=fr;
 // --- api ---
 o.fire.visible=false;
 if(bn){const big=z.burn>1e8;
  const n=(big?3:2)+(R()<.5?1:0);for(let k=0;k<n;k++)emitP(z.x+(R()-.5)*1.1*sc,(.1+R()*1.9)*sc,z.z+(R()-.5)*1.1*sc,(R()-.5)*.8,1.6+R()*2.2,(R()-.5)*.8,.5+R()*.5,(big?.3:.24)*sc*(.6+R()*.9),FIRE_C[(R()*4)|0],0)}
}

// ===== Animasi super khusus: Hentakan Beku (Frost) & Putaran Neraka (Flame) =====
const SFX_R=HALF*1.5,SFX_SPD=38;
const iceFloor=new THREE.Mesh(new THREE.CircleGeometry(1,56),new THREE.MeshBasicMaterial({color:'#a8e6ff',transparent:true,opacity:.4,depthWrite:false,fog:false}));
iceFloor.rotation.x=-Math.PI/2;iceFloor.position.y=.07;iceFloor.visible=false;scene.add(iceFloor);
const sfxRing=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),addM('#ffffff',.9));sfxRing.rotation.x=-Math.PI/2;sfxRing.position.y=.3;sfxRing.visible=false;scene.add(sfxRing);
const sfxRing2=new THREE.Mesh(new THREE.RingGeometry(.72,1,64),addM('#ff7a1a',.6));sfxRing2.rotation.x=-Math.PI/2;sfxRing2.position.y=.28;sfxRing2.visible=false;scene.add(sfxRing2);
const sfxGlow=new THREE.Mesh(new THREE.CircleGeometry(1,56),addM('#ff5a10',.3));sfxGlow.rotation.x=-Math.PI/2;sfxGlow.position.y=.1;sfxGlow.visible=false;scene.add(sfxGlow);
const SPK=Array.from({length:48},(_,i)=>{const g=new THREE.ConeGeometry(.55,1,5);g.translate(0,.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:i%2?'#e8fbff':'#8fdcff',transparent:true,opacity:.85,depthWrite:false,fog:false}));m.visible=false;scene.add(m);return{m,x:0,z:0,h:1,w:1,at:0,on:false,rot:0}});
const sfxCol=['#ff4d00','#ff9a1a','#ffd23f','#ff6a00'];
function startFrostSuper(P,m){G.sfx={own:P,k:'frost',t:0,r:0,m,done:new Set(),stomped:false,x:P.x,z:P.z,life:6.4};SPK.forEach(s=>{s.on=false;s.m.visible=false})}
function startFlameSuper(P,m){G.sfx={own:P,k:'flame',t:0,r:0,m,done:new Set(),stomped:false,x:P.x,z:P.z,life:2.8,ang:P.ry,sl:0,n:0};}
function startArcaneSuper(P,m){G.sfx={own:P,k:'staff',t:0,r:0,m,done:new Set(),stomped:false,x:P.x,z:P.z,life:2.5,n:0}}
function startSuper2(P,m,k,life){G.sfx={ang:P.ry,rg:-1,own:P,k,t:0,r:0,m,done:new Set(),stomped:false,x:P.x,z:P.z,life,n:0}}
function startRainSuper(P,m){G.sfx={own:P,k:'bow',t:0,r:0,m,done:new Set(),stomped:false,x:P.x,z:P.z,life:2.6,n:0}}
function superFxTick(dt){
 const S=G.sfx;if(!S)return;const P=S.own||G.P,R=Math.random;S.t+=dt;const pa=NET.atk;if(P.remote)NET.atk=P;try{superFxTick2(S,P,R,dt)}finally{NET.atk=pa}}
function superFxTick2(S,P,R,dt){
 if(S.k==='frost'){
  const T0=.55;
  if(S.t<T0){ // mengangkat kaki: serpihan es berkumpul
   for(let k=0;k<4;k++){const a=R()*6.283,d=2+R()*2.5;emitP(P.x+Math.cos(a)*d,.2+R()*.6,P.z+Math.sin(a)*d,-Math.cos(a)*3,1.5+R()*1.5,-Math.sin(a)*3,.5,.18+R()*.12,ICE_C[(R()*4)|0],0)}
   return}
  if(!S.stomped){
   S.stomped=true;S.x=P.x;S.z=P.z;G.shake=Math.max(G.shake,2.2);AU.play('frost');screenFlash();
   pushFx(S.x,S.z,6,'#ffffff');pushSlash(S.x,S.z,P.ry,3,3.4);burst(S.x,.3,S.z,60,ICE_C,9,5,.35,.9,9);
   const zs2=alive();SPK.forEach((s,i)=>{let x,z;
    if(i<zs2.length*2&&zs2.length){const zz=zs2[i%zs2.length],a=R()*6.283;x=zz.x+Math.cos(a)*1.4;z=zz.z+Math.sin(a)*1.4}
    else{const a=R()*6.283,d=Math.sqrt(R())*(HALF-2);x=S.x+Math.cos(a)*d;z=S.z+Math.sin(a)*d}
    x=Math.max(-HALF+1,Math.min(HALF-1,x));z=Math.max(-HALF+1,Math.min(HALF-1,z));
    Object.assign(s,{x,z,h:1.8+R()*3,w:.9+R()*.8,at:Math.hypot(x-S.x,z-S.z)/SFX_SPD,on:false,rot:R()*6.28})});
   S.sp=0}
  const tt=S.t-T0;S.r=Math.min(SFX_R,tt*SFX_SPD);
  for(const z of alive()){if(S.done.has(z))continue;const d=Math.hypot(z.x-S.x,z.z-S.z);if(d<=S.r){S.done.add(z);
   hitZombie(z,55*S.m,2,S.x,S.z,0,2);if(!z.dead){z.freeze=z.type==='boss'?2.2:4.5;z.wind=0;z.stun=0}}}
  SPK.forEach(s=>{if(!s.on&&tt>=s.at){s.on=true;s.t0=S.t;burst(s.x,.2,s.z,6,ICE_C,3,3,.22,.5,8)}});
  if(S.r<SFX_R)for(let k=0;k<22;k++){const a=R()*6.283;emitP(S.x+Math.cos(a)*S.r,.2+R()*.5,S.z+Math.sin(a)*S.r,Math.cos(a)*2,2+R()*3,Math.sin(a)*2,.6+R()*.4,.3+R()*.25,ICE_C[(R()*4)|0],2)}
  else if(R()<.5){const a=R()*6.283,d=R()*HALF;emitP(S.x+Math.cos(a)*d,.3,S.z+Math.sin(a)*d,0,.6+R(),0,1.2,.14,ICE_C[(R()*4)|0],-.3)} // kabut dingin
 }else{
  S.ang+=26*dt;S.sl-=dt;
  if(S.t<1.0){ // berputar: tebasan ke segala arah
   if(S.sl<=0){S.sl=.055;S.n++;pushSlash(P.x,P.z,S.ang+(S.n%2?Math.PI:0),1+(S.n%3),3.6)}
   for(let k=0;k<6;k++){const a=S.ang+R()*1.2,d=1.5+R()*3.5;emitP(P.x+Math.sin(a)*d,.4+R()*1.6,P.z+Math.cos(a)*d,Math.cos(a)*5,1+R()*2,-Math.sin(a)*5,.5+R()*.3,.4+R()*.3,sfxCol[(R()*4)|0],0)}
  }
  if(S.t>=.2){
   if(!S.stomped){S.stomped=true;S.x=P.x;S.z=P.z;G.shake=Math.max(G.shake,1.8);AU.play('flameSuper');pushFx(S.x,S.z,8,'#ff7a2f');pushFx(S.x,S.z,4,'#ffd23f');burst(S.x,.4,S.z,70,FIRE_C,9,6,.55,.8,-2)}
   const tt=S.t-.2;S.r=Math.min(SFX_R,tt*SFX_SPD);
   for(const z of alive()){if(S.done.has(z))continue;const d=Math.hypot(z.x-S.x,z.z-S.z);if(d<=S.r){S.done.add(z);
    hitZombie(z,125*S.m,9,S.x,S.z,.7,2);if(!z.dead){z.burn=1e9;z.burnT=.2;z.burnM=S.m;burst(z.x,1.2,z.z,26,FIRE_C,5,5,.5,.8,-3)}}}
   if(S.r<SFX_R)for(let k=0;k<34;k++){const a=R()*6.283,rr=S.r-R()*3;emitP(S.x+Math.cos(a)*rr,.3+R()*.9,S.z+Math.sin(a)*rr,Math.cos(a)*1.5,2.5+R()*4,Math.sin(a)*1.5,.6+R()*.5,.55+R()*.5,sfxCol[(R()*4)|0],0)}
  }
 }
 if(S.k==='staff'){
  const T0=.55,N=5,gap=.3;
  if(S.t<T0){for(let k=0;k<5;k++){const a=R()*6.283,d=1.5+R()*2.5;emitP(P.x+Math.cos(a)*d,.3+R()*2.8,P.z+Math.sin(a)*d,-Math.cos(a)*3,1+R()*2,-Math.sin(a)*3,.5,.16+R()*.12,R()<.5?'#c77dff':'#ffffff',0)}}
  else if(Math.floor((S.t-T0)/gap)>=S.n&&S.n<N){S.n++;const t=nearestZ(P,24);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);const fx=Math.sin(P.ry),fz=Math.cos(P.ry),L=24;P.swing=.3;P.combo=1;
   for(let i=0;i<9;i++)pushPrj(P.x+fx*.8,1.7,P.z+fz*.8,P.ry+(i-4)*.13,L,'bigbolt',46,i*.02);
   pushFx(P.x,P.z,4+S.n,'#b04dff');G.shake=Math.max(G.shake,.9);burst(P.x+fx*1.2,1.7,P.z+fz*1.2,14,['#c77dff','#ffffff','#e6c8ff'],6,3,.22,.5,0);
   for(const z of alive()){const dx=z.x-P.x,dz=z.z-P.z,f=dx*fx+dz*fz,sd=Math.abs(dx*fz-dz*fx);if(f>-1&&f<L&&sd<3.6+Math.max(0,f)*.2+ZDEF[z.type].scale*.4)hitZombie(z,32*S.m,6,P.x,P.z,.5,2)}}
 }else if(S.k==='bow'){
  const T0=.6,N=6,gap=.3;
  if(S.t<T0){for(let k=0;k<5;k++){const a=R()*6.283,d=1.5+R()*2.5;emitP(P.x+Math.cos(a)*d,.3+R()*.8,P.z+Math.sin(a)*d,0,5+R()*5,0,.6,.14+R()*.1,R()<.5?'#ffd23f':'#ffffff',0)}}
  else if(Math.floor((S.t-T0)/gap)>=S.n&&S.n<N){S.n++;G.shake=Math.max(G.shake,.7);P.swing=.3;P.combo=1;let c2=0;
   for(const z of alive()){hitZombie(z,17*S.m,4,z.x,z.z,.4,2);if(c2<8){c2++;pushPrj(z.x+(R()-.5)*1.4,16,z.z+(R()-.5)*1.4,0,0,'arrowG',0,R()*.15,-32)}if(c2<=4)burst(z.x,.3,z.z,6,['#ffd23f','#ffffff'],3,2,.15,.4,3)}
   for(let k=0;k<6;k++)pushPrj(P.x+(R()-.5)*24,16,P.z+(R()-.5)*24,0,0,'arrowG',0,R()*.25,-32)}
 }
 if(S.k==='storm'){const T0=.55,N=7,gap=.25;
  for(let k=0;k<7;k++)emitP(P.x+(R()-.5)*44,13+R()*3,P.z+(R()-.5)*44,0,0,0,.5,3+R()*2.5,R()<.5?'#1a2340':'#3a4a7a',0);
  if(S.t<T0){for(let k=0;k<5;k++){const a=R()*6.283,d=1.5+R()*2.5;emitP(P.x+Math.cos(a)*d,.3+R()*2.8,P.z+Math.sin(a)*d,-Math.cos(a)*3,1+R()*2,-Math.sin(a)*3,.5,.16+R()*.12,R()<.5?'#7ad7ff':'#ffffff',0)}}
  else if(Math.floor((S.t-T0)/gap)>=S.n&&S.n<N){S.n++;G.shake=Math.max(G.shake,.7);P.swing=.3;P.combo=1;for(let k=0;k<3;k++)pushBolt(P.x+(R()-.5)*30,P.z+(R()-.5)*30);pushFx(P.x,P.z,6+S.n*3,'#bfe9ff');const zs=alive().sort(()=>R()-.5).slice(0,9);zs.forEach(z=>{pushBolt(z.x,z.z);burst(z.x,.5,z.z,8,['#7ad7ff','#ffffff'],4,3,.2,.4,2);for(const q of alive())if(Math.hypot(q.x-z.x,q.z-z.z)<3+ZDEF[q.type].scale*.3)hitZombie(q,(q===z?75:34)*S.m,4,z.x,z.z,.5,2)});pushFx(P.x,P.z,4+S.n,'#7ad7ff');screenFlash()}
 }else if(S.k==='toxic'){const T0=.55;
  if(S.t<T0){for(let k=0;k<6;k++){const a=R()*6.283,d=2+R()*4;emitP(P.x+Math.cos(a)*d,.2+R()*1.5,P.z+Math.sin(a)*d,-Math.cos(a)*2,1+R()*2,-Math.sin(a)*2,.6,.2+R()*.2,R()<.5?'#7dff5a':'#3fbf2a',0)}}
  if(S.t>=T0){if(Math.floor(S.t*3)!==S.rg){S.rg=Math.floor(S.t*3);pushFx(P.x,P.z,5+(S.t-T0)*9,'#7dff5a')}for(let k=0;k<6;k++){const a=R()*6.283,d=R()*16;emitP(P.x+Math.cos(a)*d,.2,P.z+Math.sin(a)*d,0,3+R()*3,0,.9,.5+R()*.5,R()<.5?'#3fbf2a':'#7dff5a',-.5)}}
  if(S.t>=T0&&S.n<1){S.n=1;G.shake=Math.max(G.shake,.8);addPois(P.x,P.z,16,8,15*S.m,!!NET.vis);pushFx(P.x,P.z,16,'#7dff5a');burst(P.x,1,P.z,50,['#7dff5a','#3fbf2a','#d8ff9a'],10,5,.35,.9,1);for(const z of alive()){z.slow=2;hitZombie(z,48*S.m,3,P.x,P.z,.4,2)}}
 }else if(S.k==='fire'){const T0=.6,N=6,gap=.3;
  if(S.t<T0){for(let k=0;k<5;k++){const a=R()*6.283,d=1.5+R()*2.5;emitP(P.x+Math.cos(a)*d,.3+R()*.8,P.z+Math.sin(a)*d,0,5+R()*5,0,.6,.14+R()*.1,R()<.5?'#ff7a2f':'#ffd23f',0)}}
  if(S.t>=T0*.5&&S.t<T0+.25){for(let k=0;k<8;k++){const y=2+R()*30;emitP(P.x+(R()-.5)*.6,y,P.z+(R()-.5)*.6,0,6,0,.5,.5+R()*.4,R()<.5?'#ffd23f':'#ff7a2f',0)}}
  else if(Math.floor((S.t-T0)/gap)>=S.n&&S.n<N){S.n++;G.shake=Math.max(G.shake,.8);P.swing=.3;P.combo=1;const zs=alive().sort(()=>R()-.5).slice(0,6);zs.forEach(z=>{pushPrj(z.x,18,z.z,0,0,'arrowG',0,R()*.1,-34);pushFx(z.x,z.z,4,'#ff7a2f');burst(z.x,.6,z.z,18,['#ff7a2f','#ffd23f','#ff4d1a'],5,4,.3,.6,-2);for(const q of alive())if(Math.hypot(q.x-z.x,q.z-z.z)<4+ZDEF[q.type].scale*.3){hitZombie(q,(q===z?60:30)*S.m,4,z.x,z.z,.4,2);if(!q.dead){q.burn=Math.max(q.burn,3);q.burnT=Math.min(q.burnT>0?q.burnT:.25,.25);q.burnM=S.m}}})}
 }else if(S.k==='hunt'){const T0=.9;
  const lk=Math.min(1,S.t/T0),rr=2.4-1.3*lk;
  for(const z of alive()){for(let k=0;k<5;k++){const a=S.t*6+k*1.2566;emitP(z.x+Math.cos(a)*rr,2.6,z.z+Math.sin(a)*rr,0,0,0,.12,.3,S.t<T0?'#ff6bd5':'#ffffff',0)}}
  if(S.t<T0){for(let k=0;k<3;k++){const a=R()*6.283,d=1.5+R()*2;emitP(P.x+Math.cos(a)*d,.3+R()*.8,P.z+Math.sin(a)*d,0,5+R()*4,0,.6,.14+R()*.1,'#ff6bd5',0)}}
  else if(S.n<1){S.n=1;S.q=[];G.shake=Math.max(G.shake,1);P.swing=.3;P.combo=1;screenFlash();pushFx(P.x,P.z,5,'#ff6bd5');
   const tz=nearestZ(P,90);if(tz)S.ang=Math.atan2(tz.x-P.x,tz.z-P.z);
   S.hit=new Set();S.A={x:P.x,z:P.z};S.hd={x:P.x,z:P.z};S.tg=null;S.legN=0;S.cnt=alive().length;S.life=S.t+9}
  if(S.n===1&&!S.fin){
   if(!S.tg){let bz=null,bd=1e9;for(const z of alive())if(!S.hit.has(z)){const d=Math.hypot(z.x-S.A.x,z.z-S.A.z);if(d<bd){bd=d;bz=z}}
    if(!bz){S.fin=1;S.life=S.t+.5}else{S.tg=bz;S.d=Math.max(.5,bd);S.lt=Math.min(.22,Math.max(.1,S.d/60))*(S.cnt>14?.6:1);S.u=0;S.sg=(S.legN++%2)?1:-1}}
   else{S.u+=dt/S.lt;const u=Math.min(1,S.u),z=S.tg,ex=z.x-S.A.x,ez=z.z-S.A.z,L=Math.hypot(ex,ez)||1,bend=Math.sin(Math.PI*u)*S.sg*Math.min(5,S.d*.35),hx=S.A.x+ex*u-ez/L*bend,hz=S.A.z+ez*u+ex/L*bend,hy=1.6+Math.sin(Math.PI*u)*1.4,ha=Math.atan2(hx-S.hd.x,hz-S.hd.z);
    pushPrj(hx,hy,hz,ha,.9,'arrowG',15);for(let k=0;k<4;k++)emitP(hx+(R()-.5)*.3,hy+(R()-.5)*.3,hz+(R()-.5)*.3,0,0,0,.55,.32,k%2?'#ff6bd5':'#ffffff',0);S.hd.x=hx;S.hd.z=hz;
    if(S.u>=1){S.hit.add(z);S.A={x:z.x,z:z.z};S.tg=null;if(z.active&&!z.dead){burst(z.x,1.2,z.z,14,['#ff6bd5','#ffffff','#ffd2f2'],5,4,.25,.5,2);pushFx(z.x,z.z,2.2,'#ff6bd5');G.shake=Math.max(G.shake,.3);hitZombie(z,z.maxHp*(z.type==='boss'?.25:.5),6,P.x,P.z,.6,2)}}}}
 }
 if(S.t>S.life)G.sfx=null;
}
function superFxRender(t){
 const S=G.sfx,fr=S&&S.k==='frost'&&S.stomped,fl=S&&S.k==='flame'&&S.stomped;
 iceFloor.visible=!!fr;sfxRing.visible=!!S&&S.stomped&&S.r<SFX_R;sfxRing2.visible=!!fl&&S.r<SFX_R;sfxGlow.visible=!!fl;
 if(!S){SPK.forEach(s=>{if(s.m.visible)s.m.visible=false});return}
 if(fr){const fade=Math.min(1,(S.life-S.t)/1.5);iceFloor.position.set(S.x,.07,S.z);iceFloor.scale.set(Math.max(.01,S.r),Math.max(.01,S.r),1);iceFloor.material.opacity=.42*fade;
  sfxRing.material.color.set('#e8fbff');sfxRing.position.set(S.x,.3,S.z);sfxRing.scale.set(Math.max(.01,S.r),Math.max(.01,S.r),1);
  SPK.forEach(s=>{if(!s.on){s.m.visible=false;return}const age=S.t-s.t0,g=Math.min(1,age/.22),f=Math.min(1,Math.max(0,(S.life-S.t)/1.3)),e=g*(2-g)*f;
   s.m.visible=e>.01;s.m.position.set(s.x,0,s.z);s.m.rotation.y=s.rot;s.m.scale.set(s.w*e,s.h*e,s.w*e)})}
 else if(fl){const fade=Math.min(1,(S.life-S.t)/1.2);
  sfxRing.material.color.set('#ffd23f');sfxRing.position.set(S.x,.3,S.z);sfxRing.scale.set(Math.max(.01,S.r),Math.max(.01,S.r),1);
  sfxRing2.position.set(S.x,.28,S.z);sfxRing2.scale.set(Math.max(.01,S.r+2.5),Math.max(.01,S.r+2.5),1);
  sfxGlow.position.set(S.x,.1,S.z);sfxGlow.scale.set(Math.max(.01,S.r),Math.max(.01,S.r),1);sfxGlow.material.opacity=.3*fade*(.8+.2*Math.sin(t*25))}
}
// pose karakter selama super: Frost = angkat kaki lalu menghentak; Flame = berputar dengan tangan terentang
function superFxPose(t){
 const S=G.sfx;if(!S||(S.own&&S.own!==G.P))return;const r=pl.rig;
 if(S.k==='frost'&&S.t<1.0){
  if(S.t<.55){const e=S.t/.55,q=e*e;r.legR.rotation.x=-1.5*q;r.legL.rotation.x=.12*q;r.armL.rotation.x=r.armR.rotation.x=-.7-1.9*q;r.body.position.y=.12*q;r.body.rotation.x=-.18*q}
  else{const e=Math.max(0,1-(S.t-.55)/.22);r.legR.rotation.x=-1.5*e+.25*(1-e);r.legL.rotation.x=0;r.armL.rotation.x=r.armR.rotation.x=-.7+(-1.9*e+.9*(1-e));r.body.position.y=-.2*(1-e)*(S.t<.8?1:0);r.body.rotation.x=.45*(1-e)*(S.t<.8?1:0)}
 }else if(S.k==='storm'){
  const q=Math.min(1,S.t/.55),e=q*q*(3-2*q),ph=S.t<.55?0:1-((S.t-.55)%.25)/.25;r.armR.rotation.x=S.t<.55?-2.7*e:-2.7+2.3*ph;r.armL.rotation.x=S.t<.55?-2.5*e:-2.5+2.0*ph;r.body.rotation.x=S.t<.55?-.2*e:.28*ph;wStaff.rotation.x=-r.armR.rotation.x+.1
 }else if(S.k==='toxic'){
  const q=Math.min(1,S.t/.55);r.armR.rotation.x=-1.15;r.armL.rotation.x=-.7;r.body.rotation.y=Math.sin(S.t*7)*.7*q;r.body.position.y=-.12*Math.abs(Math.sin(S.t*7))*q;r.body.rotation.x=.12;wStaff.rotation.x=-r.armR.rotation.x+.1+.3*Math.sin(S.t*7)
 }else if(S.k==='fire'){
  const q=Math.min(1,S.t/.6),e=q*q*(3-2*q),k=S.t<.6?0:1-((S.t-.6)%.3)/.3;r.armL.rotation.x=-2.9*e;r.armR.rotation.x=-2.4*e;r.body.rotation.x=-.32*e+.18*k;wBow.rotation.x=-r.armL.rotation.x
 }else if(S.k==='hunt'){
  pl.g.rotation.y=S.ang===undefined?pl.g.rotation.y:S.ang;const k=S.t<.9?0:Math.max(0,1-(S.t-.9)/.25);r.armL.rotation.x=-1.5;r.armR.rotation.x=-1.5+.7*Math.min(1,S.t/.9)*(1-k)+Math.sin(S.t*22)*.04*(S.t<.9?1:0);r.body.rotation.x=.14;r.body.rotation.y=Math.sin(S.t*5)*.12;wBow.rotation.x=-r.armL.rotation.x
 }else if(FAM(S.k)==='staff'){
  const q=Math.min(1,S.t/.55),e=q*q*(3-2*q),k=S.t<.55?0:1-((S.t-.55)%.3)/.3;r.armR.rotation.x=S.t<.55?-2.4*e:-1.35-.3*k;r.armL.rotation.x=S.t<.55?-2.4*e:-.5;r.body.rotation.x=S.t<.55?-.14*e:.08*k;wStaff.rotation.x=-r.armR.rotation.x+.1+(S.t<.55?0:.4*k)
 }else if(FAM(S.k)==='bow'){
  const q=Math.min(1,S.t/.6),e=q*q*(3-2*q);r.armL.rotation.x=-1.5-1.1*e;r.armR.rotation.x=-1.5-.7*e;r.body.rotation.x=-.1*e;wBow.rotation.x=-r.armL.rotation.x
 }else if(S.k==='flame'&&S.t<1.0){
  pl.g.rotation.y=S.ang;r.armR.rotation.x=r.armL.rotation.x=-1.55;r.body.rotation.x=.18;r.legL.rotation.x=Math.sin(t*30)*.7;r.legR.rotation.x=-Math.sin(t*30)*.7;r.body.rotation.y=0
 }
}
