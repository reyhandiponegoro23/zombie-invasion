// Awakening, suara, akun, lobi karakter, tombol instal PWA
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
// ===== Awakening: cutscene super (waktu berhenti, aura, zoom kamera, banner nama super) =====
const AWK_DUR=1.45;
function startAwaken(P){
 const w=currentWeapon(),col=w.color||'#c084fc';
 G.awk={t:0,dur:AWK_DUR,col,name:SUPERS[selectedWeapon].name,rings:0};if(NET.role!=='off')P.inv=Math.max(P.inv,AWK_DUR+.6);
 G.req.super=G.req.attack=G.req.dash=G.req.special=false;G.attackHeld=false;P.kx=P.kz=0;P.aiming=false;
 const ov=$('awk');ov.style.setProperty('--ac',col);$('awkName').textContent=G.awk.name.toUpperCase();
 ov.classList.remove('on');void ov.offsetWidth;ov.classList.add('on');
 pushFx(P.x,P.z,3.2,col);G.shake=Math.max(G.shake,.4);
}
function awakenTick(dt){
 const a=G.awk,P=G.P,R=Math.random;a.t+=dt;
 const k=Math.min(1,a.t/a.dur);
 // aura naik berputar mengelilingi karakter
 for(let i=0;i<(4+Math.round(k*6));i++){const an=R()*6.283,r=.6+R()*.7;
  emitP(P.x+Math.cos(an)*r,.1+R()*.5,P.z+Math.sin(an)*r,Math.cos(an+1.57)*1.6,4+R()*6+k*4,Math.sin(an+1.57)*1.6,.6+R()*.5,.14+R()*.2,R()<.55?a.col:R()<.5?'#ffffff':'#ffe9a0',0)}
 // puing & percikan terseret ke atas
 if(R()<.5)emitP(P.x+(R()-.5)*5,.1,P.z+(R()-.5)*5,0,3+R()*5,0,.9,.18+R()*.2,'#b8b8c8',0);
 // cincin kejut berulang di tanah
 if(a.t>=a.rings*.36){pushFx(P.x,P.z,3+a.rings*1.8,a.rings%2?'#ffffff':a.col);a.rings++}
 G.shake=Math.max(G.shake,.25+.6*k);
 // dilepas
 if(a.t>=a.dur){
  G.awk=null;$('awk').classList.remove('on');
  const fl=$('awkFlash');fl.style.setProperty('--ac',a.col);fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');
  P.sup=0;pushFx(P.x,P.z,13,a.col);pushFx(P.x,P.z,8,'#ffffff');
  burst(P.x,1.2,P.z,40,[a.col,'#ffffff','#ffe9a0'],9,6,.28,.9,6);
  SUPERS[selectedWeapon].run(P);G.shake=Math.max(G.shake,1.9);if(NET.role==='host')netBc({t:'fx',k:'su',wp:selectedWeapon,w:'host',x:P.x,z:P.z,ry:P.ry});
 }
}
// ===== Suara & efek (semua disintesis lewat WebAudio, tanpa file audio) =====
const AU=(()=>{
 let ctx=null,master,sfxG,musG,nbuf,mus={mode:'',step:0,next:0};
 const last={},tkOk=(k,ms)=>{const n=performance.now();if(n-(last[k]||-1e9)<ms)return false;last[k]=n;return true};
 function init(){
  if(ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{ctx=new C()}catch(e){ctx=null;return}
  master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination);
  sfxG=ctx.createGain();sfxG.gain.value=1;sfxG.connect(master);
  musG=ctx.createGain();musG.gain.value=.5;musG.connect(master);
  const len=ctx.sampleRate|0;nbuf=ctx.createBuffer(1,len,ctx.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 }
 function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})}
 const sfxOn=()=>!!ctx&&SAVE.snd.mode<2&&ctx.state==='running';
 const musOn=()=>!!ctx&&SAVE.snd.mode<1&&ctx.state==='running';
 function tone(f,dur,type,vol,slide,t0,dest,lp){
  const t=ctx.currentTime+(t0||0),o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=o;if(lp){const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);n=fl}
  n.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+.03);
 }
 function noise(dur,vol,f1,f2,type,t0,dest){
  const t=ctx.currentTime+(t0||0),s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=nbuf;fl.type=type||'bandpass';fl.frequency.setValueAtTime(f1,t);if(f2)fl.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);fl.Q.value=1.1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(dest||sfxG);s.start(t);s.stop(t+dur+.03);
 }
 const SUPER_BASE=[196,262,110,330,294,174,392];
 const S={
  ui(){tone(660,.07,'square',.07,1.5)},
  swing(c){noise(.12,.2,1500+c*600,450+c*80);tone(180+c*70,.09,'triangle',.09,.5)},
  hit(){noise(.07,.26,900,200,'lowpass');tone(130,.09,'square',.12,.5)},
  kill(){tone(320,.14,'square',.1,.4);tone(180,.2,'sawtooth',.07,.4,.04)},
  big(){tone(70,.55,'sine',.5,.4);noise(.55,.38,600,80,'lowpass')},
  hurt(){tone(260,.28,'sawtooth',.2,.35);noise(.16,.18,500,150,'lowpass')},
  dash(){noise(.18,.18,500,3200)},
  special(i){const b=240+(i%6)*35;tone(b,.4,'sawtooth',.13,2.4);tone(b/2,.45,'square',.09,.5);noise(.32,.18,400,2600)},
  super(w){const b=SUPER_BASE[w%7]||200;tone(b/2,.9,'sine',.55,.35);noise(.8,.34,700,70,'lowpass');tone(b,.7,'sawtooth',.12,3,.03,undefined,2500);[1,1.25,1.5,2].forEach((r,i)=>tone(b*2*r,.5,'triangle',.08,1,.18+i*.07))},
  awaken(){tone(80,1.4,'sawtooth',.15,6,0,undefined,1100);noise(1.35,.22,200,5200);[0,.36,.72,1.08].forEach(d=>tone(55,.32,'sine',.4,.5,d))},
  ready(){tone(880,.1,'triangle',.12);tone(1320,.18,'triangle',.12,1,.09)},
  clear(){[523,659,784,1047].forEach((f,i)=>tone(f,.24,'triangle',.15,1,i*.09))},
  pick(){tone(880,.1,'square',.09);tone(1320,.14,'square',.09,1,.08)},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.34,'triangle',.17,1,i*.12))},
  over(){[392,330,262,196].forEach((f,i)=>tone(f,.4,'sawtooth',.13,.9,i*.2,undefined,900))},
  frost(){tone(60,.7,'sine',.6,.4);noise(.25,.45,1200,300,'lowpass');noise(.9,.3,6000,1800,'highpass',.04);[1568,2093,2637,3136].forEach((f,i)=>tone(f,.45,'triangle',.07,.8,.1+i*.06))},
  flameSuper(){noise(1.2,.4,300,2200,'bandpass');tone(80,1,'sawtooth',.2,.35,0,undefined,600);tone(160,.9,'sawtooth',.1,2,.1,undefined,1500);noise(.6,.35,900,120,'lowpass',.15)},
  splash(){noise(.9,.5,4000,250,'lowpass');tone(180,.5,'sine',.35,.3);noise(.5,.25,6000,1500,'highpass',.05)},
  wave(){noise(2.4,.2,300,900,'lowpass');noise(2.0,.12,1200,400,'bandpass',.3)},
  shove(){tone(90,.35,'square',.45,.4);noise(.25,.35,900,90,'lowpass');tone(500,.1,'sawtooth',.1,.5,.02)},
  buy(){tone(988,.08,'square',.09);tone(1319,.08,'square',.09,1,.07);tone(1760,.18,'square',.09,1,.14)}
 };
 const TK={hit:45,kill:55,swing:60,hurt:120,dash:100};
 function play(n,a){if(!sfxOn())return;if(TK[n]&&!tkOk(n,TK[n]))return;try{S[n](a)}catch(e){}}
 // musik: loop prosedural sederhana (A minor)
 const ROOT=[55,55,65.41,49],ARP=[220,261.63,329.63,392,329.63,261.63];
 function musicStep(m,i,t){
  const dt=t-ctx.currentTime,dest=musG;
  if(m==='calm'){const f=ARP[i%ARP.length];tone(f,.9,'sine',.05,1,dt,dest);if(i%4===0)tone(ROOT[(i>>2)%4]*2,2,'sine',.05,1,dt,dest);return}
  const bar=(i>>3)%4,b=m==='boss'?[55,58.27,55,51.91][bar]:ROOT[bar];
  if(i%2===0)tone(b,.22,'sawtooth',.11,.8,dt,dest,m==='boss'?500:380);
  if(i%2===1)noise(.04,.06,7000,0,'highpass',dt,dest);
  if(i%4===0)tone(90,.14,'sine',.22,.4,dt,dest);
  if(i%8===4)noise(.1,.09,1800,0,'bandpass',dt,dest);
  tone(ARP[(i+bar)%ARP.length]*(m==='boss'?1:2),.12,'triangle',.045,1,dt,dest);
 }
 const mode=()=>{const p=G.phase;if(p==='play')return((G.room+1)%5===0)?'boss':'fight';if(p==='menu'||p==='lobby'||p==='upgrade')return'calm';return''};
 function tick(){
  if(!ctx)return;
  if(ctx.state!=='running'||!musOn()){mus.mode='';return}
  const m=mode();if(m!==mus.mode){mus.mode=m;mus.step=0;mus.next=ctx.currentTime+.05}
  if(!m)return;
  const sd=m==='calm'?.55:m==='boss'?.17:.21;
  while(mus.next<ctx.currentTime+.3){musicStep(m,mus.step,mus.next);mus.next+=sd;mus.step++}
 }
 setInterval(tick,80);
 const labels=['🔊 Suara: Semua','🎵 Efek saja','🔇 Suara mati'];
 function refresh(){['sndHub','sndPause'].forEach(id=>{const e=$(id);if(e)e.textContent=labels[SAVE.snd.mode]})}
 function cycle(){unlock();SAVE.snd.mode=(SAVE.snd.mode+1)%3;save();refresh();play('ui')}
 refresh();
 return{play,unlock,cycle,refresh,ready:()=>!!ctx};
})();
const gfxLab=()=>{$('gfxPause').textContent=SAVE.gfx==='low'?'Grafik: Ringan':'Grafik: Tinggi';$('vibPause').textContent=SAVE.vib===0?'Getar: Mati':'Getar: Nyala'};
$('gfxPause').onclick=()=>{SAVE.gfx=SAVE.gfx==='low'?'high':'low';save();renderer.setPixelRatio(SAVE.gfx==='low'?1:Math.min(devicePixelRatio,2));resize();gfxLab()};
$('vibPause').onclick=()=>{SAVE.vib=SAVE.vib===0?1:0;save();if(SAVE.vib!==0)try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}gfxLab()};gfxLab();
$('sndHub').onclick=AU.cycle;$('sndPause').onclick=AU.cycle;
document.addEventListener('pointerdown',e=>{AU.unlock();if(e.target&&e.target.closest&&e.target.closest('button'))AU.play('ui')},true);
addEventListener('keydown',e=>{AU.unlock();if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;if(e.code==='KeyM')AU.cycle()});
// efek layar: kilat merah saat terkena, vinyet berdenyut saat HP rendah
const vig=$('vig');
function vigHit(){vig.classList.remove('hit');void vig.offsetWidth;vig.classList.add('hit');setTimeout(()=>vig.classList.remove('hit'),520)}
const weaponIdx=()=>Object.keys(WEAPONS).indexOf(selectedWeapon);
// bungkus fungsi inti supaya suara menempel tanpa mengubah logika game
{const _hz=hitZombie;hitZombie=function(z,dmg,kb,sx,sz,stun,quiet){const r=_hz.apply(this,arguments);if(quiet!==1)AU.play('hit');return r}}
{const _hp=hurtPlayer;hurtPlayer=function(){const before=G.P.hp;const r=_hp.apply(this,arguments);if(G.P.hp<before){AU.play('hurt');vigHit()}return r}}
{const _sp=setPhase;setPhase=function(p){const old=G.phase;const r=_sp.apply(this,arguments);
  if(p==='win')AU.play('win');else if(p==='over')AU.play('over');
  if(p!=='play')vig.classList.remove('low');
  AU.refresh();return r}}
{const _pk=pick;pick=function(){AU.play('pick');return _pk.apply(this,arguments)}}
{const _up=update;update=function(dt){
  if(G.phase!=='play')return _up.apply(this,arguments);
  const P=G.P,b={atk:P.atkCd,dash:P.dashT,sp:P.spCd,sup:P.sup,kills:G.kills,cl:G.cleared,aw:!!G.awk};
  const r=_up.apply(this,arguments);
  if(G.phase!=='play')return r;
  const Q=G.P;
  if(Q.atkCd>b.atk+.05)AU.play('swing',Q.combo||1);
  if(Q.dashT>0&&b.dash<=0)AU.play('dash');
  if(Q.spCd>b.sp+.5)AU.play('special',G.special);
  if(!b.aw&&G.awk)AU.play('awaken');
  if(b.sup>=100&&Q.sup<50){AU.play('super',weaponIdx())}
  else if(b.sup<100&&Q.sup>=100)AU.play('ready');
  const dk=G.kills-b.kills;if(dk>=4)AU.play('big');else if(dk>0)AU.play('kill');
  if(!b.cl&&G.cleared)AU.play('clear');
  vig.classList.toggle('low',Q.hp/Q.maxHp<.3&&Q.hp>0);
  return r}}
