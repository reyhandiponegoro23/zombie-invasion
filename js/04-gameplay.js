// Inti gameplay: drop hadiah, zombie, wave, pemain, kamera
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
// ===== Drop hadiah fisik: Lv 5 = Flame Sword, Lv 7 = Frost Blade (mode Level, muncul setelah wave terakhir) =====
const dropG=new THREE.Group();dropG.visible=false;scene.add(dropG);
const dropBeam=box(addM('#ffffff',.2),[0,9,0],[1.6,18,1.6],dropG);
const dropRing=box(addM('#ffffff',.45),[0,.08,0],[3,.06,3],dropG);
const dropItem=new THREE.Group();dropG.add(dropItem);
function mkDropSword(c){
 const g=new THREE.Group();
 box(bm(c.hilt),[0,-.5,0],[.16,.55,.16],g);box(bm(c.guard),[0,-.18,0],[.75,.14,.24],g);
 box(bm(c.blade),[0,.8,0],[.28,1.7,.1],g);box(bm(c.core),[0,.8,.06],[.1,1.5,.04],g);
 rot(box(bm(c.blade),[0,1.72,0],[.28,.28,.1],g),Math.PI/4);
 g.scale.setScalar(1.3);dropItem.add(g);return g;
}
const DROP_NODE={
 flame:mkDropSword({hilt:'#4a1410',guard:'#8a1c0c',blade:'#ff4d1a',core:'#fff3a0'}),
 frost:mkDropSword({hilt:'#27406a',guard:'#9ad8ff',blade:'#bfefff',core:'#ffffff'}),
 coin:(()=>{const g=new THREE.Group(),cg=new THREE.CylinderGeometry(.5,.5,.1,18);
  [[0,0,6],[.95,.35,4],[-.85,.5,5]].forEach(([x,z,n])=>{for(let i=0;i<n;i++){const m=new THREE.Mesh(cg,bm(i%2?'#ffd23f':'#ffb81c'));m.position.set(x,i*.12-.3,z);g.add(m)}});
  dropItem.add(g);return g})()
};
const DROP_COL={flame:['#ff7a2f',FIRE_C],frost:['#7ad7ff',ICE_C],coin:['#ffd23f',['#ffd23f','#ffb81c','#fff3a0','#ffe27a']]};
function resetDrop(){G.drop=null;G.winIn=null;G.reward=null}
function spawnDrop(P,wid){
 const coin=SAVE.owned.includes(wid),kind=coin?'coin':wid;
 let x=0,z=0;
 for(let i=0;i<24;i++){const a=Math.random()*6.283,r=4+Math.random()*11;x=Math.cos(a)*r;z=Math.sin(a)*r;if(Math.hypot(x-P.x,z-P.z)>=8)break}
 G.drop={x,z,wid,coin,kind,t:0};
 for(const k in DROP_NODE)DROP_NODE[k].visible=k===kind;
 dropBeam.material.color.set(DROP_COL[kind][0]);dropRing.material.color.set(DROP_COL[kind][0]);
 toast('Wave '+(G.room+1)+' selesai! Ambil '+(coin?'koin':WEAPONS[wid].name)+' yang bersinar!');
 AU.play('clear');
}
function dropTick(dt,P){
 const D=G.drop;D.t+=dt;
 if(D.t>.5&&Math.hypot(P.x-D.x,P.z-D.z)<2.4)takeDrop();
}
function takeDrop(){
 const D=G.drop,nm=WEAPONS[D.wid].name,col=DROP_COL[D.kind];
 G.drop=null;
 if(D.coin){SAVE.coins+=REWARD_COIN;G.reward={coin:REWARD_COIN,name:nm};pushText(D.x,2.8,D.z,'+'+REWARD_COIN+' 🪙','#ffd23f');toast(nm+' sudah kamu miliki — diganti +'+REWARD_COIN+' koin!')}
 else{if(!SAVE.owned.includes(D.wid))SAVE.owned.push(D.wid);G.reward={wid:D.wid};pushText(D.x,2.8,D.z,nm,'#ffffff');toast(nm+' didapat! Pakai lewat Weapon Store.')}
 save();AU.play('buy');AU.play('big');
 pushFx(D.x,D.z,7,col[0]);burst(D.x,1.6,D.z,50,col[1],8,6,.28,.8,6);
 G.winIn=1.4;
}
function dropAnim(t){
 const D=G.drop;
 if(!D){if(dropG.visible)dropG.visible=false;return}
 dropG.visible=true;dropG.position.set(D.x,0,D.z);
 dropItem.position.y=(D.coin?1.1:2.1)+Math.sin(t*2.6)*.22;dropItem.rotation.y=t*2.2;
 dropBeam.material.opacity=.17+Math.sin(t*5)*.05;
 const pr=1+Math.sin(t*4)*.08;dropRing.scale.set(3*pr,.06,3*pr);
 if(Math.random()<.45)emitP(D.x+(Math.random()-.5)*1.8,.2,D.z+(Math.random()-.5)*1.8,0,1.6+Math.random()*2.2,0,.9,.14,DROP_COL[D.kind][0],0);
}
// Greatblade: bilah emas lebar & tebal, pelindung besar bermata merah
const wGreat=wg(pl.rig.handR);
box(mat('#3a2418'),[0,0,0],[.16,.52,.17],wGreat);box(mat('#8a5a12'),[0,.28,0],[1,.15,.26],wGreat);
box(bm('#ff3b3b'),[0,.28,.14],[.17,.17,.06],wGreat);box(mat('#e8a21a'),[0,-.32,0],[.28,.2,.24],wGreat);
box(bm('#ffcf3a'),[0,1.08,0],[.42,1.55,.1],wGreat);box(bm('#fff6c8'),[0,1.08,.06],[.09,1.45,.03],wGreat);
rot(box(bm('#ffcf3a'),[0,1.9,0],[.3,.3,.1],wGreat),Math.PI/4);
box(bm('#d98a10'),[.23,.85,0],[.09,.22,.12],wGreat);box(bm('#d98a10'),[-.23,1.25,0],[.09,.22,.12],wGreat);box(bm('#d98a10'),[.23,1.55,0],[.09,.22,.12],wGreat);
// Energy Blade: sinar energi bercahaya dengan cincin berputar
const wEnergy=wg(pl.rig.handR);
box(mat('#2b2f4a'),[0,0,0],[.13,.52,.14],wEnergy);box(mat('#5b6bff'),[0,.29,0],[.4,.11,.22],wEnergy);box(bm('#4df0ff'),[0,-.3,0],[.2,.1,.2],wEnergy);
box(bm('#ffffff'),[0,1.0,0],[.09,1.45,.07],wEnergy);
const eG1=new THREE.Mesh(BOX,addM('#c084fc',.45));eG1.position.set(0,1.0,0);eG1.scale.set(.27,1.6,.2);wEnergy.add(eG1);eG1.visible=false;
const eG2=new THREE.Mesh(BOX,addM('#4df0ff',.2));eG2.position.set(0,1.0,0);eG2.scale.set(.46,1.8,.34);wEnergy.add(eG2);eG2.visible=false;
const eRings=[0,1,2].map(i=>{const r=new THREE.Mesh(BOX,addM('#d6f6ff',.7));r.scale.set(.5,.04,.5);wEnergy.add(r);r.visible=false;return r});
wEnergy.userData={g1:eG1,rings:eRings};
// Katana: bilah ramping melengkung, gagang merah-hitam, tsuba emas
const wKat=wg(pl.rig.handR);
box(mat('#1a1a24'),[0,0,0],[.11,.52,.12],wKat);[-.15,0,.15].forEach(y=>box(mat('#c0213c'),[0,y,0],[.13,.07,.14],wKat));
box(mat('#d4af37'),[0,.29,0],[.36,.05,.36],wKat);
[[.7,0,0],[1.12,.025,-.05],[1.52,.07,-.09],[1.9,.13,-.13]].forEach(([y,z,r],k)=>{const b=box(bm('#f6e9f2'),[0,y,z],[.085,.48,.045],wKat);b.rotation.x=r;box(bm('#ff7ab8'),[.04,y,z+.012],[.02,.46,.02],wKat).rotation.x=r});
rot(box(bm('#ffffff'),[0,2.17,.16],[.07,.12,.04],wKat),0);
// Flame Sword: bilah api bergerigi dengan lidah api menyala
const wFlame=wg(pl.rig.handR);
box(mat('#4a1410'),[0,0,0],[.15,.48,.16],wFlame);box(mat('#8a1c0c'),[0,.27,0],[.66,.12,.22],wFlame);
rot(box(bm('#ffb000'),[.36,.35,0],[.1,.24,.1],wFlame),-.4);rot(box(bm('#ffb000'),[-.36,.35,0],[.1,.24,.1],wFlame),.4);
box(bm('#ff4d1a'),[0,.95,0],[.24,1.35,.09],wFlame);box(bm('#ffb000'),[0,.95,.05],[.13,1.3,.04],wFlame);box(bm('#fff3a0'),[0,.95,.07],[.05,1.15,.03],wFlame);
rot(box(bm('#ff4d1a'),[0,1.68,0],[.24,.24,.09],wFlame),Math.PI/4);
[[.14,.7],[-.14,.95],[.14,1.2],[-.14,1.45]].forEach(([x,y])=>box(bm('#ff4d1a'),[x,y,0],[.08,.16,.1],wFlame));
const fTongues=[.55,.85,1.15,1.45].map(y=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.5,1,7),addM('#ff7a1a',.55));m.position.set(0,y,0);m.scale.set(.3,.5,.18);wFlame.add(m);return m});
wFlame.userData={tongues:fTongues};
// Frost Blade: bilah kristal es dengan serpihan runcing
const wFrost=wg(pl.rig.handR);
box(mat('#27406a'),[0,0,0],[.14,.48,.15],wFrost);box(mat('#9ad8ff'),[0,.27,0],[.62,.11,.22],wFrost);
rot(box(bm('#e8fbff'),[.34,.4,0],[.09,.3,.09],wFrost),-.5);rot(box(bm('#e8fbff'),[-.34,.4,0],[.09,.3,.09],wFrost),.5);
box(bm('#bfefff'),[0,.98,0],[.24,1.45,.09],wFrost);box(bm('#ffffff'),[0,.98,.055],[.07,1.35,.03],wFrost);
const fA=new THREE.Mesh(BOX,addM('#7ad7ff',.32));fA.position.set(0,1.0,0);fA.scale.set(.4,1.6,.17);wFrost.add(fA);fA.visible=false;
rot(box(bm('#ffffff'),[0,1.76,0],[.24,.24,.09],wFrost),Math.PI/4);
[[.19,.6,.6],[-.19,.82,-.6],[.2,1.06,.6],[-.19,1.28,-.6],[.17,1.5,.6],[-.16,1.62,-.6]].forEach(([x,y,r])=>rot(box(bm('#e8fbff'),[x+Math.sign(x)*.07,y,0],[.1,.34,.08],wFrost),r));
wFrost.userData={aura:fA};
// Pedang Assassin (dual head blade): satu gagang, bilah di kedua ujung
const wDH=wg(pl.rig.handR);wDH.position.set(0,-.55,.05);
box(mat('#241a3a'),[0,0,0],[.15,.7,.16],wDH);[-.2,0,.2].forEach(y=>box(bm('#b04dff'),[0,y,0],[.17,.06,.18],wDH));box(bm('#ff4dd8'),[0,0,.1],[.1,.1,.04],wDH);
[1,-1].forEach(d=>{
 box(mat('#6a45a8'),[0,d*.42,0],[.5,.09,.2],wDH);
 box(bm('#e9c9ff'),[0,d*1.15,0],[.2,1.4,.075],wDH);box(bm('#ffffff'),[0,d*1.15,.045],[.06,1.3,.03],wDH);
 box(bm('#9b4dff'),[.12,d*1.0,0],[.05,1.1,.06],wDH);box(bm('#9b4dff'),[-.12,d*1.0,0],[.05,1.1,.06],wDH);
 rot(box(bm('#ffffff'),[0,d*1.88,0],[.2,.2,.075],wDH),Math.PI/4);
 const g=new THREE.Mesh(BOX,addM('#c084fc',.4));g.position.set(0,d*1.2,0);g.scale.set(.36,1.6,.2);wDH.add(g);
});
wDH.userData={glows:wDH.children.filter(c=>c.material&&c.material.transparent)};wDH.userData.glows.forEach(m=>m.visible=false);
// Dark Blade: bilah hitam bergerigi dengan cahaya ungu
const wDark=wg(pl.rig.handR);
box(mat('#120a1f'),[0,0,0],[.15,.5,.16],wDark);box(bm('#ffd23f'),[0,.28,0],[.8,.12,.24],wDark);
rot(box(bm('#e0a800'),[.42,.44,0],[.1,.34,.1],wDark),-.6);rot(box(bm('#e0a800'),[-.42,.44,0],[.1,.34,.1],wDark),.6);rot(box(bm('#ffd23f'),[.2,.46,0],[.08,.26,.1],wDark),.5);rot(box(bm('#ffd23f'),[-.2,.46,0],[.08,.26,.1],wDark),-.5);
box(bm('#1b1030'),[0,1.15,0],[.32,1.8,.1],wDark);box(bm('#b04dff'),[.18,1.15,0],[.05,1.8,.12],wDark);box(bm('#b04dff'),[-.18,1.15,0],[.05,1.8,.12],wDark);box(bm('#e9c9ff'),[0,1.15,.06],[.06,1.65,.03],wDark);
[[.2,.8],[-.2,1.15],[.2,1.5],[-.2,1.85]].forEach(([x,y])=>rot(box(bm('#7a2cff'),[x,y,0],[.12,.2,.1],wDark),x>0?-.7:.7));
rot(box(bm('#b04dff'),[0,2.12,0],[.32,.32,.1],wDark),Math.PI/4);
const dkA=new THREE.Mesh(BOX,addM('#9b4dff',.35));dkA.position.set(0,1.2,0);dkA.scale.set(.6,2.1,.22);wDark.add(dkA);dkA.visible=false;wDark.userData={aura:dkA};

