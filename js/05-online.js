// Co-op Online (PeerJS)
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
// ===== CO-OP ONLINE (beta) — PeerJS, host-authoritative: host menjalankan zombie & bos, tamu mengirim posisi + serangan =====
const NET_COLS=['#3fa7ff','#ff6b6b','#ffd23f','#6bff9a','#c084fc'],NET_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ZT=Object.keys(ZDEF);
const NET_ICE={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]}};
const netSend=(c,o)=>{try{if(c&&c.open)c.send(o)}catch(e){}};
function netBc0(){}
function netBc(o){if(NET.role!=='host')return;for(const p of NET.players.values())netSend(p.conn,o)}
function netName(){let n='';try{n=($('netName').value||'').trim()}catch(e){}return(n||'Pemain').slice(0,12)}
function netLoadLib(ok,fail){if(window.Peer)return ok();const sc=document.createElement('script');sc.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';sc.onload=()=>window.Peer?ok():fail();sc.onerror=fail;document.head.appendChild(sc)}
function nearT(z){
 const P=G.P;let b=null,bd=1e9;
 if(!P.down&&P.hp>0){bd=(P.x-z.x)**2+(P.z-z.z)**2;b=P}
 if(NET.role==='host')for(const p of NET.players.values()){if(!p.alive)continue;const d=(p.x-z.x)**2+(p.z-z.z)**2;if(d<bd){bd=d;b=p}}
 return b}
function netRoster(){
 const list=[{id:'host',name:NET.hostName||netName(),slot:0}];for(const p of NET.players.values())list.push({id:p.id,name:p.name,slot:p.slot});
 NET.roster=list;netBc({t:'roster',list});netUi()}
function netHostConn(c){
 c.on('data',m=>netHostMsg(c,m));
 const drop=()=>netDrop(c);c.on('close',drop);c.on('error',drop)}
function netHostMsg(c,m){
 if(!m||typeof m!=='object')return;
 if(m.t==='hello'){
  if(NET.players.size>=4||G.phase==='play'){netSend(c,{t:'full'});setTimeout(()=>{try{c.close()}catch(e){}},300);return}
  const used=new Set([...NET.players.values()].map(q=>q.slot));let slot=1;while(used.has(slot))slot++;
  NET.players.set(c.peer,{id:c.peer,conn:c,name:String(m.name||'Pemain').slice(0,12),slot,remote:true,x:slot*2-3,z:6.5,ry:Math.PI,hp:100,maxHp:clampN(+m.mh||100,50,2000),alive:true,inv:0,mv:0,sw:0,cb:1,wp:'sword',lastAtk:-9,lastSp:-99,sup:0,sg:1,ls:0,fuse:0,dm:1,sd:1,sM:1,rg:1,y:0,swing:0,combo:1,suT:0,suWp:'sword'});
  netRoster();return}
 const p=NET.players.get(c.peer);if(!p)return;
 if(m.t==='st'){p.x=clampN(+m.x||0,-HALF+1,HALF-1);p.z=clampN(+m.z||0,-HALF+1,HALF-1);p.ry=+m.ry||0;p.mv=m.mv?1:0;p.sw=m.sw?1:0;p.cb=m.cb|0;p.wp=WEAPONS[m.wp]?m.wp:'sword';p.ls=clampN(+m.ls||0,0,.5);p.sg=clampN(+m.sg||1,.5,5);if(m.mh){const nm=clampN(+m.mh,50,2000);if(nm>p.maxHp)p.hp+=nm-p.maxHp;p.maxHp=nm}}
 else if(m.t==='atk')netRemoteAttack(p,m);
 else if(m.t==='sp')netRemoteSpecial(p,m);
 else if(m.t==='su')netRemoteSuper(p,m)}
function netDrop(c){
 const p=NET.players.get(c.peer);if(!p)return;NET.players.delete(c.peer);
 if(G.phase==='play'){toast(p.name+' keluar dari room');netCheckOver()}
 netRoster()}
function netRemoteAttack(p,m){
 if(G.phase!=='play'||!p.alive||G.time-p.lastAtk<.12)return;p.lastAtk=G.time;
 const c=clampN(m.c|0,1,3),ry=+m.ry||0,fx=Math.sin(ry),fz=Math.cos(ry),dm=clampN(+m.dm||1,.1,40),rg=clampN(+m.rg||1,.5,3);let hit=0;
 p.ry=ry;p.sw=1;p.cb=c;NET.atk=p;if(WEAPONS[m.wp])p.wp=m.wp;p.dm=dm;p.rg=rg;
 const two=p.wp==='dual'&&p.fuse>0;
 if(FAM(p.wp)){rangedAtk(p,p.wp,c,ry,dm,rg,false);NET.atk=null;return}
 if(p.wp==='darkblade'&&c===3){dkSlamHit(p);NET.atk=null;return}
 for(const z of alive()){const dx=z.x-p.x,dz=z.z-p.z,d=Math.hypot(dx,dz);
  if(d<2.9*rg+ZDEF[z.type].scale*.4&&(c===3||d<.1||(two?Math.abs(dx*fx+dz*fz)/d>.1:(dx*fx+dz*fz)/d>.1))){hitZombie(z,(c===3?26:12)*dm,c===3?8:2.5,p.x,p.z,c===3?.55:.25);hit++;weaponProc(z,p)}}
 NET.atk=null;if(hit)G.shake=Math.max(G.shake,.1)}
function hurtRemote(p,dmg,fx,fz){
 if(p.inv>0||!p.alive)return;if(p.wp==='darkblade')dmg*=.6;p.hp-=dmg;p.inv=.7;if(p.hp<=0){p.hp=0;p.alive=false}
 netSend(p.conn,{t:'hurt',hp:p.hp,dmg:Math.round(dmg),fx,fz,dead:!p.alive});
 if(!p.alive){toast(p.name+' tumbang!');netCheckOver()}}
function netCheckOver(){const P=G.P;if(G.phase==='play'&&P.down&&![...NET.players.values()].some(q=>q.alive))setPhase('over')}
function netWaveClear(wv){
 for(const p of NET.players.values()){
  if(!p.alive){p.alive=true;p.hp=p.maxHp*.4;netSend(p.conn,{t:'rev',hp:p.hp})}
  else p.hp=Math.min(p.maxHp,p.hp+(wv%5===0?p.maxHp*.4:15))}}
function netRemoteSpecial(p,m){
 if(G.phase!=='play'||!p.alive||p.suT>0||G.time-p.lastSp<2.5)return;
 const SP=SPECIALS.find(q=>q.id===m.id);if(!SP)return;p.lastSp=G.time;
 p.dm=clampN(+m.dm||1,.1,20);p.sd=clampN(+m.sd||1,.1,20);p.sM=p.sd;
 if(SP.id==='slam'){p.x=clampN(+m.x||p.x,-HALF+1,HALF-1);p.z=clampN(+m.z||p.z,-HALF+1,HALF-1)}
 NET.atk=p;try{SP.run(p)}catch(e){}NET.atk=null;p.swing=.3;p.sw=1;
 netBc({t:'fx',k:'sp',id:SP.id,w:p.id,x:p.x,z:p.z,ry:p.ry})}
function netRemoteSuper(p,m){
 if(G.phase!=='play'||!p.alive||p.sup<100||p.suT>0||!SUPERS[m.wp])return;
 p.sup=0;p.suT=AWK_DUR;p.suWp=m.wp;p.wp=m.wp;p.dm=clampN(+m.dm||1,.1,20);p.inv=AWK_DUR+1.5;pushFx(p.x,p.z,3.2,'#ffffff')}
function netSuperRun(p){
 const wp=p.suWp;NET.atk=p;
 try{
  SUPERS[wp].run(p);
 }catch(e){}
 NET.atk=null;p.sw=1;
 netBc({t:'fx',k:'su',wp,w:p.id,x:p.x,z:p.z,ry:p.ry})}
function netRemoteTick(p,dt){
 p.sup=Math.min(100,p.sup);
 if(p.fuse>0)p.fuse-=dt;
 if(p.suT>0){p.suT-=dt;if(p.suT<=0)netSuperRun(p)}
 if(p.pulses>0){p.pulseT-=dt;if(p.pulseT<=0){p.pulseT=.28;p.pulses--;NET.atk=p;pushFx(p.x,p.z,4.2,'#8dffda');pushSlash(p.x,p.z,p.ry+p.pulses*1.7,3,1.4);for(const z of alive())if(Math.hypot(z.x-p.x,z.z-p.z)<4.2+ZDEF[z.type].scale*.4)hitZombie(z,14*p.dm*p.sd,5,p.x,p.z,.35);NET.atk=null}}
 if(p.sPulses>0){p.sPulseT-=dt;if(p.sPulseT<=0){p.sPulseT=.17;p.sPulses--}}}
// efek visual skill/super dari pemain lain (tanpa damage; damage dihitung host)
function netGuestFx(m){
 const q={x:+m.x||0,z:+m.z||0,ry:+m.ry||0,dm:1,sd:1,sM:1,hp:100,maxHp:100,inv:0,pulses:0,pulseT:0,sPulses:0,swing:0,combo:1,fuse:0,sup:0,y:0,wp:m.wp||'sword'};
 NET.vis=true;
 try{
  if(m.k==='dk'){q.rg=1;q.dm=1;q.wp='darkblade';dkSlamHit(q)}
  else if(m.k==='sh'){if(m.w!==NET.myId)rangedAtk(q,q.wp,clampN(m.c|0,1,3),q.ry,0,1,true)}
  else if(m.k==='sp'){const SP=SPECIALS.find(x=>x.id===m.id);if(SP){SP.run(q);if(q.pulses>0)NET.vp.push(q)}}
  else if(m.k==='su'){
   const col=(WEAPONS[q.wp]&&WEAPONS[q.wp].color)||'#c084fc';
   pushFx(q.x,q.z,13,col);pushFx(q.x,q.z,8,'#ffffff');G.shake=Math.max(G.shake,1.4);screenFlash();
   if(SUPERS[q.wp])SUPERS[q.wp].run(q)}
 }catch(e){}
 NET.vis=false}
function netSnap(){
 const zs=[];G.zombies.forEach((z,i)=>{if(!z.active)return;zs.push([i,ZT.indexOf(z.type),+z.x.toFixed(2),+z.z.toFixed(2),Math.round(z.hp),Math.round(z.maxHp),(z.dead?1:0)|(z.freeze>0?2:0)|(z.burn>0?4:0)|(z.stun>0?8:0),z.bi||0,z.wind>0?1:0,+(z.flash||0).toFixed(1)])});
 const P=G.P,ps=[['host',+P.x.toFixed(2),+P.z.toFixed(2),+P.ry.toFixed(2),P.moving?1:0,P.swing>0?1:0,P.combo|0,Math.round(P.hp),P.maxHp,P.down?0:1,selectedWeapon,Math.round(P.sup),Math.round(P.fuse>0?P.fuse:0)]];
 for(const p of NET.players.values())ps.push([p.id,+p.x.toFixed(2),+p.z.toFixed(2),+p.ry.toFixed(2),p.mv,p.sw,p.cb,Math.round(p.hp),p.maxHp,p.alive?1:0,p.wp,Math.round(p.sup),Math.round(p.fuse>0?p.fuse:0)]);
 return{t:'snap',zs,ps,room:G.room,kills:G.kills,rc:G.runCoins||0,cl:G.cleared?1:0,wb:+(G.waveBreak||0).toFixed(1),tm:+G.time.toFixed(1)}}
function netHostTick(dt){
 for(const p of NET.players.values()){p.inv-=dt;netRemoteTick(p,dt)}
 NET.snapT-=dt;if(NET.snapT>0)return;NET.snapT=1/12;netBc(netSnap())}
function netApplySnap(m){
 const wasCl=G.cleared;G.room=m.room;G.kills=m.kills;G.runCoins=m.rc;G.cleared=!!m.cl;G.waveBreak=m.wb;G.time=m.tm;
 if(!wasCl&&G.cleared){const wv=m.room+1;if(!(CFG.mode==='level'&&wv>=LEVEL_WAVES[CFG.level-1]))netOfferUpg(wv%5===0)}else if(wasCl&&!G.cleared)netUpgClose();
 const seen=new Set();
 for(const e of m.zs){const i=e[0],z=G.zombies[i];if(!z)continue;seen.add(i);const type=ZT[e[1]],fl=e[6];
  if(!z.active||z.type!==type||(z.dead&&!(fl&1))){
   Object.assign(z,{active:true,dead:false,type,x:e[2],z:e[3],vx:0,vz:0,hp:e[4],maxHp:e[5],dm:1,sm:1,sum:6,flash:0,stun:0,atkCd:1,wind:0,delay:0,dying:0,pop:0,freeze:0,burn:0,burnT:0,burnM:1,busy:false,chg:0,abW:0,cy:0,walk:0,bi:e[7]});
   if(type==='boss')setupBoss(z,m.room+1)}
  z.tx=e[2];z.tz=e[3];z.hp=e[4];z.maxHp=e[5];z.freeze=fl&2?1:0;z.burn=fl&4?1:0;z.stun=fl&8?1:0;z.wind=e[8]?.3:0;if(e[9]>z.flash)z.flash=e[9];
  if(fl&1&&!z.dead){z.dead=true;z.dying=.45}}
 G.zombies.forEach((z,i)=>{if(z.active&&!seen.has(i))z.active=false});
 const P=G.P;
 for(const e of m.ps){
  if(e[0]===NET.myId){P.hp=e[7];P.maxHp=e[8];P.down=!e[9];if(e[11]!=null&&!(G.net&&NET.suWait>0))P.sup=e[11];P.fuse=e[12]||0;continue}
  const r=NET.roster.find(q=>q.id===e[0])||{name:'Pemain',slot:1};
  NET.others.set(e[0],{fuse:e[12]||0,id:e[0],name:r.name,slot:r.slot,x:e[1],z:e[2],ry:e[3],mv:e[4],sw:e[5],cb:e[6],hp:e[7],maxHp:e[8],alive:!!e[9],wp:e[10]})}}
function netGuestMsg(m){
 if(!m||typeof m!=='object')return;
 if(m.t==='roster'){NET.roster=m.list;const me=m.list.find(q=>q.id===NET.myId);NET.slot=me?me.slot:1;netUi()}
 else if(m.t==='full'){netLeave();NET.status='Room penuh atau game sudah berjalan.';netUi()}
 else if(m.t==='start')netGuestStart(m);
 else if(m.t==='snap'){if(G.phase==='play'||G.phase==='pause')netApplySnap(m)}
 else if(m.t==='fx')netGuestFx(m);
 else if(m.t==='toast'){G.toast.text=m.m;G.toast.t=2.4}
 else if(m.t==='hurt'){const P=G.P;P.hp=m.hp;P.hurt=.3;P.inv=.7;const dx=P.x-m.fx,dz=P.z-m.fz,l=Math.hypot(dx,dz)||1;P.kx+=dx/l*6;P.kz+=dz/l*6;G.shake=Math.max(G.shake,.45);pushText(P.x,2.6,P.z,'-'+m.dmg,'#ff4d4d');if(m.dead){P.down=true;P.hp=0}}
 else if(m.t==='rev'){const P=G.P;P.down=false;P.hp=m.hp;pushFx(P.x,P.z,5,'#6bff9a')}
 else if(m.t==='end'){G.room=m.room;G.kills=m.kills;G.time=m.time;G.runCoins=m.rc;setPhase(m.p)}}
function netGuestStart(m){
 CFG.mode=m.mode;CFG.level=m.level;CFG.diff=m.diff;NET.starting=true;$('netP').style.display='none';closePanelsSafe();
 startRun();NET.starting=false;$('again').textContent='Main Lagi';
 const P=G.P;P.x=NET.slot*2-3;P.z=6.5;G.camSnap=true;G.net=1}
function closePanelsSafe(){try{closePanels()}catch(e){}}
function guestTick(dt){
 const P=G.P,k=G.keys;G.time+=dt;
 P.atkCd-=dt;P.comboT-=dt;P.dashT-=dt;P.dashCd-=dt;P.inv-=dt;P.hurt-=dt;P.swing-=dt;if(P.dkSlam>0)P.dkSlam-=dt;
 G.shake=Math.max(0,G.shake-dt*2.5);G.toast.t-=dt;
 let mx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+G.joy.x,mz=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)+G.joy.z;
 const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
 if(P.down){mx=mz=0;G.req.attack=G.req.dash=false;G.attackHeld=false}
 P.moving=ml>.15&&!P.down;const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),ox=mx;mx=ox*cy+mz*sy;mz=-ox*sy+mz*cy;
 if(G.req.dash&&!P.down&&!P.jump&&!P.aiming){const l=Math.hypot(mx,mz);if(l>.15){P.dx=mx/l;P.dz=mz/l}else{P.dx=Math.sin(P.ry);P.dz=Math.cos(P.ry)}P.dashT=.18;P.dashCd=0;P.inv=Math.max(P.inv,.4)}
 if((G.attackHeld||G.req.attack)&&P.atkCd<=0&&P.dashT<=0&&!P.down&&!P.jump&&!P.aiming){
  const t=nearestZ(P,selectedWeapon==='staff'||selectedWeapon==='bow'?70:5);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);
  P.combo=P.comboT>0?(P.combo%3)+1:1;const c=P.combo,w=currentWeapon();
  P.comboT=.9;P.atkCd=(c===3?.55:.27)*(P.fuse>0&&selectedWeapon==='dual'?FUSED:w).speed;const dkw=selectedWeapon==='darkblade',rw=!!FAM(selectedWeapon);P.swD=dkw?(c===3?.5:.3):.25;P.swing=P.swD;if(!(dkw&&c===3)&&!rw)pushSlash(P.x,P.z,P.ry,c,dkw?1.35:1);if(rw)rangedAtk(P,selectedWeapon,c,P.ry,0,P.rg*w.range,true);if(selectedWeapon==='dual'&&P.fuse>0)pushSlash(P.x,P.z,P.ry+Math.PI,c,1);if(dkw&&c===3)P.dkSlam=.36;
  if(!rw){P.kx+=Math.sin(P.ry)*4.5;P.kz+=Math.cos(P.ry)*4.5}
  netSend(NET.conn,{t:'atk',wp:selectedWeapon,c,ry:+P.ry.toFixed(2),dm:+(P.dm*w.damage).toFixed(2),rg:+(P.rg*w.range).toFixed(2)})}
 const SP=SPECIALS[G.special]||SPECIALS[0];P.spCd-=dt;NET.suWait-=dt;
 if(SP.aim){
  if(G.req.special&&P.spCd<=0&&!P.aiming&&!P.jump&&!P.down){P.aiming=true;P.aimX=Math.sin(P.ry);P.aimZ=Math.cos(P.ry)}
  if(P.aiming){const l=Math.hypot(mx,mz);if(l>.2){P.aimX=mx/l;P.aimZ=mz/l}mx=mz=0;P.moving=false;
   if(!G.spHeld||(P.aimT=(P.aimT||0)+dt)>3){P.aimT=0;G.spHeld=false;P.aiming=false;const [tx,tz]=aimTarget(P);P.ry=Math.atan2(P.aimX,P.aimZ);P.spCd=SP.cd*P.cd;P.jump={t:0,dur:.5,sx:P.x,sz:P.z,tx,tz};P.swing=.3;P.combo=3}}
 }else if(G.req.special&&P.spCd<=0&&!P.down){P.spCd=SP.cd*P.cd;P.swing=.3;P.combo=3;netSend(NET.conn,{t:'sp',id:SP.id,dm:+P.dm.toFixed(2),sd:+P.sd.toFixed(2)})}
 if(P.jump){const J=P.jump;J.t+=dt;const u=Math.min(1,J.t/J.dur);P.x=J.sx+(J.tx-J.sx)*u;P.z=J.sz+(J.tz-J.sz)*u;P.y=Math.sin(Math.PI*u)*3.6;P.inv=Math.max(P.inv,.2);mx=mz=0;P.moving=false;if(u>=1){P.jump=null;P.y=0;netSend(NET.conn,{t:'sp',id:'slam',dm:+P.dm.toFixed(2),sd:+P.sd.toFixed(2),x:+P.x.toFixed(2),z:+P.z.toFixed(2)})}}
 if(G.req.super&&P.sup>=100&&!P.down&&!P.jump&&NET.suWait<=0){
  const w=currentWeapon(),col=w.color||'#c084fc';NET.suWait=AWK_DUR+.5;P.inv=Math.max(P.inv,AWK_DUR+1);
  netSend(NET.conn,{t:'su',wp:selectedWeapon,dm:+P.dm.toFixed(2)});
  const ov=$('awk');ov.style.setProperty('--ac',col);$('awkName').textContent=SUPERS[selectedWeapon].name.toUpperCase();ov.classList.remove('on');void ov.offsetWidth;ov.classList.add('on');pushFx(P.x,P.z,3.2,col);G.shake=Math.max(G.shake,.4);
  setTimeout(()=>$('awk').classList.remove('on'),AWK_DUR*1000)}
 NET.vis=true;try{superFxTick(dt);poisTick(dt)}finally{NET.vis=false}
 for(let i=NET.vp.length-1;i>=0;i--){const q=NET.vp[i];q.pulseT-=dt;if(q.pulseT<=0){q.pulseT=.28;q.pulses--;pushFx(q.x,q.z,4.2,'#8dffda');pushSlash(q.x,q.z,q.ry+q.pulses*1.7,3,1.4)}if(q.pulses<=0)NET.vp.splice(i,1)}
 G.req.attack=G.req.dash=G.req.special=G.req.super=false;
 let vx=mx*6*P.sp,vz=mz*6*P.sp;
 if(P.dashT>0){vx=P.dx*20;vz=P.dz*20;P.ry=Math.atan2(P.dx,P.dz)}else if(cam.shiftLock){P.ry=cam.yaw+Math.PI}else if(P.moving&&P.swing<=0)P.ry=Math.atan2(mx,mz);
 const kd=Math.exp(-9*dt);P.kx*=kd;P.kz*=kd;P.x=clampN(P.x+(vx+P.kx)*dt,-HALF+1,HALF-1);P.z=clampN(P.z+(vz+P.kz)*dt,-HALF+1,HALF-1);
 for(const z of G.zombies){if(!z.active)continue;
  if(z.dead){z.dying-=dt;if(z.dying<=0)z.active=false;continue}
  const q=Math.min(1,dt*14),ox2=z.x,oz2=z.z;z.x+=(z.tx-z.x)*q;z.z+=(z.tz-z.z)*q;z.walk+=Math.hypot(z.x-ox2,z.z-oz2)*1.6;z.pop=Math.min(1,z.pop+dt*3);z.flash=Math.max(0,z.flash-dt*4)}
 for(const t of G.texts)if(t.active){t.t+=dt;if(t.t>.9)t.active=false}
 for(const f of G.fx)if(f.active){f.t+=dt;if(f.t>.45)f.active=false}
 for(const q of G.slashes)if(q.active){q.t+=dt;if(q.t>.32)q.active=false}
 for(const g of G.ghosts)if(g.active){g.t+=dt;if(g.t>.4)g.active=false}
 for(const b of G.bolts)if(b.active){b.t+=dt;if(b.t>.35)b.active=false}
 for(const b of G.beams)if(b.active){b.t+=dt;if(b.t>.45)b.active=false}
 NET.stT-=dt;if(NET.stT<=0){NET.stT=1/15;netSend(NET.conn,{t:'st',x:+P.x.toFixed(2),z:+P.z.toFixed(2),ry:+P.ry.toFixed(2),mv:P.moving?1:0,sw:P.swing>0?1:0,cb:P.combo|0,wp:selectedWeapon,mh:P.maxHp,ls:+P.ls.toFixed(3),sg:+P.sg.toFixed(2)})}}