// ===== Akun: daftar / masuk / keluar / Kode Simpan =====
const accList=()=>{try{return JSON.parse(lsGet(ACC_KEY)||'{}')||{}}catch(e){return{}}};
const accName=()=>isAcc?((accList()[PROFILE]||{}).name||PROFILE):'Tamu';
async function hashPw(pw,salt){
 try{if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){}
 let h=2166136261;const t=salt+':'+pw;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return'f'+(h>>>0).toString(16);
}
let accTab='login',accForced=false;
function accSetTab(t){accTab=t;[...$('accTabs').querySelectorAll('button')].forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 $('accGo').textContent=t==='login'?'Masuk':'Buat Akun';$('accPw').autocomplete=t==='login'?'current-password':'new-password';
 $('accMoveWrap').style.display=(t==='new'&&lsGet(GUEST_KEY))?'flex':'none';$('accMsg').textContent='';$('accMsg').className='amsg'}
const accMsg=(id,t,ok)=>{const e=$(id);e.textContent=t;e.className='amsg'+(ok?' ok':'')};
function openAcc(forced){
 accForced=!!forced;$('accP').style.display='grid';$('accX').style.display=forced?'none':'block';
 $('accIn').style.display=isAcc?'none':'grid';$('accOut').style.display=isAcc?'grid':'none';
 $('accTitle').textContent=isAcc?'Akun':'Masuk ke Akun';
 if(isAcc)$('accWho').textContent=accName();else{accSetTab('login');$('accGuest').textContent=PROFILE==='@guest'?'Tetap sebagai tamu':'Main sebagai tamu';$('accName').value='';$('accPw').value=''}
 $('accCode').value='';accMsg('accMsg2','');
}
function closeAcc(){if(!accForced||PROFILE)$('accP').style.display='none'}
async function accSubmit(){
 const raw=$('accName').value.trim(),pw=$('accPw').value,key=raw.toLowerCase(),L=accList();
 if(!/^[A-Za-z0-9_]{3,16}$/.test(raw))return accMsg('accMsg','Nama pengguna harus 3–16 karakter: huruf, angka, atau _');
 if(pw.length<4)return accMsg('accMsg','Kata sandi minimal 4 karakter');
 if(accTab==='new'){
  if(L[key])return accMsg('accMsg','Nama itu sudah dipakai di perangkat ini');
  const salt=Math.random().toString(36).slice(2,10);
  L[key]={name:raw,salt,hash:await hashPw(pw,salt),created:Date.now()};lsSet(ACC_KEY,JSON.stringify(L));
  if($('accMove').checked&&lsGet(GUEST_KEY))lsSet('zi_save_v2_'+key,lsGet(GUEST_KEY));
 }else{
  const a=L[key];if(!a||a.hash!==await hashPw(pw,a.salt))return accMsg('accMsg','Nama pengguna atau kata sandi salah');
 }
 lsSet(CUR_KEY,key);accMsg('accMsg','Berhasil! Memuat...',true);setTimeout(()=>location.reload(),250);
}
function saveCode(){const j=JSON.stringify({coins:SAVE.coins,owned:SAVE.owned,weapon:SAVE.weapon,best:SAVE.best,lvlDone:SAVE.lvlDone,isle:SAVE.isle,abOwned:SAVE.abOwned,ability:SAVE.ability,snd:SAVE.snd,st:SAVE.st,ach:SAVE.ach,achC:SAVE.achC});return'ZI1.'+btoa(unescape(encodeURIComponent(j)))}
function importCode(code){
 try{
  if(!code.startsWith('ZI1.'))throw 0;const d=JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
  const num=(v,max)=>Math.max(0,Math.min(max,Math.floor(+v||0)));
  if(d.st&&typeof d.st==='object'){for(const k of Object.keys(SAVE.st))SAVE.st[k]=Math.max(SAVE.st[k]||0,num(d.st[k],1e9))}
  const okIds=new Set(ACH_T.map(achId));if(Array.isArray(d.ach))SAVE.ach=Array.from(new Set([...SAVE.ach,...d.ach.filter(x=>okIds.has(x))]));if(Array.isArray(d.achC))SAVE.achC=Array.from(new Set([...SAVE.achC,...d.achC.filter(x=>okIds.has(x))]));
  SAVE.coins=num(d.coins,1e9);SAVE.best=num(d.best,1e6);SAVE.lvlDone=num(d.lvlDone,LEVEL_WAVES.length);SAVE.isle=d.isle?1:0;
  SAVE.owned=Array.from(new Set(['sword',...(d.owned||[]).filter(x=>WEAPONS[x])]));SAVE.weapon=SAVE.owned.includes(d.weapon)?d.weapon:'sword';
  SAVE.abOwned=Array.from(new Set(['whirl',...(d.abOwned||[]).filter(x=>SPECIALS.some(sp=>sp.id===x))]));SAVE.ability=SAVE.abOwned.includes(d.ability)?d.ability:'whirl';
  if(d.snd&&typeof d.snd.mode==='number')SAVE.snd={mode:num(d.snd.mode,2)};
  save();return true;
 }catch(e){return false}
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=$('accCode');a.value=t;a.select();try{return document.execCommand('copy')}catch(e2){return false}}}
$('accTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)accSetTab(b.dataset.t)});
$('accGo').onclick=accSubmit;
$('accPw').addEventListener('keydown',e=>{if(e.key==='Enter')accSubmit()});
$('accGuest').onclick=()=>{if(PROFILE==='@guest'){closeAcc();return}if(isAcc)return;lsSet(CUR_KEY,'@guest');location.reload()};
$('accX').onclick=closeAcc;
$('accOutBtn').onclick=()=>{lsSet(CUR_KEY,'');location.reload()};
$('accCopy').onclick=async()=>{const ok=await copyText(saveCode());accMsg('accMsg2',ok?'Kode Simpan disalin! Simpan di tempat aman.':'Salin manual dari kotak di bawah.',ok);if(!ok)$('accCode').value=saveCode()};
$('accImport').onclick=()=>{if(importCode($('accCode').value.trim())){accMsg('accMsg2','Berhasil diimpor! Memuat...',true);setTimeout(()=>location.reload(),300)}else accMsg('accMsg2','Kode tidak valid')};
$('accHub').onclick=()=>openAcc(false);$('accChip').onclick=()=>openAcc(false);
{const lbl='👤 '+accName()+(isAcc?'':' · buat akun');$('accHub').textContent=lbl;$('accChip').textContent=lbl}
if(!PROFILE)openAcc(true);
// papan nama di atas karakter (seperti Roblox)
const ntag=document.createElement('div');ntag.className='ntag';ntag.style.display='none';document.body.appendChild(ntag);ntag.textContent=accName();
const ntV=new THREE.Vector3();
function nameTag(){
 $('awk').style.visibility=G.phase==='play'?'visible':'hidden';
 const on=G.phase==='play'||G.phase==='pause'||G.phase==='upgrade';
 if(!on){ntag.style.display='none';return}
 const P=G.P;ntV.set(P.x,(P.y||0)+3.1,P.z).project(camera);
 const vis=ntV.z<1&&ntV.z>-1&&cam.dist>1.85;ntag.style.display=vis?'block':'none';
 if(vis){ntag.style.left=((ntV.x*.5+.5)*innerWidth)+'px';ntag.style.top=((-ntV.y*.5+.5)*innerHeight)+'px'}
}
// ===== Lobi: karakter 3D memegang pedang (kanvas kecil dengan renderer sendiri) =====
let hubR=null,hubW=0,hubH=0;
const cam2=new THREE.PerspectiveCamera(32,1,.1,80);
const hubPad=new THREE.Group();hubPad.visible=false;scene.add(hubPad);
{const base=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.8,.14,36),new THREE.MeshLambertMaterial({color:'#1b1730'}));base.position.y=-.07;hubPad.add(base);
 const ringM=new THREE.MeshBasicMaterial({color:'#8d4dff'}),ring=new THREE.Mesh(new THREE.RingGeometry(1.45,1.62,48),ringM);ring.rotation.x=-Math.PI/2;ring.position.y=.01;hubPad.add(ring);hubPad.userData.ringM=ringM}