// Tongkat Sihir (dipegang di tengah, pangkal menempel tanah) dan Busur (tangan kiri)
const wStaff=wg(pl.rig.handR);
box(mat('#7a5230'),[0,0,0],[.14,1.9,.14],wStaff);box(bm('#ffd23f'),[0,0,0],[.21,.34,.21],wStaff);box(mat('#4a3320'),[0,-.93,0],[.2,.14,.2],wStaff);box(bm('#ffd23f'),[0,.86,0],[.27,.1,.27],wStaff);
const stOrb=new THREE.Group();stOrb.position.set(0,1.2,0);wStaff.add(stOrb);box(bm('#c77dff'),[0,0,0],[.36,.36,.36],stOrb).rotation.set(.6,.78,0);box(bm('#ffffff'),[0,0,0],[.17,.17,.17],stOrb).rotation.set(.6,.78,0);
const stGl=new THREE.Mesh(BOX,addM('#b04dff',.32));stGl.scale.set(.85,.85,.85);stOrb.add(stGl);const stSh=[0,1,2,3].map(()=>box(bm('#d8a8ff'),[0,0,0],[.1,.17,.1],stOrb));
const wBow=wg(pl.rig.handL);
for(let i=0;i<10;i++){const t0=i/10*2-1,t1=(i+1)/10*2-1,y0=1.2*t0,y1=1.2*t1,z0=.3*(1-t0*t0),z1=.3*(1-t1*t1);const m=box(mat('#8b5a2b'),[0,(y0+y1)/2,(z0+z1)/2],[.1,Math.hypot(y1-y0,z1-z0)+.03,.1],wBow);m.rotation.x=Math.atan2(z1-z0,y1-y0)}
box(bm('#ffd23f'),[0,0,.3],[.15,.42,.2],wBow);box(bm('#ffd23f'),[0,1.2,0],[.15,.15,.15],wBow);box(bm('#ffd23f'),[0,-1.2,0],[.15,.15,.15],wBow);
const bwS1=box(bm('#ffffff'),[0,0,0],[.04,.04,1],wBow),bwS2=box(bm('#ffffff'),[0,0,0],[.04,.04,1],wBow),bwA=new THREE.Group();wBow.add(bwA);
box(bm('#c9a26b'),[0,0,.65],[.06,.06,1.3],bwA);box(bm('#dfe9ff'),[0,0,1.42],[.15,.15,.26],bwA);box(bm('#ff4d6d'),[0,.07,.1],[.03,.2,.3],bwA);box(bm('#ff4d6d'),[.07,0,.1],[.2,.03,.3],bwA);
let bowD=0;const vA=new THREE.Vector3(),vB=new THREE.Vector3(),vC=new THREE.Vector3(),vZ=new THREE.Vector3(0,0,1),vN=new THREE.Vector3();
const bowSeg=(m,a,b)=>{vC.subVectors(b,a);const L=Math.hypot(vC.x,vC.y,vC.z)||.01;m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.scale.set(.04,.04,L);m.quaternion.setFromUnitVectors(vZ,vC.multiplyScalar(1/L))};
let dkK=0,dkAtk=0,dkLean=0; // 0 = pose serang, 1 = pose santai (pedang diseret di samping, ujung miring ke belakang dekat tanah)
const TINT={storm:{0xc77dff:0x7ad7ff,0xd8a8ff:0xdff6ff,0xb04dff:0x4db8ff},toxic:{0xc77dff:0x7dff5a,0xd8a8ff:0xd0ffb0,0xb04dff:0x3fbf2a},fire:{0xffd23f:0xff7a2f,0xff4d6d:0xffd23f},hunt:{0xffd23f:0xff6bd5,0xff4d6d:0xffffff}};let tw='';
function tintW(sel){if(tw===sel)return;tw=sel;const g=FAM(sel)==='staff'?wStaff:wBow,T=TINT[sel]||{};g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;if(m.userData.oc===undefined){m.userData.oc=m.material.color.getHex();m.material=m.material.clone()}const t=T[m.userData.oc];m.material.color.setHex(t!==undefined?t:m.userData.oc)})}
const WMODELS={greatblade:wGreat,energy:wEnergy,katana:wKat,flame:wFlame,frost:wFrost,darkblade:wDark,staff:wStaff,bow:wBow,storm:wStaff,toxic:wStaff,fire:wBow,hunt:wBow},tipV=new THREE.Vector3();
const tipOf=(g,y)=>{tipV.set(0,y,0);g.localToWorld(tipV);return tipV};
function weaponFx(t,P,dt){
 const w=selectedWeapon,std=(w==='sword'||w==='dual'),R=Math.random,sg=P.swing>0;
 const fz0=w==='dual'&&P.fuse>0;
 sw.visible=std&&!fz0;if(!std||fz0)swL.visible=false;
 for(const k in WMODELS)WMODELS[k].visible=(w===k);
 wDH.visible=fz0;if(fz0)wDH.userData.glows.forEach((m,i)=>{m.material.opacity=.32+.14*Math.sin(t*10+i*2)});
 fTongues.forEach((m,i)=>{m.scale.set(.26+.1*Math.sin(t*18+i*2),.45+.2*Math.sin(t*23+i),.16);m.material.opacity=.4+.2*Math.sin(t*15+i)});
 eG1.material.opacity=.4+.12*Math.sin(t*9);eRings.forEach((r,i)=>{r.rotation.y=t*3+i;r.position.y=.55+((t*.6+i/3)%1)*1.15});
 fA.material.opacity=.3+.1*Math.sin(t*5);
 if(!pl.g.visible)return;
 pl.g.updateMatrixWorld(true);
 let tp;
 if(w==='flame'){for(let k=0;k<(sg?5:3);k++){tp=tipOf(wFlame,1.3+R()*.4);emitP(tp.x+(R()-.5)*.25,tp.y,tp.z+(R()-.5)*.25,(R()-.5)*.9,1.3+R()*1.8,(R()-.5)*.9,.45+R()*.35,.2+R()*.22,FIRE_C[(R()*4)|0],0)}}
 else if(w==='frost'){tp=tipOf(wFrost,1.1+R()*.7);emitP(tp.x+(R()-.5)*.3,tp.y,tp.z+(R()-.5)*.3,(R()-.5)*.5,-.1,(R()-.5)*.5,.7,.07+R()*.07,ICE_C[(R()*4)|0],1.2);
  if(sg){tp=tipOf(wFrost,1.8);emitP(tp.x,tp.y,tp.z,(R()-.5)*2,R()*1.2,(R()-.5)*2,.5,.12,'#ffffff',2)}}
 else if(w==='darkblade'){tp=tipOf(wDark,.5+R()*1.6);emitP(tp.x,tp.y,tp.z,(R()-.5)*1.2,.6+R()*1.4,(R()-.5)*1.2,.7,.1+R()*.09,R()<.5?'#9b4dff':'#2a1650',-.5);
  if(sg)for(let k=0;k<5;k++){tp=tipOf(wDark,.9+R()*1.5);emitP(tp.x,tp.y,tp.z,(R()-.5)*.6,(R()-.3)*.8,(R()-.5)*.6,.6+R()*.3,.17+R()*.1,k%3===0?'#e9c9ff':k%3===1?'#9b4dff':'#2a1650',0)}}
 else if(w==='energy'){tp=tipOf(wEnergy,.6+R()*1.2);const a=R()*6.28;emitP(tp.x,tp.y,tp.z,Math.cos(a)*1.4,(R()-.3)*1.2,Math.sin(a)*1.4,.4,.08+R()*.06,R()<.5?'#c084fc':'#4df0ff',0)}
 else if(w==='katana'){if(sg)for(let k=0;k<2;k++){tp=tipOf(wKat,1+R()*1.2);emitP(tp.x,tp.y,tp.z,(R()-.5)*1.5,(R()-.2)*1.5,(R()-.5)*1.5,.55,.1,R()<.5?'#ff7ab8':'#ffffff',1.5)}}
 else if(w==='greatblade'){if(sg)for(let k=0;k<2;k++){tp=tipOf(wGreat,1.2+R()*.7);emitP(tp.x,tp.y,tp.z,(R()-.5)*3,R()*2,(R()-.5)*3,.45,.12,R()<.5?'#ffd23f':'#ff7a2f',4)}}
 else if(w==='dual'){const fz=P.fuse>0;
  if(fz){[1,-1].forEach(d=>{tp=tipOf(wDH,d*(1.2+R()*.7));emitP(tp.x+(R()-.5)*.25,tp.y,tp.z+(R()-.5)*.25,(R()-.5)*1.4,.3+R()*1.1,(R()-.5)*1.4,.5,.1+R()*.08,R()<.5?'#d69bff':'#ffffff',0);if(sg){tp=tipOf(wDH,d*1.9);emitP(tp.x,tp.y,tp.z,(R()-.5)*2.5,R()*1.5,(R()-.5)*2.5,.5,.14,'#ff4dd8',1)}})}
  else if(sg){[sw,swL].forEach(g=>{tp=tipOf(g,1.3);emitP(tp.x,tp.y,tp.z,(R()-.5)*1.5,R()*1.2,(R()-.5)*1.5,.45,.1,'#c084fc',0)})}}
 else if(sg){tp=tipOf(sw,1.3);emitP(tp.x,tp.y,tp.z,(R()-.5)*1.5,R()*1.2,(R()-.5)*1.5,.4,.09,'#bff3ff',0)}
}
// percikan saat tebasan mengenai zombie
function hitBurstFx(z){
 const sc=ZDEF[z.type].scale,y=1.2*sc;
 if(selectedWeapon==='flame')burst(z.x,y,z.z,8,FIRE_C,3.2,3,.2*sc,.5,-1);
 else if(selectedWeapon==='frost')burst(z.x,y,z.z,8,ICE_C,3.2,2.5,.16*sc,.55,5);
 else if(selectedWeapon==='darkblade')burst(z.x,y,z.z,10,['#b04dff','#7a2cff','#1b1030','#ffffff'],3.6,2.6,.17*sc,.55,5);
 else burst(z.x,y,z.z,4,[currentWeapon().color,'#ffffff'],3,2,.12*sc,.35,6);
}
function render(t){const rdt=Math.min(.05,Math.max(0,t-renderLast));renderLast=t;try{netRender(t,rdt)}catch(e){console.error('netRender',e)}lobbyAnim(t);
 if(lastRoom!==G.room)applyTheme();
 const P=G.P;
 pl.g.position.set(P.x,P.y||0,P.z);pLight.position.set(P.x,3.5,P.z);pl.g.rotation.y=lerpAng(pl.g.rotation.y,P.ry,.35);
 if(G.awk){const e=Math.min(1,G.awk.t/.6);pl.g.position.y=(P.y||0)+.6*e+Math.sin(t*30)*.03*e;pLight.color.set(G.awk.col);pLight.intensity=1.05+3.2*e}else if(pLight.intensity!==1.05){pLight.intensity=1.05;pLight.color.set(0xfff3d0)}
 awkAuraFx(t,P);superFxRender(t);if(curW!=='city')worldAnim(t);
 const runWave=P.moving?Math.sin(t*15)*.95:Math.sin(t*2)*.035;
 const w=P.dashT>0?1.15:runWave;
 pl.rig.legL.rotation.x=w;pl.rig.legR.rotation.x=-w;
 let aL=-w*.72,aR=-.72-w*.18,spin=0,rzR=0,yawR=0,exR=0;const fused=selectedWeapon==='dual'&&P.fuse>0,dualOn=selectedWeapon==='dual'&&!fused;if(dualOn&&P.dashT<=0)aL=-.72-w*.18;/* dual: tangan kiri ikut terangkat agar bilah kiri tidak menembus lengan */
 if(P.dashT>0){aL=1.9;aR=2.05}
 if(P.swing>0){
  const p=Math.min(1,Math.max(0,1-P.swing/.25)),e=p*p*(3-2*p);
  if(dualOn){
   aR=(P.combo===2?-.65:-2.25)+2.8*e;
   aL=(P.combo===2?2.1:1.25)-2.7*e;
   spin=(P.combo===3?Math.sin(e*Math.PI*2)*.35:0);
  }else if(fused){aR=-1.3;spin=e*Math.PI*2}else{
   const L2=(x,y)=>x+(y-x)*e;if(P.combo===1){aR=L2(-2.55,-.5);spin=L2(-.5,.5);rzR=L2(-.6,.4)}else if(P.combo===2){aR=L2(-2.2,-.45);spin=L2(.55,-.5);rzR=L2(.9,-.55)}else{aR=-1.45;spin=e*Math.PI*2;rzR=-.15}
  }
 }
 if(FAM(selectedWeapon)&&!(P.dashT>0)){const sp=P.swing>0?Math.min(1,Math.max(0,1-P.swing/.25)):-1,e=sp<0?0:sp*sp*(3-2*sp),cb=P.combo,W2=(a,b)=>a+(b-a)*e;
  if(selectedWeapon==='storm'){aL=-1.2;aR=-1.9;if(sp>=0){aR=W2(-2.5,-.45);aL=W2(-2.2,-.6)}}
  else if(selectedWeapon==='toxic'){aL=-.5;aR=-.9;if(sp>=0){aR=cb===2?W2(-1.7,-.5):W2(-.5,-1.7);aL=W2(-1.0,.35)}}
  else if(FAM(selectedWeapon)==='staff'){aL=-.25;aR=-.55;if(sp>=0){aR=cb===1?W2(-.55,-1.25):cb===2?W2(-1.25,-.55):W2(-.55,-1.35);aL=cb===2?-.55:-.25}}
  else{bowD+=((P.swing>0?0:1)-bowD)*Math.min(1,rdt*(P.swing>0?35:7));if(selectedWeapon==='fire'){aL=-2.0;aR=-2.0+.35*bowD;yawR=.3+.75*bowD;exR=1.5*bowD}else if(selectedWeapon==='hunt'){aL=-1.3;aR=-1.3+.6*bowD;yawR=.5+.9*bowD;exR=2.1*bowD}else{aL=-1.5;aR=-1.5+.35*bowD;yawR=.3+.75*bowD;exR=1.5*bowD}}}
 else bowD=0;
 swL.visible=dualOn;
 if(G.awk){rzR=0;yawR=0;exR=0;const e=Math.min(1,G.awk.t/.45);aR=-.7-1.95*e+Math.sin(t*45)*.05;aL=-.7-1.75*e+Math.sin(t*47)*.05;spin=0}
 if(selectedWeapon==='darkblade'){
  const dk=P.dashT>0||G.awk?0:1,sw=P.swing>0?1:0,c=P.combo,L=(a,b,k)=>a+(b-a)*k,E=k=>k*k*(3-2*k);
  dkAtk+=((sw&&dk?1:0)-dkAtk)*(sw?.45:.14);dkK+=((dk?1:0)-dkK)*.18;
  let tR=.8-w*.08,tL=.25-w*.3,tilt=.323,tw=-.45,ln=0;
  if(sw&&dk){
   const p=Math.min(1,Math.max(0,1-P.swing/(P.swD||.25)));let aR2,aL2,tl2,tw2,ln2;
   if(c===3){
    if(p<.4){const k=E(p/.4);aR2=L(.8,-2.95,k);aL2=L(.25,-1.2,k);tl2=L(.323,.1,k);tw2=L(-.45,-.25,k);ln2=L(0,-.15,k)}
    else{const k=Math.pow(Math.min(1,(p-.4)/.6),2);aR2=L(-2.95,-1.3,k);aL2=L(-1.2,-.5,k);tl2=L(.1,-.41,k);tw2=-.25;ln2=L(-.15,.5,k)}
   }else{aR2=aR;aL2=aL;tl2=0;tw2=spin;ln2=.1}
   tR=L(tR,aR2,dkAtk);tL=L(tL,aL2,dkAtk);tilt=L(tilt,tl2,dkAtk);tw=L(tw,tw2,dkAtk);ln=L(ln,ln2,dkAtk)
  }else if(dkAtk>.01){tR=L(tR,-1.4,dkAtk);tL=L(tL,.3,dkAtk);tilt=L(tilt,0,dkAtk);tw=L(tw,0,dkAtk);ln=L(0,.1,dkAtk)}
  aR=L(aR,tR,dkK);aL=L(aL,tL,dkK);spin=L(spin,tw,dkK);dkLean=ln*dkK;wDark.rotation.x=HOLD+L(0,tilt,dkK)
 }else{dkLean=0}
 if(P.swing<=0&&!G.awk&&P.dashT<=0){const br=Math.sin(t*2)*.035;aL+=br;aR-=br}
 {const bw=FAM(selectedWeapon)==='bow'&&!(P.dashT>0)&&!G.awk;pl.rig.armR.rotation.order=bw?'YXZ':'ZXY';pl.rig.armR.rotation.y=bw?yawR:0;pl.rig.armR.rotation.z=(P.dashT>0||bw)?0:rzR;pl.rig.ex=bw?exR:0}pl.rig.armL.rotation.x=aL;pl.rig.armR.rotation.x=aR;bendArms(pl.rig,rdt);
 if(FAM(selectedWeapon)){tintW(selectedWeapon)}
 if(FAM(selectedWeapon)==='staff'){wStaff.rotation.x=-aR+.1+(P.swing>0?.5*Math.sin(Math.PI*Math.min(1,1-P.swing/.25)):0);stOrb.rotation.y=t*2.2;stGl.scale.setScalar(.85+.12*Math.sin(t*5)+(P.swing>0?.5:0));stSh.forEach((m,i)=>{const a=t*2.5+i*1.571;m.position.set(Math.cos(a)*.45,.12*Math.sin(t*3+i*2),Math.sin(a)*.45);m.rotation.y=a})}
 else if(FAM(selectedWeapon)==='bow'){wBow.rotation.x=-aL;pl.g.updateMatrixWorld(true);pl.rig.handR.getWorldPosition(vN);wBow.worldToLocal(vN);vN.x*=.2;{const l=Math.hypot(vN.x,vN.y,vN.z);if(l>1.3)vN.multiplyScalar(1.3/l)}vN.z=Math.min(.05,vN.z);vN.lerp(vA.set(0,0,.03),1-bowD);vB.set(0,1.2,0);bowSeg(bwS1,vB,vN);vB.set(0,-1.2,0);bowSeg(bwS2,vN,vB);bwA.position.copy(vN);vC.set(0,0,.3).sub(vN);bwA.quaternion.setFromUnitVectors(vZ,vC.normalize());bwA.visible=bowD>.2}
 pl.rig.body.rotation.y=spin+(P.moving?Math.sin(t*7)*.035:0);
 pl.rig.body.position.y=P.moving?Math.abs(Math.sin(t*15))*.075:Math.sin(t*2)*.018;
 pl.rig.body.rotation.x=P.dashT>0?1.15:(P.swing>0?.45*Math.sin(Math.PI*Math.min(1,Math.max(0,1-P.swing/.25))):0);
 if(selectedWeapon==='darkblade'&&dkK>.001&&!(P.dashT>0)){const B=pl.rig.body;B.rotation.x=dkLean;B.position.y+=.7*(1-Math.cos(dkLean));B.position.z=-.7*Math.sin(dkLean);pl.rig.legL.rotation.x-=dkLean;pl.rig.legR.rotation.x-=dkLean}else pl.rig.body.position.z=0;
 pLeanS+=((P.moving&&P.dashT<=0&&selectedWeapon!=='darkblade'?.1:0)-pLeanS)*Math.min(1,rdt*8);pl.rig.body.rotation.x+=pLeanS;pl.rig.body.rotation.z=P.moving&&P.dashT<=0?Math.sin(t*15)*.04:0;
 superFxPose(t);cutPose(t);
 pm.shirt.color.set(currentCharacter().color).lerp(pRed,Math.max(0,P.hurt)/.3);
  sw.scale.set(fused?1.55:selectedWeapon==='greatblade'?1.35:selectedWeapon==='energy'?1.08:1,fused?1.4:selectedWeapon==='greatblade'?1.18:1,fused?1.5:1);
  sw.children[2].material.color.set(fused?'#f0d6ff':selectedWeapon==='dual'?'#c084fc':currentWeapon().color);
  swL.children[2].material.color.set('#c084fc');
  const isDual=dualOn;
  sw.rotation.x=HOLD;
  swL.rotation.x=HOLD;
  sw.userData.aura.visible=false;swL.userData.aura.visible=false;
  sw.userData.glow.intensity=(isDual||fused)?(fused?2.6:1.8):0;swL.userData.glow.intensity=isDual?1.8:0;
 pl.g.visible=cam.dist>1.85&&!(P.inv>0&&P.dashT<=0&&Math.floor(t*20)%2===0);
 weaponFx(t,P,rdt);dropAnim(t);
 dustT-=rdt;if(dustT<=0&&(P.moving||P.dashT>0)&&!P.jump&&!G.cut&&G.phase==='play'){dustT=P.dashT>0?.035:.15;try{emitP(P.x+(Math.random()-.5)*.5,.12,P.z+(Math.random()-.5)*.5,(Math.random()-.5)*.9,.8+Math.random()*.6,(Math.random()-.5)*.9,.38,.17,'#9a96b8',2)}catch(e){}}
 if(HL){HL.t+=rdt;const k=Math.max(0,1-HL.t/.2);hitL.position.set(HL.x,1.7,HL.z);hitL.color.set(HL.c);hitL.intensity=3.2*HL.k*k;if(k<=0){HL=null;hitL.intensity=0}}
 zs.forEach((o,i)=>{
  const z=G.zombies[i];if(!z.active){o.g.visible=false;o.wasF=false;return}
  const d=ZDEF[z.type];o.g.visible=true;o.crown.visible=z.type==='boss';if(z.type==='boss'&&o.crown.material)o.crown.material.color.set(BOSSES[z.bi||0].crown);
  o.g.scale.setScalar(d.scale*(z.dead?Math.min(1,Math.max(0,z.dying/.35)):.4+.6*z.pop));
  o.g.position.set(z.x,z.cy||0,z.z);o.g.rotation.y=Math.atan2(P.x-z.x,P.z-z.z);
  o.m.skin.color.set(d.skin).lerp(WHITE,z.flash);o.m.shirt.color.set(d.shirt).lerp(WHITE,z.flash);
  if(z.freeze>0){o.m.skin.color.lerp(ICE,.7);o.m.shirt.color.lerp(ICE,.6)}else if(z.burn>0){const q=.45+.2*Math.sin(t*14);o.m.skin.color.lerp(FIRE,q);o.m.shirt.color.lerp(FIRE,q)}
  const ww=Math.sin(z.walk*3)*.6;o.rig.legL.rotation.x=ww;o.rig.legR.rotation.x=-ww;
  o.rig.armL.rotation.x=o.rig.armR.rotation.x=z.wind>0?-2.7:-1.45+Math.sin(z.walk*3)*.12;bendArms(o.rig,rdt);
  {const dk=z.dead?1-Math.min(1,Math.max(0,z.dying/.35)):0,B=o.rig.body;B.rotation.x=(z.wind>0?-.25:.08)-dk*1.35;B.rotation.z=Math.sin(z.walk*1.5)*.07;B.position.y=Math.abs(Math.sin(z.walk*3))*.05-dk*.25}
  o.bar.visible=!z.dead&&z.hp<z.maxHp;const f=Math.max(.001,z.hp/z.maxHp);o.fill.scale.x=f;o.fill.position.x=-(1-f)*.5;
  zombieFx(o,z,i,d,t,rdt);
 });
 G.slashes.forEach((s,i)=>{const o=slashes[i];o.g.visible=s.active&&s.t>=0;if(!s.active||s.t<0)return;
 const e=Math.min(1,s.t/.15),p=1-(1-e)*(1-e)*(1-e),fade=1-Math.max(0,(s.t-.15)/.2),ring=s.kind===3||s.old,span=s.kind===3?Math.PI:1.25,col=selectedWeapon==='dual'?'#b45cff':currentWeapon().color;
 o.g.position.set(s.x,s.kind===3?1:s.old?1.3:0,s.z);o.g.rotation.set(0,s.ry,s.old?(s.kind===1?.9:-.9):0);
 let sx0,sy0,chx,chy,nx,ny;const sg=s.kind===1?1:-1,Lc=2.15*s.sc,al=.6632,pt=u=>{const b=.75*s.sc*Math.sin(Math.PI*u);return[sx0+chx*u+nx*b,sy0+chy*u+ny*b]};
 if(!ring){sx0=sg*Lc*Math.cos(al);sy0=Lc*Math.sin(al);chx=-2*sx0;chy=-2*sy0;nx=-chy;ny=chx;const nl=Math.hypot(nx,ny);nx/=nl;ny/=nl;if(ny<0){nx=-nx;ny=-ny}}
 o.parts.forEach((q,k)=>{const u=k/(SN-1),vis=u<=p;q.gl.visible=q.bd.visible=q.co.visible=vis;if(!vis)return;
  const age=p-u,a=fade*Math.max(0,1-age*1.35);
  if(q.col!==col){q.col=col;q.gm.color.set(col);q.bm.color.set(col)}
  q.gm.opacity=.22*a;q.bm.opacity=.9*a;q.cm.opacity=Math.min(1,a*(.4+.6*(1-age)));
  if(ring){const th=(u*2-1)*span,R=2.4*s.sc*(.9+.2*p),wd=(Math.sin(Math.PI*u)*.6+.08)*s.sc,L=2*span*R/(SN-1)*1.4,x=Math.sin(th)*R,z=Math.cos(th)*R;
   q.gl.position.set(x,0,z);q.gl.rotation.set(0,th,0);q.gl.scale.set(L*1.5,.3,wd*1.9);
   q.bd.position.set(x,0,z);q.bd.rotation.set(0,th,0);q.bd.scale.set(L,.1,wd);
   q.co.position.set(x,0,z);q.co.rotation.set(0,th,0);q.co.scale.set(L*.9,.05,wd*.38)}
  else{const A=pt(u),A0=pt(Math.max(0,u-.02)),A2=pt(Math.min(1,u+.02)),x=-A[0],y=1.55+A[1]*.9,z=2.3+.35*Math.sin(Math.PI*u),ang=Math.atan2((A2[1]-A0[1])*.9,-(A2[0]-A0[0])),wd=(Math.sin(Math.PI*u)*.55+.07)*s.sc,L=Lc*2/(SN-1)*1.7;
   q.gl.position.set(x,y,z);q.gl.rotation.set(0,0,ang);q.gl.scale.set(L,wd*1.9,.3);
   q.bd.position.set(x,y,z);q.bd.rotation.set(0,0,ang);q.bd.scale.set(L,wd,.1);
   q.co.position.set(x,y,z);q.co.rotation.set(0,0,ang);q.co.scale.set(L*.95,wd*.38,.05)}})});
 {const tg=P.aiming?aimTarget(P):P.jump?[P.jump.tx,P.jump.tz]:null;
  if(tg){aimG.visible=true;aimG.position.set(tg[0],.12,tg[1]);const pu=1+.04*Math.sin(t*10);aimG.scale.set(pu,1,pu)}else aimG.visible=false;
  aimDots.forEach((m,i)=>{m.visible=!!(tg&&P.aiming);if(m.visible){const u=(i+1)/9;m.position.set(P.x+(tg[0]-P.x)*u,.2,P.z+(tg[1]-P.z)*u)}})}
 G.bolts.forEach((b,i)=>{const o=bolts[i];o.g.visible=b.active;if(!b.active)return;const f=1-b.t/.35,H=16,sh=H/BN;o.core.opacity=f;o.glow.opacity=.4*f;
  o.parts.forEach(([a,c],k)=>{const y=H-sh*(k+.5),of=k===BN-1?[0,0]:b.off[k],w=.28+.1*Math.sin(b.t*50+k);a.position.set(b.x+of[0],y,b.z+of[1]);a.scale.set(w,sh+.1,w);c.position.copy(a.position);c.scale.set(w*4,sh+.1,w*4)})});
 G.prj.forEach((p,i)=>{const o=prjV[i];if(!p.active){o.g.visible=false;return}p.t+=rdt;if(p.t<0){o.g.visible=false;return}const k=p.t/p.dur;if(k>=1){p.active=false;o.g.visible=false;return}
  if(o.k!==p.kind){o.k=p.kind;const S=PRJ_S[p.kind]||PRJ_S.bolt;o.cm.color.set(S.c);o.gm.color.set(S.g);o.tm.color.set(S.g);o.core.scale.set(...S.core);o.glow.scale.set(...S.gl);o.trail.scale.set(...S.tr);o.trail.position.z=-S.tr[2]/2-.2}
  const d=p.len*k;o.g.visible=true;o.g.position.set(p.x+p.fx*d,p.y+p.vy*p.t,p.z+p.fz*d);o.g.rotation.set(p.vy<0?Math.PI/2:0,p.ry,0);o.tm.opacity=.35*Math.min(1,(1-k)*3)});
 G.beams.forEach((b,i)=>{const o=beamsV[i];o.g.visible=b.active;if(!b.active)return;const f=1-b.t/.45;o.g.position.set(b.x+Math.sin(b.ry)*b.len/2,1.3,b.z+Math.cos(b.ry)*b.len/2);o.g.rotation.y=b.ry;o.glow.scale.set(b.w*(1+.12*Math.sin(b.t*60)),.9+.6*f,b.len);o.core.scale.set(b.w*.35*f+.05,.35,b.len);o.gm.opacity=.5*f;o.gm.color.set(b.color);o.cm.opacity=f});
 G.ghosts.forEach((g,i)=>{const o=ghosts[i];o.g.visible=g.active;if(!g.active)return;const f=1-g.t/.4;o.g.position.set(g.x,0,g.z);o.g.rotation.y=g.ry;o.m.opacity=.55*f*f});

 G.fx.forEach((f,i)=>{const o=shocks[i];o.visible=f.active;if(!f.active)return;const p=f.t/.45;
  o.position.set(f.x,.2,f.z);o.scale.set(f.max*2*p,.12,f.max*2*p);o.material.color.set(f.color);o.material.opacity=.7*(1-p)});
}
function camUpdate(dt){
 const P=G.P,s=G.shake*.35;
 if(G.camSnap){cam.yaw=0;G.camSnap=false}
 const cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
 const firstPerson=cam.dist<=1.85;
 const shoulder=cam.shiftLock&&!firstPerson?.62:0;
 const rightX=Math.cos(cam.yaw),rightZ=-Math.sin(cam.yaw);
 if(firstPerson){
  // Eye-level camera: hide the avatar mesh for a true first-person view.
  camera.position.set(P.x+Math.sin(cam.yaw)*.10+(Math.random()-.5)*s,1.68+(Math.random()-.5)*s,P.z+Math.cos(cam.yaw)*.10);
  const look=12;
  camera.lookAt(P.x-Math.sin(cam.yaw)*cp*look,1.68+sp*look,P.z-Math.cos(cam.yaw)*cp*look);
 }else{
  camera.position.set(P.x+Math.sin(cam.yaw)*cp*cam.dist+rightX*shoulder+(Math.random()-.5)*s,1.6+sp*cam.dist+(Math.random()-.5)*s,P.z+Math.cos(cam.yaw)*cp*cam.dist+rightZ*shoulder);
  const lookAhead=5.0;
  camera.lookAt(P.x+rightX*shoulder*.35-Math.sin(cam.yaw)*lookAhead,2.65+sp*1.2,P.z+rightZ*shoulder*.35-Math.cos(cam.yaw)*lookAhead);
  if(G.awk){const e=Math.min(1,G.awk.t/.5),ee=e*e*(3-2*e);camera.position.lerp(awkV.set(P.x,2.1,P.z),.55*ee);camera.lookAt(P.x,2.15+.25*ee,P.z);camera.rotateZ(.13*ee*Math.cos(G.awk.t*2.2))}
 }
 if(G.cut)cutCam();
 {const tf=64-(G.awk?20*Math.min(1,G.awk.t/.5):0)+(G.P.dashT>0?7:0);if(Math.abs(camera.fov-tf)>.01){camera.fov+=(tf-camera.fov)*(G.awk?1:.22);if(Math.abs(camera.fov-tf)<.05)camera.fov=tf;camera.updateProjectionMatrix()}}
}
const awkV=new THREE.Vector3();
function floatTexts(){
 camera.updateMatrixWorld();
 G.texts.forEach((t,i)=>{const el=fts[i];if(!t.active){el.style.display='none';return}
  v3.set(t.x,t.y+t.t*2,t.z).project(camera);
  el.style.display='block';el.textContent=t.text;el.style.color=t.color;el.style.opacity=1-t.t/.9;
  el.style.left=((v3.x*.5+.5)*innerWidth)+'px';el.style.top=((-v3.y*.5+.5)*innerHeight)+'px'});
}

/* ---------- UI ---------- */
// ===== Lobi 3D: jalan, toko pedang, papan misi, portal arena =====
let lobbyPT=0,lobbyBusy=false,lobbyAct=null;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function closePanels(){lobbyBusy=false;syncLock(true);$('shopP').style.display='none';$('missionP').style.display='none';$('abilityP').style.display='none';$('achP').style.display='none';if(G.phase==='lobby')renderLobby()}