// --- avatar pemain lain ---
function mkAvatar(slot,name){
 const o=blocky({skin:mat('#ffd2a8'),shirt:mat(NET_COLS[slot%5]),pants:mat('#2b2f55'),eyes:mat('#222222')});
 makeBlade(o.rig.handR,'#cfe8ff');
 const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');
 if(x){x.font='bold 34px Arial';x.textAlign='center';x.lineWidth=7;x.strokeStyle='#000';x.fillStyle='#fff';x.strokeText(name,128,44);x.fillText(name,128,44)}
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));sp.scale.set(3.4,.85,1);sp.position.y=3.5;o.g.add(sp);
 scene.add(o.g);return{o,x:0,z:0,ry:0,init:false,sw:0,psw:0}}
function netOthers(){return NET.role==='host'?[...NET.players.values()]:NET.role==='guest'?[...NET.others.values()]:[]}
function netRender(t,dt){
 const act=NET.role!=='off'&&(G.phase==='play'||G.phase==='pause'||G.phase==='over'||G.phase==='win'),list=act?netOthers():[],ids=new Set(list.map(p=>p.id));
 for(const [id,a] of NET.avatars)if(!ids.has(id)){scene.remove(a.o.g);NET.avatars.delete(id)}
 for(const p of list){
  let a=NET.avatars.get(p.id);if(!a){a=mkAvatar(p.slot,p.name);NET.avatars.set(p.id,a)}
  const k=a.init?Math.min(1,dt*12):1;a.init=true;a.x+=(p.x-a.x)*k;a.z+=(p.z-a.z)*k;a.ry=lerpAng(a.ry,p.ry,Math.min(1,dt*14));
  const o=a.o,r=o.rig;o.g.visible=true;o.g.position.set(a.x,0,a.z);o.g.rotation.y=a.ry;
  if(p.sw&&!a.psw)a.sw=.25;a.psw=p.sw;a.sw=Math.max(0,a.sw-dt);
  const w=p.mv?Math.sin(t*10)*.7:0;r.legL.rotation.x=w;r.legR.rotation.x=-w;r.armL.rotation.x=-w*.8;
  r.armR.rotation.x=a.sw>0?-.72-1.7*Math.sin(Math.PI*(1-a.sw/.25)):-.72+w*.6;bendArms(r,dt);
  o.g.rotation.x=p.alive===false?-1.4:0;o.g.position.y=p.alive===false?.35:0}
 NET.hudT-=dt;if(NET.hudT<=0){NET.hudT=.3;netHudUpdate()}}