try{
 const cv=document.createElement('canvas');hubR=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
 hubR.setClearColor(0x000000,0);hubR.outputEncoding=THREE.sRGBEncoding;hubR.toneMapping=THREE.ACESFilmicToneMapping;hubR.toneMappingExposure=.95;
 $('hubArt').appendChild(cv);
}catch(e){hubR=null}   // tanpa WebGL: tetap memakai gambar 2D
function hubPose(t){
 if(G.phase!=='lobby'||!hubR)return;
 const P=G.P,c=t%3.4;
 P.ry=t*.6;P.moving=false;P.dashT=0;P.hurt=0;P.inv=0;P.jump=null;P.y=0;
 if(c<.45){P.swing=.25*(1-c/.45);P.combo=1+(Math.floor(t/3.4)%3)}else P.swing=0;
}
function hubRender(){
 if(G.phase!=='lobby'||!hubR)return;
 const el=$('hubArt'),w=el.clientWidth|0,h=el.clientHeight|0;if(w<20||h<20)return;
 if(w!==hubW||h!==hubH){hubW=w;hubH=h;hubR.setPixelRatio(Math.min(window.devicePixelRatio||1,2));hubR.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix()}
 const P=G.P;cam2.position.set(P.x,1.55,P.z+6.6);cam2.lookAt(P.x,1.2,P.z);
 hubPad.position.set(P.x,0,P.z);hubPad.userData.ringM.color.set(currentWeapon().color);hubPad.visible=true;
 const bg=scene.background,fg=scene.fog;scene.background=null;scene.fog=null;
 try{hubR.render(scene,cam2)}finally{scene.background=bg;scene.fog=fg;hubPad.visible=false}
}
// ===== Tombol instal (PWA) =====
let deferredInstall=null;
const isStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true}catch(e){return false}};
function refreshInstall(){$('installBtn').style.display=isStandalone()?'none':'block'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;refreshInstall()});
addEventListener('appinstalled',()=>{deferredInstall=null;$('installMsg').style.display='none';refreshInstall();toast('Game terpasang di perangkatmu!')});
$('installBtn').onclick=async()=>{
 const m=$('installMsg');
 if(deferredInstall){const d=deferredInstall;deferredInstall=null;try{d.prompt();await d.userChoice}catch(e){}refreshInstall();return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 m.textContent=ios?'iPhone/iPad: ketuk tombol Bagikan (kotak dengan panah ke atas) di Safari, lalu pilih "Tambah ke Layar Utama".':'Buka menu browser (⋮ atau …), lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama". Game harus dibuka lewat alamat https (bukan file).';
 m.style.display='block';
};
refreshInstall();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})});