function netHudUpdate(){
 const el=$('netHud'),on=NET.role!=='off'&&G.phase==='play';el.style.display=on?'flex':'none';if(!on)return;
 const P=G.P,rows=[{n:(NET.role==='host'?NET.hostName:NET.roster.find(q=>q.id===NET.myId)?.name)||'Kamu',hp:P.hp,mh:P.maxHp,ok:!P.down}];
 for(const p of netOthers())rows.push({n:p.name,hp:p.hp,mh:p.maxHp,ok:p.alive!==false});
 el.innerHTML=rows.map(r=>`<div class="nh${r.ok?'':' dn'}">${r.n.replace(/[<>&]/g,'')}<i style="width:${Math.max(0,r.hp/r.mh*100)|0}%"></i></div>`).join('')}
// --- koneksi & UI ---
function netLeave(){
 try{if(NET.conn)NET.conn.close()}catch(e){}
 try{for(const p of NET.players.values())p.conn&&p.conn.close()}catch(e){}
 try{if(NET.peer)NET.peer.destroy()}catch(e){}
 NET.peer=null;NET.conn=null;NET.role='off';NET.players.clear();NET.others.clear();NET.roster=[];NET.code='';NET.myId='';G.net=0;
 for(const a of NET.avatars.values())scene.remove(a.o.g);NET.avatars.clear();$('netHud').style.display='none';$('again').textContent='Main Lagi';netUi()}
function netHost(){
 netLeave();NET.status='Menyiapkan room…';netUi();NET.hostName=netName();
 netLoadLib(()=>{
  const mk=()=>{const code=Array.from({length:5},()=>NET_CH[Math.floor(Math.random()*NET_CH.length)]).join(''),peer=new Peer('zinv-'+code,NET_ICE);NET.peer=peer;
   peer.on('open',()=>{NET.role='host';NET.code=code;NET.myId='host';NET.status='';netRoster()});
   peer.on('connection',netHostConn);
   peer.on('error',e=>{if(e&&e.type==='unavailable-id'){try{peer.destroy()}catch(x){}mk()}else{netLeave();NET.status='Gagal membuat room ('+((e&&e.type)||'error')+')';netUi()}})};
  mk()},()=>{NET.status='Tidak bisa memuat PeerJS. Periksa internet.';netUi()})}
function netJoin(){
 const code=($('netCode').value||'').trim().toUpperCase();if(code.length<4){NET.status='Masukkan kode room.';netUi();return}
 netLeave();NET.status='Menghubungkan…';netUi();
 netLoadLib(()=>{
  const peer=new Peer(undefined,NET_ICE);NET.peer=peer;let done=false;
  const fail=t=>{if(done)return;done=true;netLeave();NET.status=t;netUi()};
  const to=setTimeout(()=>fail('Room tidak ditemukan / koneksi gagal.'),12000);
  peer.on('error',e=>fail(e&&e.type==='peer-unavailable'?'Room tidak ditemukan.':'Koneksi gagal ('+((e&&e.type)||'error')+')'));
  peer.on('open',id=>{
   const c=peer.connect('zinv-'+code,{reliable:true});
   c.on('open',()=>{done=true;clearTimeout(to);NET.role='guest';NET.conn=c;NET.myId=id;NET.status='';netSend(c,{t:'hello',name:netName(),mh:G.P.maxHp});netUi()});
   c.on('data',netGuestMsg);
   c.on('close',()=>{if(NET.role==='guest'){const ing=G.phase==='play'||G.phase==='pause';netLeave();NET.status='Terputus dari host.';netUi();if(ing){enterLobby();toast('Terputus dari host')}}})})
 },()=>{NET.status='Tidak bisa memuat PeerJS. Periksa internet.';netUi()})}
function netHostStart(again){
 if(NET.role!=='host')return;
 if(!again){const v=$('netMode').value;CFG.diff=$('netDiff').value;if(v==='inf'){CFG.mode='infinity'}else{CFG.mode='level';CFG.level=+v}}
 for(const p of NET.players.values()){p.hp=p.maxHp;p.alive=true;p.inv=0;p.x=p.slot*2-3;p.z=6.5}
 netBc({t:'start',mode:CFG.mode,level:CFG.level,diff:CFG.diff});
 $('netP').style.display='none';closePanelsSafe();startRun();G.net=1}
function netUi(){
 const role=NET.role,inRoom=role!=='off';
 $('netIdle').style.display=inRoom?'none':'block';$('netRoom').style.display=inRoom?'block':'none';
 $('netCodeShow').textContent=role==='host'?NET.code:'';$('netHostCtl').style.display=role==='host'?'block':'none';
 $('netList').innerHTML=NET.roster.map(p=>`<li><b style="color:${NET_COLS[p.slot%5]}">●</b> ${String(p.name).replace(/[<>&]/g,'')}${p.slot===0?' (host)':''}${p.id===NET.myId?' · kamu':''}</li>`).join('');
 $('netStart').disabled=role!=='host';
 $('netWait').textContent=role==='host'?(NET.players.size<1?'Bagikan kode ini ke temanmu (maks 5 pemain), atau langsung Mulai Main sendiri.':'Siap! Tekan Mulai Main.'):role==='guest'?'Menunggu host memulai game…':'';
 $('netMsg').textContent=NET.status||''}
function netOpen(){
 try{$('netName').value=localStorage.getItem('zi_nn')||('Pemain'+(100+Math.floor(Math.random()*900)))}catch(e){}
 const m=$('netMode');if(!m.options.length){const o=document.createElement('option');o.value='inf';o.textContent='Infinity';m.appendChild(o);for(let i=1;i<=maxLv();i++){const q=document.createElement('option');q.value=i;q.textContent='Level '+i;m.appendChild(q)}const d=$('netDiff');Object.keys(DIFF).forEach(k=>{const q=document.createElement('option');q.value=k;q.textContent=DIFF[k].name;d.appendChild(q)});d.value=CFG.diff}
 $('netMode').value=CFG.mode==='level'?String(CFG.level):'inf';$('netDiff').value=CFG.diff;
 netUi();lobbyBusy=true;syncLock();G.joy.x=G.joy.z=0;$('netP').style.display='grid'}
$('netHost').onclick=()=>{try{localStorage.setItem('zi_nn',netName())}catch(e){}netHost()};$('netJoin').onclick=()=>{try{localStorage.setItem('zi_nn',netName())}catch(e){}netJoin()};
$('netStart').onclick=()=>netHostStart(false);$('netClose').onclick=()=>{netLeave();$('netP').style.display='none';closePanelsSafe()};
$('netCode').addEventListener('keydown',e=>{if(e.key==='Enter')$('netJoin').onclick()});
function enterLobby(){
 if(NET.role!=='off')netLeave();
 G.cut=null;$('cut').classList.remove('on');$('cutFade').classList.remove('fade');pl.g.visible=true;pl.g.rotation.x=0;setWorld('city');
 G.P=mkP();G.P.x=LX;G.P.z=8;G.P.ry=Math.PI;
 G.zombies.forEach(z=>{z.active=false});G.texts.forEach(t=>{t.active=false});G.fx.forEach(f=>{f.active=false});G.slashes.forEach(q=>{q.active=false});
 G.cleared=false;resetDrop();G.camSnap=true;lobbyPT=0;closePanels();G.joy.x=G.joy.z=0;G.attackHeld=false;setPhase('lobby');
}
function lobbyUpdate(){} // lobi sekarang menu 2D, tidak ada dunia 3D lagi
function doAct(){if(G.phase!=='lobby'||lobbyBusy)return;if(lobbyAct==='shop')openShop();else if(lobbyAct==='ability')openAbility();else if(lobbyAct==='board'||lobbyAct==='portal')openMission()}
function openShop(){lobbyBusy=true;syncLock();G.joy.x=G.joy.z=0;renderShop();$('shopP').style.display='grid'}
function renderLobby(){
 const w=currentWeapon(),sp=SPECIALS[abilityIdx()],su=SUPERS[selectedWeapon];
 $('hubCoin').textContent=SAVE.coins;
 if(!hubR)$('hubArt').innerHTML=weaponSvg(selectedWeapon);$('hubArt').style.setProperty('--c',w.color);
 $('hubW').textContent=w.name;$('hubS').textContent=su.name+' \u2014 '+su.desc;$('hubA').textContent=sp.name+' \u2014 '+sp.desc;
 $('hubCfg').textContent=(CFG.mode==='level'?'Level '+Math.min(CFG.level,maxLv()):'Infinity')+' \u00b7 '+DIFF[CFG.diff].name+' \u00b7 ketuk untuk mengubah';
 $('hubFoot').textContent='Rekor wave: '+(SAVE.best||0)+' \u00b7 Level terbuka: '+maxLv()+'/'+VIS();
}
function openAbility(){lobbyBusy=true;syncLock();G.joy.x=G.joy.z=0;renderAbility();$('abilityP').style.display='grid'}
function startFromBoard(){if(CFG.mode==='level'&&CFG.level>maxLv())CFG.level=maxLv();save();closePanels();if(wantOnline){netOpen();return}startRun()}
function openMission(){lobbyBusy=true;syncLock();G.joy.x=G.joy.z=0;renderMission();$('missionP').style.display='grid'}
function renderShop(){
 $('coinN').textContent=SAVE.coins;const L=$('shopList');L.innerHTML='';
 Object.keys(WEAPONS).forEach(id=>{
  const w=WEAPONS[id],own=SAVE.owned.includes(id),eq=selectedWeapon===id,d=document.createElement('div');d.className='wcard';
  if(Object.values(LEVEL_REWARD).includes(id)&&!own)return; // pedang hadiah level: tidak dijual, baru muncul di sini (untuk dipakai) setelah didapat
  d.innerHTML=`<div class="wi">${weaponSvg(id)}</div><div><b>${w.name}</b><small>Damage ${w.damage}\u00d7 \u00b7 Jangkauan ${w.range}\u00d7 \u00b7 Kecepatan ${(1/w.speed).toFixed(2)}\u00d7</small><small class="su">\u26a1 Super: ${SUPERS[id].name} \u2014 ${SUPERS[id].desc}</small>${PASSIVE[id]?'<small class="su">\ud83d\udd25 Pasif: '+PASSIVE[id]+'</small>':''}</div>`;
  const b=document.createElement('button');b.className='sm';
  if(eq){b.textContent='Dipakai';b.disabled=true}
  else if(own){b.textContent='Pakai';b.onclick=()=>{selectedWeapon=id;SAVE.weapon=id;save();renderShop()}}
  else if(PRICE[id]==null){b.textContent='Hanya dari kode';b.disabled=true}
  else{b.textContent='Beli \ud83e\ude99'+PRICE[id];b.disabled=SAVE.coins<PRICE[id];b.onclick=()=>{if(SAVE.coins>=PRICE[id]){SAVE.coins-=PRICE[id];SAVE.owned.push(id);selectedWeapon=id;SAVE.weapon=id;save();renderShop()}}}
  d.appendChild(b);L.appendChild(d)});
}
