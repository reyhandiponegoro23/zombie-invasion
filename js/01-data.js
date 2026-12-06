// Data game: zombie, bos, senjata, super, ability
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
const $=id=>document.getElementById(id);
const HALF=30,ROOMS=3,MAX_Z=30;
const ZDEF={
 normal:{hp:65,speed:2.35,dmg:11,skin:'#7ed957',shirt:'#ff7eb6',scale:1,kbRes:0},
 runner:{hp:38,speed:4.65,dmg:9,skin:'#ffd24d',shirt:'#ff8a3d',scale:.85,kbRes:0},
 tank:{hp:220,speed:1.55,dmg:21,skin:'#b18cff',shirt:'#5b6bff',scale:1.55,kbRes:.6},
 brute:{hp:380,speed:1.3,dmg:29,skin:'#ff7b36',shirt:'#71351f',scale:1.85,kbRes:.78},
 toxic:{hp:155,speed:2.75,dmg:17,skin:'#75f04b',shirt:'#285d35',scale:1.18,kbRes:.2},
 phantom:{hp:135,speed:3.65,dmg:23,skin:'#65dfff',shirt:'#293d80',scale:1.05,kbRes:.35},
 boss:{hp:780,speed:2.05,dmg:30,skin:'#ff5a5a',shirt:'#2b2b4a',scale:2.4,kbRes:.85},
 // zombie tipe laut (hanya di pulau, Lv 11+)
 crab:{hp:52,speed:4.1,dmg:11,skin:'#ff6a3d',shirt:'#b8321c',scale:.78,kbRes:.1},
 drowned:{hp:125,speed:2.25,dmg:16,skin:'#6fb7a8',shirt:'#1f5f5b',scale:1.08,kbRes:.1},
 shark:{hp:215,speed:3.4,dmg:24,skin:'#7d9db5',shirt:'#33506b',scale:1.28,kbRes:.3},
 diver:{hp:280,speed:1.55,dmg:24,skin:'#3d6e8a',shirt:'#ffcc33',scale:1.6,kbRes:.6},
 kraken:{hp:430,speed:1.3,dmg:31,skin:'#a15cc9',shirt:'#4b1f6e',scale:1.95,kbRes:.78}};
// ===== 6 bos berbeda: tampilan, statistik, dan kemampuan khusus masing-masing =====
const BOSSES=[
 {name:'Raja Zombie',tip:'memanggil pasukan zombie',skin:'#ff5a5a',shirt:'#2b2b4a',crown:'#ffd23f',scale:2.4,hp:1,speed:1,dmg:1,ab:null,sum:10},
 {name:'Raksasa Batu',tip:'menghantam tanah — jauhi lingkaran merah!',skin:'#c9a27a',shirt:'#4a3b2e',crown:'#a8a8b8',scale:3.1,hp:1.4,speed:.82,dmg:1.2,ab:'quake',cd:5,wu:.9,r:7.5},
 {name:'Penerjang Merah',tip:'menyeruduk lurus ke arahmu — hindari dengan dash!',skin:'#ff4fa3',shirt:'#4a1a3a',crown:'#ff4d4d',scale:2.2,hp:.95,speed:1.05,dmg:1.1,ab:'charge',cd:5.5,wu:.8},
 {name:'Ratu Racun',tip:'menyebar racun dan memanggil pelari',skin:'#75f04b',shirt:'#1d4a2a',crown:'#b9ff7a',scale:2.3,hp:1,speed:1,dmg:.9,ab:'toxic',cd:5,wu:.8,r:7,sum:14},
 {name:'Hantu Biru',tip:'berpindah tempat dengan cepat',skin:'#65dfff',shirt:'#1a2a66',crown:'#d6f6ff',scale:2.1,hp:.9,speed:1.45,dmg:1.1,ab:'blink',cd:4.5,wu:.55},
 {name:'Raja Api',tip:'ledakan api besar — makin ganas saat HP rendah',skin:'#ff7a2f',shirt:'#5a1010',crown:'#ffe14d',scale:2.7,hp:1.2,speed:1.1,dmg:1.25,ab:'fire',cd:5,wu:.9,r:8.5},
 {name:'Raja Kraken',tip:'menghantam dengan tentakel — jauhi lingkaran merah!',skin:'#a15cc9',shirt:'#3b1a66',crown:'#ff7ad9',scale:3,hp:1.5,speed:.8,dmg:1.3,ab:'quake',cd:5,wu:.9,r:8},
 {name:'Hiu Raksasa',tip:'menerjang secepat kilat — hindari dengan dash!',skin:'#7d9db5',shirt:'#24415c',crown:'#e8f6ff',scale:2.4,hp:1.1,speed:1.1,dmg:1.2,ab:'charge',cd:4.5,wu:.7}
];
// Level mode: tiap level punya bos berbeda (2 bos per level); Infinity: berganti tiap 5 wave.
const bossIndex=n=>curWorld()==='island'?6+(((CFG.level-11)+Math.floor(n/5)-1)%2+2)%2:((CFG.mode==='level'?(CFG.level-1)*2:0)+Math.floor(n/5)-1+300)%6;
function setupBoss(z,wave){
 const bi=bossIndex(wave),B=BOSSES[bi],base=ZDEF.boss;
 // Hanya ada satu bos pada satu waktu, jadi data tampilannya cukup disimpan di ZDEF.boss.
 base.skin=B.skin;base.shirt=B.shirt;base.scale=B.scale;base.speed=2.05*B.speed;base.dmg=30*B.dmg;
 z.bi=bi;z.hp*=B.hp;z.maxHp=z.hp;z.sum=B.sum||1e9;z.abT=3.5;z.abW=0;z.chg=0;z.busy=false;
 toast('BOS: '+B.name+' — '+B.tip);
}
function bossAbility(z,P,dt,dx,dz,dist){
 const B=BOSSES[z.bi||0],d=ZDEF.boss;z.busy=false;if(!B.ab)return;
 const lim=HALF-1.5,enr=z.hp<z.maxHp*.4,hit=(r,m)=>{if(dist<r)hurtPlayer(d.dmg*z.dm*m,z.x,z.z,P)};
 if(z.chg>0){
  z.chg-=dt;z.busy=true;z.x=clampN(z.x+z.cx*16*dt,-lim,lim);z.z=clampN(z.z+z.cz*16*dt,-lim,lim);z.walk+=dt*12;
  if(Math.hypot(P.x-z.x,P.z-z.z)<1.5*d.scale){hurtPlayer(d.dmg*z.dm*1.3,z.x,z.z,P);z.chg=0;pushFx(z.x,z.z,4,'#ff4fa3');G.shake=Math.max(G.shake,.8)}
  return}
 if(z.abW>0){
  z.abW-=dt;z.busy=true;
  if(z.abW<=0){
   if(B.ab==='charge'){z.cx=dx/dist;z.cz=dz/dist;z.chg=.8}
   else if(B.ab==='quake'){pushFx(z.x,z.z,B.r,'#c98b4b');pushFx(z.x,z.z,B.r*.55,'#ffd23f');G.shake=Math.max(G.shake,1.2);hit(B.r,1.4);AU.play('big')}
   else if(B.ab==='toxic'){pushFx(z.x,z.z,B.r,'#75f04b');G.shake=Math.max(G.shake,.6);hit(B.r,1);for(let q=0;q<2;q++)spawnOne('runner',z.x+(q?2.5:-2.5),z.z+2,waveMul(G.room+1,'runner'));AU.play('big')}
   else if(B.ab==='blink'){pushFx(z.x,z.z,4,'#65dfff');const a=Math.random()*6.28;z.x=clampN(P.x+Math.sin(a)*3,-lim,lim);z.z=clampN(P.z+Math.cos(a)*3,-lim,lim);pushFx(z.x,z.z,4,'#d6f6ff');z.atkCd=0;z.vx=z.vz=0;G.shake=Math.max(G.shake,.4)}
   else if(B.ab==='fire'){pushFx(z.x,z.z,B.r,'#ff7a2f');pushFx(z.x,z.z,B.r*.6,'#ffe14d');G.shake=Math.max(G.shake,1.1);hit(B.r,1.3);AU.play('big')}
  }
  return}
 z.abT-=dt;
 if(z.abT<=0&&dist<26){
  z.abT=B.cd*(enr?.65:1);z.abW=B.wu;z.busy=true;
  // peringatan: lingkaran merah di area serangan
  if(B.ab==='quake'||B.ab==='toxic'||B.ab==='fire')pushFx(z.x,z.z,B.r,'#ff4d4d');
  else if(B.ab==='blink')pushFx(z.x,z.z,3,'#65dfff');
  else if(B.ab==='charge')pushFx(P.x,P.z,2.5,'#ff4d4d');
 }
}
const ROOM_CFG=[['normal','normal','normal'],['normal','normal','normal','runner','runner'],['normal','normal','runner','runner','tank','tank']];
const THEMES=[
 {a:'#2a2f48',b:'#272b43',wall:'#4a5fd0',bg:'#06102e'},
 {a:'#2c2a48',b:'#292743',wall:'#2fa8d8',bg:'#0a0a2a'},
 {a:'#27374a',b:'#243344',wall:'#d88a3a',bg:'#041a30'},
 {a:'#35283f',b:'#2b2138',wall:'#b94e75',bg:'#180d29'},
 {a:'#263c3b',b:'#203330',wall:'#56b89c',bg:'#061d25'}];
const cam={yaw:0,pitch:.46,dist:12.5,shiftLock:false}; // Roblox-style shoulder lock; close zoom switches to first-person
const mkP=()=>({x:0,z:6.5,ry:Math.PI,kx:0,kz:0,hp:100,maxHp:100,sup:0,combo:0,comboT:0,atkCd:0,swing:0,dashT:0,dashCd:0,dx:0,dz:-1,spCd:0,inv:0,hurt:0,moving:false,dm:1,sp:1,cd:1,sg:1,ls:0,rg:1,sd:1,fuse:0});
const CHARACTERS={
 fighter:{name:'Vanguard',hp:100,speed:1,damage:1,cooldown:1,color:'#3fa7ff'},
 scout:{name:'Scout',hp:85,speed:1.22,damage:.92,cooldown:.92,color:'#4dff88'},
 guardian:{name:'Guardian',hp:135,speed:.86,damage:1.08,cooldown:1.08,color:'#b18cff'},
 rogue:{name:'Rogue',hp:92,speed:1.08,damage:.96,cooldown:.72,color:'#ff9f1c'}
};
const WEAPONS={
 sword:{name:'Pedang',damage:1,range:1,speed:1,special:1,color:'#bff3ff'},
 dual:{name:'Dual Blades',damage:.78,range:.82,speed:.66,special:.9,color:'#8dffda'},
 greatblade:{name:'Greatblade',damage:1.65,range:1.18,speed:1.42,special:1.3,color:'#ffd23f'},
 energy:{name:'Energy Blade',damage:1.08,range:1.48,speed:1.08,special:1.18,color:'#d69bff'},
 katana:{name:'Katana',damage:.95,range:1.12,speed:.8,special:1,color:'#ff7ab8'},
 flame:{name:'Flame Sword',damage:1.35,range:1.05,speed:1.1,special:1.25,color:'#ff7a2f'},
 frost:{name:'Frost Blade',damage:1.15,range:1.25,speed:.95,special:1.2,color:'#7ad7ff'},
 darkblade:{name:'Dark Blade',damage:7,range:2.1,speed:.4,special:3.5,color:'#b04dff'},
 staff:{name:'Tongkat Sihir',damage:.95,range:1,speed:.9,special:1.15,color:'#c77dff'},
 bow:{name:'Busur',damage:.85,range:1,speed:.75,special:1.1,color:'#ffd27a'},
 storm:{name:'Tongkat Petir',damage:.95,range:1,speed:.85,special:1.2,color:'#7ad7ff'},
 toxic:{name:'Tongkat Racun',damage:.9,range:1,speed:.9,special:1.2,color:'#7dff5a'},
 fire:{name:'Busur Api',damage:.9,range:1,speed:.8,special:1.2,color:'#ff7a2f'},
 hunt:{name:'Busur Pemburu',damage:.85,range:1,speed:.75,special:1.2,color:'#ff6bd5'}
};
let selectedCharacter='fighter',selectedWeapon='sword';
const LX=400; // posisi lobi 3D (jauh dari arena)
const PRICE={sword:0,dual:1200,katana:1800,staff:2800,greatblade:3500,bow:3600,energy:5000,storm:4200,toxic:4400,fire:4600,hunt:4800};
const FAM=w=>w==='staff'||w==='storm'||w==='toxic'?'staff':w==='bow'||w==='fire'||w==='hunt'?'bow':'';
// Flame Sword & Frost Blade tidak dijual lagi: jadi hadiah drop setelah wave terakhir Level 5 dan Level 7 (mode Level).
// Kalau pedangnya sudah dimiliki, drop berubah menjadi koin.
const LEVEL_REWARD={5:'flame',7:'frost'},REWARD_COIN=1000;
const DIFF={easy:{name:'Mudah',hp:.75,dm:.7,count:.75,coin:.7,sup:1},normal:{name:'Normal',hp:1,dm:1,count:1,coin:1,sup:.9},hard:{name:'Sulit',hp:1.35,dm:1.3,count:1.2,coin:1.5,sup:.8},nightmare:{name:'Neraka',hp:1.8,dm:1.7,count:1.4,coin:2.2,sup:.7}};
// Bar super terisi jauh lebih lambat di semua mode (dulu +5 per pukulan); makin sulit makin lambat.
const SUP_HIT=1.1,SUP_HURT=2.5;
const LEVEL_WAVES=[5,6,7,8,9,10,10,10,10,1,8,9,10,10,10]; // Lv 1-10 kota (Lv 10 = dermaga laut); Lv 11-15 = pulau rahasia (terbuka setelah cutscene Lv 10) // tiap level pendek (5–10 wave), kesulitan naik lewat HP, damage, kecepatan, dan jenis zombie
// ===== Akun tanpa email: nama pengguna + kata sandi, tersimpan di perangkat ini =====
const ACC_KEY='zi_accounts_v1',CUR_KEY='zi_current_v1',GUEST_KEY='zi_save_v1';
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const PROFILE=lsGet(CUR_KEY)||'';            // '' = belum memilih, '@guest' = tamu, selain itu = kunci akun
const isAcc=PROFILE!==''&&PROFILE!=='@guest';
const SAVE_KEY=isAcc?'zi_save_v2_'+PROFILE:GUEST_KEY;
const SAVE=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}catch(e){}return Object.assign({coins:250,owned:['sword'],weapon:'sword',best:0,lvlDone:0,abOwned:['whirl'],ability:'whirl',cfg:{mode:'infinity',level:1,diff:'normal'}},d)})();
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE))}catch(e){}};
if(!SAVE.snd||typeof SAVE.snd.mode!=='number')SAVE.snd={mode:0};
const CFG=SAVE.cfg;if(!DIFF[CFG.diff])CFG.diff='normal';
SAVE.abOwned=Array.from(new Set(['whirl',...(Array.isArray(SAVE.abOwned)?SAVE.abOwned:[])]));if(!SAVE.abOwned.includes(SAVE.ability))SAVE.ability='whirl';
SAVE.lvlDone=Math.max(0,Math.min(LEVEL_WAVES.length,+SAVE.lvlDone||0));SAVE.isle=SAVE.isle?1:0;
const VIS=()=>SAVE.isle?LEVEL_WAVES.length:10,maxLv=()=>Math.min(VIS(),SAVE.lvlDone+1); // level pulau tersembunyi sampai cutscene Lv 10 ditonton
if(!(CFG.level>=1))CFG.level=1;if(CFG.level>maxLv())CFG.level=maxLv();
if(SAVE.owned.includes(SAVE.weapon)&&WEAPONS[SAVE.weapon])selectedWeapon=SAVE.weapon;
const currentCharacter=()=>CHARACTERS[selectedCharacter]||CHARACTERS.fighter;
const FUSED={name:'Pedang Assassin',damage:1.35,range:1.1,speed:.55,special:.9,color:'#e0b3ff'}; // dual head blade: sangat cepat, menebas depan & belakang
const currentWeapon=()=>(selectedWeapon==='dual'&&G.P&&G.P.fuse>0)?FUSED:(WEAPONS[selectedWeapon]||WEAPONS.sword);

const mkZ=()=>({active:false,dead:false,type:'normal',x:0,z:0,vx:0,vz:0,hp:1,maxHp:1,flash:0,stun:0,atkCd:0,wind:0,delay:0,dying:0,pop:0,freeze:0,burn:0,burnT:0,burnM:1,walk:Math.random()*6});
const G={phase:'menu',room:0,kills:0,time:0,cleared:false,waveBreak:0,special:0,beams:Array.from({length:3},()=>({active:false,x:0,z:0,ry:0,len:1,w:1,color:'#fff',t:0})),bolts:Array.from({length:8},()=>({active:false,x:0,z:0,t:0,off:[]})),shake:0,toast:{text:'',t:0},keys:{},joy:{x:0,z:0},attackHeld:false,
 req:{attack:false,dash:false,special:false,super:false},P:mkP(),zombies:Array.from({length:MAX_Z},mkZ),
 texts:Array.from({length:12},()=>({active:false,x:0,y:0,z:0,t:0,text:'',color:'#fff'})),
 fx:Array.from({length:4},()=>({active:false,x:0,z:0,t:0,max:4,color:'#fff'})),ups:[],camSnap:true,prj:Array.from({length:34},()=>({active:false,x:0,y:1.5,z:0,fx:0,fz:1,ry:0,len:1,t:0,dur:1,kind:'bolt',vy:0})),slashes:Array.from({length:3},()=>({active:false,x:0,z:0,ry:0,t:0,kind:1,sc:1})),ghosts:Array.from({length:10},()=>({active:false,x:0,z:0,ry:0,t:0}))};
const UPS=[['Tebasan +25%',p=>{p.dm*=1.25}],['Nyawa maks +25',p=>{p.maxHp+=25;p.hp=Math.min(p.maxHp,p.hp+25)}],['Lari +12%',p=>{p.sp*=1.12}],
 ['Cooldown -15%',p=>{p.cd*=.85}],['Super terisi +40%',p=>{p.sg*=1.4}],['Pulih 40 HP',p=>{p.hp=Math.min(p.maxHp,p.hp+40)}]];
const UP2=[
 ['Tebasan +30%','Damage pedang naik 30%',p=>{p.dm*=1.3}],
 ['Nyawa maks +30','Nyawa maks +30 dan pulih penuh',p=>{p.maxHp+=30;p.hp=p.maxHp}],
 ['Lari +12%','Kecepatan gerak naik 12%',p=>{p.sp*=1.12}],
 ['Cooldown -15%','Dash dan special lebih cepat',p=>{p.cd*=.85}],
 ['Super +40%','Bar super terisi lebih cepat',p=>{p.sg*=1.4}],
 ['Hisap nyawa 6%','Pulih 6% dari damage yang kamu beri',p=>{p.ls+=.06}],
 ['Jangkauan +20%','Tebasan menjangkau lebih jauh',p=>{p.rg*=1.2}],
 ['Special +30%','Damage special naik 30%',p=>{p.sd*=1.3}],
];
let choices=[];
function aimTarget(P){return[Math.max(-HALF+1,Math.min(HALF-1,P.x+P.aimX*8)),Math.max(-HALF+1,Math.min(HALF-1,P.z+P.aimZ*8))]}
function groundSlam(P){pushFx(P.x,P.z,6,'#ff6b3d');pushFx(P.x,P.z,3.5,'#ffd23f');pushSlash(P.x,P.z,P.ry,3,2.2);G.shake=Math.max(G.shake,1.3);P.swing=.3;P.combo=3;for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<5.5+ZDEF[z.type].scale*.4)hitZombie(z,45*P.dm*P.sd,13,P.x,P.z,1)}
// ===== Special skill: diganti acak setelah bos =====
const SPECIALS=[
 {id:'whirl',price:0,desc:'Tebasan melingkar di sekitarmu. Ability awal gratis.',name:'Pusaran Tebasan',cd:10,run(P){pushFx(P.x,P.z,4.5,'#ff9f1c');pushSlash(P.x,P.z,P.ry,3,1.5);G.shake=Math.max(G.shake,.6);for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<4.5+ZDEF[z.type].scale*.4)hitZombie(z,25*P.dm*P.sd,9,P.x,P.z,.6)}},
 {id:'quake',price:800,desc:'Hentakan bumi: gelombang kejut luas dengan knockback besar.',name:'Hentak Bumi',cd:11,run(P){pushFx(P.x,P.z,7,'#c98b4b');pushFx(P.x,P.z,4,'#ffd23f');G.shake=Math.max(G.shake,1);for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<7+ZDEF[z.type].scale*.4)hitZombie(z,18*P.dm*P.sd,12,P.x,P.z,1.2)}},
 {id:'wave',price:1000,desc:'Gelombang tebasan melesat lurus menembus zombie di depan.',name:'Gelombang Pedang',cd:9,run(P){const fx=Math.sin(P.ry),fz=Math.cos(P.ry);pushSlash(P.x+fx*2,P.z+fz*2,P.ry,1,2.4);pushSlash(P.x+fx*5,P.z+fz*5,P.ry,2,2.4);G.shake=Math.max(G.shake,.6);for(const z of alive()){const dx=z.x-P.x,dz=z.z-P.z,f=dx*fx+dz*fz,sd=Math.abs(dx*fz-dz*fx);if(f>0&&f<13&&sd<2.2+ZDEF[z.type].scale*.4)hitZombie(z,34*P.dm*P.sd,8,P.x,P.z,.6)}}},
 {id:'storm',price:1800,desc:'Petir menyambar 6 zombie terdekat.',name:'Storm',cd:10,run(P){alive().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,6).forEach(z=>{pushBolt(z.x,z.z);pushFx(z.x,z.z,3,'#fff27a');hitZombie(z,85*P.dm*P.sd,5,P.x,P.z,.9)});screenFlash();G.shake=Math.max(G.shake,.8)}},
 {id:'bladestorm',price:2000,desc:'4 pusaran tebasan beruntun di sekelilingmu.',name:'Badai Pedang',cd:12,run(P){P.pulses=4;P.pulseT=0}},
 {id:'meteor',price:1600,desc:'Hujan meteor menghantam 5 zombie terdekat: damage besar dan membuat mereka terbakar 3 detik.',name:'Hujan Meteor',cd:12,run(P){const m=P.dm*P.sd;alive().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,5).forEach(t=>{pushFx(t.x,t.z,4.2,'#ff7a2f');pushFx(t.x,t.z,2.4,'#ffd23f');for(const z of alive())if(Math.hypot(z.x-t.x,z.z-t.z)<3.6+ZDEF[z.type].scale*.4){hitZombie(z,48*m,6,t.x,t.z,.7);z.burn=3;z.burnT=.3;z.burnM=m}});G.shake=Math.max(G.shake,.9)}},
 {id:'blizzard',price:1200,desc:'Badai es di sekitarmu: membekukan zombie 2,5 detik (bos 1,2 detik) dan memberi damage ringan.',name:'Badai Es',cd:13,run(P){const m=P.dm*P.sd;pushFx(P.x,P.z,9,'#7ad7ff');pushFx(P.x,P.z,5,'#ffffff');screenFlash();G.shake=Math.max(G.shake,.6);for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<9+ZDEF[z.type].scale*.4){hitZombie(z,16*m,3,P.x,P.z,0,2);z.freeze=z.type==='boss'?1.2:2.5;z.wind=0}}},
 {id:'heal',price:1400,desc:'Cahaya penyembuh: memulihkan 35% HP dan kebal selama 1,5 detik.',name:'Cahaya Penyembuh',cd:18,run(P){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.35);P.inv=Math.max(P.inv,1.5);pushFx(P.x,P.z,5,'#4dff88');pushFx(P.x,P.z,2.6,'#ffffff');pushText(P.x,2.6,P.z,'+'+Math.round(P.maxHp*.35),'#4dff88')}},
 {id:'blackhole',price:3200,desc:'Lubang hitam menyedot semua zombie ke arahmu lalu meledakkan mereka dengan damage besar.',name:'Lubang Hitam',cd:14,run(P){const m=P.dm*P.sd;pushFx(P.x,P.z,12,'#7b2cff');pushFx(P.x,P.z,6,'#000000');G.shake=Math.max(G.shake,1);for(const z of alive()){const dx=P.x-z.x,dz=P.z-z.z,l=Math.hypot(dx,dz)||1;if(l<16){const k=(l-2.2)*.9*(1-ZDEF[z.type].kbRes*.6);z.vx+=dx/l*k*6;z.vz+=dz/l*k*6;hitZombie(z,60*m,0,P.x,P.z,.9)}}}},
 {id:'zeus',price:null,desc:'Murka Dewa: petir menyambar SEMUA zombie di arena dengan damage besar (zombie kuat bisa selamat; bos kehilangan 10% HP). Hanya bisa didapat lewat kode hadiah.',name:'Murka Dewa',cd:16,run(P){P.inv=Math.max(P.inv,1.2);pushFx(P.x,P.z,13,'#fff27a');pushFx(P.x,P.z,7,'#ffffff');screenFlash();G.shake=Math.max(G.shake,1.4);let n=0;for(const z of alive()){if(z.dead)continue;if(n++<10)pushBolt(z.x,z.z);pushFx(z.x,z.z,3,'#fff27a');hitZombie(z,(z.type==='boss'?z.maxHp*.1:110)*P.dm*P.sd,z.type==='boss'?4:10,P.x,P.z,1)}}},
 {id:'slam',price:2400,desc:'Tahan tombol untuk membidik, lepas untuk melompat dan menghantam tanah.',name:'Ground Slam',cd:9,aim:true,run(P){groundSlam(P)}},
];
// ===== Super: setiap pedang punya kekuatan super berbeda =====
const pushBeam=(x,z,ry,len,w,color)=>{const b=G.beams.find(q=>!q.active)||G.beams[0];Object.assign(b,{active:true,x,z,ry,len,w,color,t:0})};
const supM=()=>(NET.atk&&WEAPONS[NET.atk.wp]||currentWeapon()).special;
const nearestZ=(P,r)=>{let b=null,bd=r;for(const z of alive()){const d=Math.hypot(z.x-P.x,z.z-P.z);if(d<bd){bd=d;b=z}}return b};

// ===== Senjata jarak jauh: Tongkat Sihir & Busur =====
const pushPrj=(x,y,z,ry,len,kind,spd,delay,vy)=>{const b=G.prj.find(q=>!q.active)||G.prj[0];Object.assign(b,{active:true,x,y,z,fx:Math.sin(ry),fz:Math.cos(ry),ry,len,kind,t:-(delay||0),dur:vy?Math.max(.08,y/-vy):Math.max(.06,len/(spd||50)),vy:vy||0})};

const pois=[];
const _near=(o,r,ex,n)=>{const a=[];for(const z of alive())if(!ex.includes(z)){const d=Math.hypot(z.x-o.x,z.z-o.z);if(d<r)a.push([d,z])}a.sort((p,q)=>p[0]-q[0]);return a.slice(0,n).map(p=>p[1])};
function poisTick(dt){for(let i=pois.length-1;i>=0;i--){const p=pois[i];p.t-=dt;p.k-=dt;if(p.t<=0){pois.splice(i,1);continue}
 for(let k=0;k<Math.ceil(p.r*.7);k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*p.r;emitP(p.x+Math.cos(a)*d,.15,p.z+Math.sin(a)*d,0,.8+Math.random()*1.4,0,.7,.2+Math.random()*.25,Math.random()<.5?'#7dff5a':'#3fbf2a',-.5)}
 if(p.k<=0){p.k=.5;if(!p.vis)for(const z of alive()){if(Math.hypot(z.x-p.x,z.z-p.z)<p.r+ZDEF[z.type].scale*.3){z.slow=.7;hitZombie(z,p.d,0,z.x,z.z,0,1)}}}}}
function addPois(x,z,r,t,d,vis){if(pois.length>9)pois.shift();pois.push({x,z,r,t,d,k:.1,vis})}
function ranged2(o,wp,c,ry,dm,rg,vis,hitF){
 const fx=Math.sin(ry),fz=Math.cos(ry),reach=60*rg;
 const lead=()=>{let t=null,bd=1e9;for(const z of alive()){const dx=z.x-o.x,dz=z.z-o.z,d=Math.hypot(dx,dz);if(d<reach&&d>.01&&(dx*fx+dz*fz)/d>.4&&d<bd){bd=d;t=z}}return t};
 if(wp==='storm'){
  if(c===3){const ts=_near(o,reach,[],3);if(!ts.length)pushBolt(o.x+fx*10,o.z+fz*10);ts.forEach((t,i)=>{const sx=t.x,sz=t.z;pushBolt(sx,sz);pushFx(sx,sz,3.4,'#7ad7ff');if(!vis){G.shake=Math.max(G.shake,.35);for(const z of alive())if(Math.hypot(z.x-sx,z.z-sz)<3.5+ZDEF[z.type].scale*.3)hitF(z,42*dm,4,.4,sx,sz)}});return}
  const t=lead();if(!t){pushPrj(o.x+fx*.8,1.9,o.z+fz*.8,ry,reach*.5,'bolt',85);return}
  const ch=[t];let cur=t;for(let i=0;i<3;i++){const n=_near(cur,16,ch,1)[0];if(!n)break;ch.push(n);cur=n}
  pushPrj(o.x+fx*.8,1.9,o.z+fz*.8,Math.atan2(t.x-o.x,t.z-o.z),Math.max(1,Math.hypot(t.x-o.x,t.z-o.z)-.8),'bolt',100);
  ch.forEach((z,i)=>{pushBolt(z.x,z.z);pushFx(z.x,z.z,1.8,'#7ad7ff');if(!vis)hitF(z,(i?20:30)*dm,2,.25,o.x,o.z)});return}
 if(wp==='toxic'){
  const t=lead(),d=t?Math.max(2,Math.hypot(t.x-o.x,t.z-o.z)):reach*.35,a=t?Math.atan2(t.x-o.x,t.z-o.z):ry,ix=o.x+Math.sin(a)*d,iz=o.z+Math.cos(a)*d;
  pushPrj(o.x+fx*.8,1.9,o.z+fz*.8,a,Math.max(1,d-.8),'bolt',70);
  const big=c===3;addPois(ix,iz,big?6:3.4,big?7:5,(big?14:8)*dm,vis);pushFx(ix,iz,big?6:3.4,'#7dff5a');burst(ix,.5,iz,big?30:14,['#7dff5a','#3fbf2a','#d8ff9a'],4,3,.25,.6,2);
  if(!vis)for(const z of alive())if(Math.hypot(z.x-ix,z.z-iz)<(big?6:3.4)+ZDEF[z.type].scale*.3){z.slow=1.2;hitF(z,(big?36:20)*dm,2,.2,ix,iz)}return}
 if(wp==='fire'){
  const ts=_near(o,reach,[],c===2?2:1);if(!ts.length){pushPrj(o.x+fx*.8,1.5,o.z+fz*.8,ry,reach*.5,'arrowG',100);return}
  ts.forEach(t=>{const sx=t.x,sz=t.z,big=c===3,R=big?5:3.2;
   if(big)pushPrj(sx,18,sz,0,0,'arrowG',0,0,-34);else pushPrj(o.x+fx*.8,1.5,o.z+fz*.8,Math.atan2(sx-o.x,sz-o.z),Math.max(1,Math.hypot(sx-o.x,sz-o.z)-.8),'arrowG',100);
   pushFx(sx,sz,R,'#ff7a2f');burst(sx,.6,sz,big?34:16,['#ff7a2f','#ffd23f','#ff4d1a'],5,4,.3,.6,-2);if(big)G.shake=Math.max(G.shake,.6);
   if(!vis)for(const z of alive())if(Math.hypot(z.x-sx,z.z-sz)<R+ZDEF[z.type].scale*.3){hitF(z,(big?55:26)*dm,3,.25,sx,sz);if(!z.dead){z.burn=Math.max(z.burn,3);z.burnT=Math.min(z.burnT>0?z.burnT:.25,.25);z.burnM=dm}}});return}
 if(wp==='hunt'){
  const n=c===1?1:c===2?3:7,ts=_near(o,reach,[],n);if(!ts.length){pushPrj(o.x+fx*.8,1.5,o.z+fz*.8,ry,reach*.5,'arrow',100);return}
  ts.forEach((t,i)=>{const a=Math.atan2(t.x-o.x,t.z-o.z);pushPrj(o.x+Math.sin(a)*.8,1.5,o.z+Math.cos(a)*.8,a,Math.max(1,Math.hypot(t.x-o.x,t.z-o.z)-.5),c===3?'arrowG':'arrow',95,i*.04);burst(t.x,1,t.z,6,['#ff6bd5','#ffffff'],3,2,.15,.4,3);if(!vis)hitF(t,(c===3?24:28)*dm,2,.2,o.x,o.z)});return}
}
function rangedAtk(o,wp,c,ry,dm,rg,vis){
 const fx=Math.sin(ry),fz=Math.cos(ry),hitF=(z,d,kb,st,ax,az)=>{hitZombie(z,d,kb,ax,az,st);weaponProc(z,o)};
 if(!vis&&NET.role==='host')netBc({t:'fx',k:'sh',x:o.x,z:o.z,ry,wp,c,w:o.id||'host'});
 if(wp==='storm'||wp==='toxic'||wp==='fire'||wp==='hunt'){ranged2(o,wp,c,ry,dm,rg,vis,hitF);return}
 if(wp==='staff'){
  if(c===3){const L=64*rg;pushPrj(o.x+fx*.8,1.9,o.z+fz*.8,ry,L,'bigbolt',85);if(!vis){G.shake=Math.max(G.shake,.35);for(const z of alive()){const dx=z.x-o.x,dz=z.z-o.z,f=dx*fx+dz*fz,sd=Math.abs(dx*fz-dz*fx);if(f>.2&&f<L&&sd<1.5+ZDEF[z.type].scale*.45)hitF(z,22*dm,6,.45,o.x,o.z)}}return}
  let t=null,bd=1e9;const reach=60*rg;for(const z of alive()){const dx=z.x-o.x,dz=z.z-o.z,d=Math.hypot(dx,dz);if(d<reach&&d>.01&&(dx*fx+dz*fz)/d>.55&&d<bd){bd=d;t=z}}
  pushPrj(o.x+fx*.8,1.9,o.z+fz*.8,t?Math.atan2(t.x-o.x,t.z-o.z):ry,t?Math.max(1,bd-.8):reach*.8,'bolt',85);
  if(t&&!vis){const sx=t.x,sz=t.z;hitF(t,13*dm,3,.3,o.x,o.z);pushFx(sx,sz,2.4,'#c77dff');for(const z of alive())if(z!==t&&Math.hypot(z.x-sx,z.z-sz)<2.4+ZDEF[z.type].scale*.3)hitF(z,6*dm,2,.15,sx,sz)}
  return}
 const offs=c===1?[0]:c===2?[-.2,.2]:[-.5,-.25,0,.25,.5],L=64*rg;
 for(const q of offs){const a=ry+q,gx=Math.sin(a),gz=Math.cos(a);pushPrj(o.x+gx*.8,1.5,o.z+gz*.8,a,L,c===3?'arrowG':'arrow',100);
  if(!vis)for(const z of alive()){const dx=z.x-o.x,dz=z.z-o.z,f=dx*gx+dz*gz,sd=Math.abs(dx*gz-dz*gx);if(f>.2&&f<L&&sd<.9+ZDEF[z.type].scale*.45)hitF(z,(c===3?7:10)*dm,2,.15,o.x,o.z)}}
}
const SUPERS={
 sword:{name:'Ledakan Pahlawan',desc:'Gelombang tebasan raksasa menghantam SEMUA zombie di arena.',run(P){const m=P.dm*supM();P.inv=1;pushFx(P.x,P.z,11,'#ffe14d');pushSlash(P.x,P.z,P.ry,3,3.5);G.shake=1;P.swing=.4;P.combo=3;for(const z of alive())hitZombie(z,70*m,14,P.x,P.z,1,2)}},
 dual:{name:'Pedang Assassin',desc:'Dua pedang menyatu jadi satu gagang dengan bilah di kedua ujung (dual head blade) selama 30 detik: tebasan super cepat ke depan dan belakang sambil memutar badan. Selama itu bar super tidak terisi.',run(P){const m=P.dm*supM();P.fuse=30;P.sup=0;P.inv=Math.max(P.inv,1);pushFx(P.x,P.z,7,'#c084fc');pushFx(P.x,P.z,4,'#ffffff');pushSlash(P.x,P.z,P.ry,3,3);pushSlash(P.x,P.z,P.ry+Math.PI,3,3);G.shake=Math.max(G.shake,.9);P.swing=.4;P.combo=3;for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<7+ZDEF[z.type].scale*.4)hitZombie(z,45*m,8,P.x,P.z,.6,2);toast('Pedang Assassin! 30 detik: tebasan depan-belakang super cepat, bar super tidak terisi')}},
 greatblade:{name:'Hantaman Raksasa',desc:'Menghantam tanah di depanmu: damage sangat besar, knockback kuat, zombie pingsan.',run(P){const m=P.dm*supM(),cx=P.x+Math.sin(P.ry)*4.5,cz=P.z+Math.cos(P.ry)*4.5;P.inv=Math.max(P.inv,.8);pushFx(cx,cz,9,'#ffd23f');pushFx(cx,cz,5,'#ff7a2f');pushSlash(P.x,P.z,P.ry,3,4.2);G.shake=1.7;P.swing=.45;P.combo=3;for(const z of alive())if(Math.hypot(z.x-cx,z.z-cz)<9+ZDEF[z.type].scale*.4)hitZombie(z,150*m,16,cx,cz,1.5,2)}},
 energy:{name:'Sinar Energi',desc:'Sinar panjang menembus semua zombie dalam garis lurus ke depan.',run(P){const t=nearestZ(P,20);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);const m=P.dm*supM(),fx=Math.sin(P.ry),fz=Math.cos(P.ry),L=26;P.inv=Math.max(P.inv,.9);pushBeam(P.x,P.z,P.ry,L,3.6,'#d69bff');pushFx(P.x,P.z,3,'#d69bff');G.shake=1;P.swing=.45;P.combo=3;for(const z of alive()){const dx=z.x-P.x,dz=z.z-P.z,f=dx*fx+dz*fz,sd=Math.abs(dx*fz-dz*fx);if(f>-1&&f<L&&sd<1.9+ZDEF[z.type].scale*.45)hitZombie(z,130*m,6,P.x,P.z,.8,2)}}},
 katana:{name:'Tebasan Kilat',desc:'Melesat menembus barisan zombie dan menebas semua yang dilewati.',run(P){const t=nearestZ(P,14);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);const m=P.dm*supM(),fx=Math.sin(P.ry),fz=Math.cos(P.ry),lim=HALF-1,sx=P.x,sz=P.z,ex=Math.max(-lim,Math.min(lim,sx+fx*13)),ez=Math.max(-lim,Math.min(lim,sz+fz*13)),L=Math.hypot(ex-sx,ez-sz);
  for(const z of alive()){const dx=z.x-sx,dz=z.z-sz,f=Math.max(0,Math.min(L,dx*fx+dz*fz)),sd=Math.hypot(dx-fx*f,dz-fz*f);if(sd<2.5+ZDEF[z.type].scale*.45)hitZombie(z,95*m,5,sx,sz,.9,2)}
  for(let i=0;i<=8;i++)pushGhost(sx+(ex-sx)*i/8,sz+(ez-sz)*i/8,P.ry);
  pushSlash(sx,sz,P.ry,1,2.2);pushSlash(ex,ez,P.ry+Math.PI,2,2.2);pushFx(ex,ez,5,'#ff7ab8');P.x=ex;P.z=ez;P.inv=Math.max(P.inv,1);G.shake=.9;P.swing=.4;P.combo=3;
  for(const z of alive())if(Math.hypot(z.x-ex,z.z-ez)<4.5+ZDEF[z.type].scale*.4)hitZombie(z,40*m,8,ex,ez,.6,2)}},
 flame:{name:'Putaran Neraka',desc:'Berputar menebas ke segala arah: gelombang api tebal menyapu seluruh map, mengenai semua zombie dan membuat mereka terbakar sampai mati.',run(P){P.inv=Math.max(P.inv,1.6);P.swing=0;G.shake=Math.max(G.shake,.6);startFlameSuper(P,P.dm*supM())}},
 staff:{name:'Badai Arkana',desc:'Cutscene: tongkat diangkat, bola sihir raksasa terkumpul, lalu 5 gelombang badai bola sihir menembus semua zombie lurus ke depan.',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#b04dff');G.shake=Math.max(G.shake,.6);startArcaneSuper(P,P.dm*supM())}},
 bow:{name:'Hujan Panah',desc:'Cutscene: busur diangkat ke langit, lalu 6 gelombang hujan panah emas jatuh menimpa SEMUA zombie di arena.',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#ffd23f');G.shake=Math.max(G.shake,.6);startRainSuper(P,P.dm*supM())}},
 storm:{name:'Badai Petir',desc:'Cutscene: tongkat diangkat ke langit, lalu 7 gelombang petir menyambar banyak zombie di arena bergantian.',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#7ad7ff');G.shake=Math.max(G.shake,.6);startSuper2(P,P.dm*supM(),'storm',2.6)}},
 toxic:{name:'Awan Wabah',desc:'Cutscene: tongkat diangkat, awan racun raksasa menyelimuti arena: zombie terkena racun terus-menerus dan melambat selama 7 detik.',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#7dff5a');G.shake=Math.max(G.shake,.6);startSuper2(P,P.dm*supM(),'toxic',2.4)}},
 fire:{name:'Hujan Meteor Api',desc:'Cutscene: busur diangkat, 6 gelombang panah meteor api jatuh dan meledak di banyak zombie, membuat mereka terbakar.',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#ff7a2f');G.shake=Math.max(G.shake,.6);startSuper2(P,P.dm*supM(),'fire',2.6)}},
 hunt:{name:'Tanda Pemburu',desc:'Cutscene: busur ditarik, SEMUA zombie dikunci lingkaran bidik, lalu SATU panah auto-aim melompat dari zombie ke zombie dan menghabiskan SETENGAH nyawa tiap zombie yang dilewati (bos 25%).',run(P){P.inv=Math.max(P.inv,2.8);P.swing=0;pushFx(P.x,P.z,5,'#ff6bd5');G.shake=Math.max(G.shake,.6);startSuper2(P,P.dm*supM(),'hunt',2.7)}},
 darkblade:{name:'Gerhana Kegelapan',desc:'Ledakan energi gelap yang MEMBUNUH SEMUA zombie yang ada di arena seketika (termasuk bos) dan memulihkan 20 HP.',run(P){const m=P.dm*supM();P.inv=Math.max(P.inv,1.4);pushFx(P.x,P.z,12,'#b04dff');pushFx(P.x,P.z,8,'#1b1030');pushSlash(P.x,P.z,P.ry,3,4);pushSlash(P.x,P.z,P.ry+Math.PI,3,4);G.shake=Math.max(G.shake,1.6);P.swing=.4;P.combo=3;P.hp=Math.min(P.maxHp,P.hp+20);screenFlash();for(const z of alive())if(!z.dead)hitZombie(z,z.hp+1,18,P.x,P.z,2.5,2)}},
 frost:{name:'Hentakan Beku',desc:'Menghentakkan kaki ke tanah: gelombang es membekukan seluruh map (semua zombie beku 4,5 detik, bos 2,2 detik) dan menumbuhkan es di arena.',run(P){P.inv=Math.max(P.inv,1.6);P.swing=0;G.shake=Math.max(G.shake,.4);startFrostSuper(P,P.dm*supM())}}
};
const pushBolt=(x,z)=>{const b=G.bolts.find(q=>!q.active)||G.bolts[0];Object.assign(b,{active:true,x,z,t:0,off:Array.from({length:8},()=>[(Math.random()-.5)*.9,(Math.random()-.5)*.9])})};
let flashEl=null;
function screenFlash(){if(!flashEl){flashEl=document.createElement('div');flashEl.style.cssText='position:fixed;inset:0;background:#dff3ff;opacity:0;pointer-events:none';document.body.appendChild(flashEl)}flashEl.style.transition='none';flashEl.style.opacity='.28';requestAnimationFrame(()=>requestAnimationFrame(()=>{flashEl.style.transition='opacity .3s';flashEl.style.opacity='0'}))}
const abilityIdx=()=>Math.max(0,SPECIALS.findIndex(s=>s.id===SAVE.ability));
let bossPick=false;
// Efek pasif pedang: tiap tebasan yang kena memberi status ke zombie
const PASSIVE={storm:'Petir berantai: menyambar zombie terdekat lalu melompat ke 3 zombie lain. Kombo ke-3: tiga sambaran petir dari langit.',toxic:'Bola racun meledak jadi genangan beracun: zombie di dalamnya terus terluka dan melambat. Kombo ke-3: genangan besar.',fire:'Panah api meledak di sasaran, melukai dan membakar zombie di sekitarnya. Kombo ke-3: panah meteor ledakan besar.',hunt:'Panah pemburu mengejar sendiri, tiap panah memilih zombie berbeda. Kombo 2: 3 panah, kombo 3: 7 panah.',staff:'Bola sihir jarak jauh mengenai zombie terdekat di depan dan meledak kecil ke sekitarnya. Kombo ke-3: bola sihir besar menembus semua zombie lurus ke depan.',bow:'Panah melesat menembus SEMUA zombie dalam garis lurus. Kombo 2: dua panah menyebar, kombo 3: lima panah menyebar.',darkblade:'Tiap tebasan yang kena menyedot nyawa: memulihkan 6 HP, damage diterima turun 40%, bar super terisi 2,5x lebih cepat. Hanya bisa didapat lewat kode hadiah.',flame:'Tiap tebasan yang kena membakar zombie 3 detik.',frost:'Tiap tebasan yang kena membekukan zombie 3 detik (bos 1,2 detik, tidak bisa terus-menerus).'};
function weaponProc(z,P){
 hitBurstFx(z);
 if(z.dead)return;
 const sw0=NET.atk?NET.atk.wp:selectedWeapon;
 if(sw0==='darkblade'){P.hp=Math.min(P.maxHp,P.hp+6)}
 else if(sw0==='flame'||sw0==='fire'){z.burn=Math.max(z.burn,3);z.burnT=Math.min(z.burnT>0?z.burnT:.25,.25);z.burnM=P.dm*(NET.atk?1:currentWeapon().damage)}
 else if(sw0==='frost'){
  if(z.type==='boss'){if(G.time-(z.frzAt===undefined?-99:z.frzAt)>4){z.frzAt=G.time;z.freeze=1.2;z.wind=0}}
  else{z.freeze=3;z.wind=0}
 }
}
function offerUpgrades(boss){bossPick=!!boss;choices=[...UP2].sort(()=>Math.random()-.5).slice(0,3);$('upg').querySelector('h1').textContent=boss?'Bos kalah! Pilih peningkatan':'Wave selesai! Pilih peningkatan';setPhase('upgrade');renderUpg()}
function pick(i){const u=choices[i];u[2](G.P);G.ups.push(u[0]);bossPick=false;toast('Dipilih: '+u[0]);if(NET.role!=='off'){NET.upg=false;$('upg').classList.remove('net');$('upg').style.display='none'}else setPhase('play')}
function netOfferUpg(boss){bossPick=!!boss;choices=[...UP2].sort(()=>Math.random()-.5).slice(0,3);$('upg').querySelector('h1').textContent=(boss?'Bos kalah! ':'Wave selesai! ')+'Pilih peningkatan (otomatis saat wave berikut)';renderUpg();NET.upg=true;$('upg').classList.add('net');$('upg').style.display='grid'}
function netUpgClose(){if(NET.upg&&choices.length)pick(Math.floor(Math.random()*choices.length));NET.upg=false;$('upg').classList.remove('net');$('upg').style.display='none'}
let HL=null,dustT=0,pLeanS=0;
const NET={upg:false,suWait:0,atk:null,vis:false,vp:[],role:'off',peer:null,conn:null,players:new Map(),roster:[],others:new Map(),code:'',myId:'',slot:0,snapT:0,stT:0,starting:false,avatars:new Map(),hudT:0,status:''};
const toast=t=>{G.toast.text=t;G.toast.t=2.4;if(NET.role==='host')netBc({t:'toast',m:t})};
// Infinity: tiap zombie yang dikalahkan langsung memberi 50 koin
const INF_COIN=50;
function killCoin(z){if(CFG.mode!=='infinity')return;SAVE.coins+=INF_COIN;G.runCoins=(G.runCoins||0)+INF_COIN;pushText(z.x,2.8*ZDEF[z.type].scale,z.z,'+'+INF_COIN+' \ud83e\ude99','#ffd23f');save()}
const pushText=(x,y,z,text,color)=>{const t=G.texts.find(s=>!s.active)||G.texts[0];Object.assign(t,{active:true,x:x+(Math.random()-.5)*.6,y,z,t:0,text,color})};
const pushFx=(x,z,max,color)=>{const f=G.fx.find(s=>!s.active)||G.fx[0];Object.assign(f,{active:true,x,z,t:0,max,color})};
const pushSlash=(x,z,ry,kind,sc)=>{const s=G.slashes.find(q=>!q.active)||G.slashes[0];Object.assign(s,{active:true,x,z,ry,t:kind===3?0:-.05,kind,sc,old:false});HL={x:x+Math.sin(ry)*1.6,z:z+Math.cos(ry)*1.6,t:0,c:kind===3?'#ffd23f':currentWeapon().color,k:kind===3?1.6:1};if(kind!==3)try{burst(x+Math.sin(ry)*2.2*sc,1.3,z+Math.cos(ry)*2.2*sc,6,[currentWeapon().color,'#ffffff'],3,1.5,.12,.35,4)}catch(e){}};
const pushGhost=(x,z,ry)=>{const g=G.ghosts.find(q=>!q.active)||G.ghosts[0];Object.assign(g,{active:true,x,z,ry,t:0})};let ghostCd=0;
function waveList(n,bonus){
 const m=n+(bonus||0);
 // Setiap wave berisi 20–30 zombie; wave bos tetap termasuk dalam jumlah ini.
 const count=20+((n*7)%11),types=['normal','runner'];
 if(curWorld()==='island'){ // zombie tipe laut; makin tinggi level makin banyak yang kuat
  const il=CFG.level-10,l=[];
  for(let i=0;i<count;i++){if(n%5===0&&i===0){l.push('boss');continue}const r=Math.random();
   if(il>=3&&r<.10)l.push('kraken');else if(il>=2&&r<.24)l.push('diver');else if(r<.42)l.push('shark');else if(r<.72)l.push('crab');else l.push('drowned')}
  return l}
 if(m>=3)types.push('tank');
 if(m>=10)types.push('brute');
 if(m>=20)types.push('toxic');
 if(m>=30)types.push('phantom');
 const l=[];
 for(let i=0;i<count;i++){
  if(n%5===0&&i===0){l.push('boss');continue}
  const r=Math.random();
  if(m>=30&&r<.10)l.push('phantom');
  else if(m>=20&&r<.22)l.push('toxic');
  else if(m>=10&&r<.34)l.push('brute');
  else if(m>=3&&r<.48)l.push('tank');
  else if(r<.72)l.push('runner');
  else l.push('normal');
 }
 return l
}
function waveMul(n,type){const b=type==='boss'?Math.min(1+.38*(n/5-1),5):Math.min(1+.12*(n-1),4);const D=DIFF[CFG.diff],L=CFG.mode==='level'?CFG.level-1:0;return{hp:b*D.hp*(1+L*.3),dm:Math.min(1+.055*(n-1),2.5)*D.dm*(1+L*.12),sm:Math.min(1+.018*(n-1),1.5)*(1+L*.03)}}
function scaleList(l){const n=Math.max(1,Math.min(26,Math.round(l.length*DIFF[CFG.diff].count)));if(n<=l.length)return l.slice(0,n);const pool=l.filter(t=>t!=='boss'),out=l.slice();while(out.length<n)out.push(pool[Math.floor(Math.random()*pool.length)]||'normal');return out}
function spawnOne(type,x,zz,mu){const z=G.zombies.find(s=>!s.active);if(!z)return;const d=ZDEF[type];Object.assign(z,{active:true,dead:false,type,x,z:zz,vx:0,vz:0,hp:d.hp*mu.hp,maxHp:d.hp*mu.hp,dm:mu.dm,sm:mu.sm,sum:6,flash:0,stun:0,atkCd:1,wind:0,delay:.6,dying:0,pop:0,freeze:0,burn:0,burnT:0,burnM:1})}
function netScale(l){const n=NET.role==='host'?NET.players.size:0;if(!n)return l;const pool=l.filter(t=>t!=='boss'),out=l.slice(),extra=Math.round(pool.length*.6*n);for(let i=0;i<extra&&out.length<MAX_Z;i++)out.push(pool[Math.floor(Math.random()*pool.length)]||'normal');return out}
function spawnRoom(){
 G.zombies.forEach(z=>z.active=false);G.cleared=false;G.waveBreak=0;resetDrop();
 if(NET.role==='guest')return;
 netScale(scaleList(waveList(G.room+1,CFG.mode==='level'?(CFG.level-1)*4:0))).forEach(type=>{
  const z=G.zombies.find(s=>!s.active);if(!z)return;
  const d=ZDEF[type],mu=waveMul(G.room+1,type),side=Math.floor(Math.random()*4),edge=25,offset=(Math.random()-.5)*48;
  const x=side===0?-edge:side===1?edge:offset;
  const zz=side===2?-edge:side===3?edge:offset;
  Object.assign(z,{active:true,dead:false,type,x,z:zz,vx:0,vz:0,hp:d.hp*mu.hp,maxHp:d.hp*mu.hp,dm:mu.dm,sm:mu.sm,sum:6,flash:0,stun:0,atkCd:1,wind:0,delay:.9,dying:0,pop:0,freeze:0,burn:0,burnT:0,burnM:1,busy:false,chg:0,abW:0,cy:0});
  if(type==='boss'){setupBoss(z,G.room+1);if(NET.role==='host'&&NET.players.size){z.hp*=1+.6*NET.players.size;z.maxHp=z.hp}}
 });
}
function startRun(){
 if(NET.role==='guest'&&!NET.starting)return;
 setWorld(curWorld());G.cut=null;$('cut').classList.remove('on');pl.g.visible=true;pl.g.rotation.x=0;
 G.P=mkP();G.special=abilityIdx();G.room=0;G.kills=0;G.runCoins=0;G.time=0;G.shake=0;G.ups=[];
 G.texts.forEach(t=>t.active=false);G.fx.forEach(f=>f.active=false);G.beams.forEach(b=>b.active=false);G.prj.forEach(p=>p.active=false);G.awk=null;G.sfx=null;pois.length=0;$('awk').classList.remove('on');
 G.req={attack:false,dash:false,special:false,super:false};
 spawnRoom();G.camSnap=true;setPhase('play');toast('Wave 1 — kalahkan semua zombie!');
 if(CFG.mode==='level'&&CFG.level===1&&NET.role==='off'&&!SAVE.introSeen){SAVE.introSeen=1;save();startIntro()}
}
function togglePause(){if(NET.role!=='off'&&(G.phase==='play')){const pz=$('pause');pz.style.display=pz.style.display==='grid'?'none':'grid';return}
 if(G.phase==='play')setPhase('pause');else if(G.phase==='pause')setPhase('play')}
const alive=()=>G.zombies.filter(z=>z.active&&!z.dead);
function hitZombie(z,dmg,kb,sx,sz,stun,quiet){
 if(NET.vis)return;
 const P=NET.atk||G.P,dx=z.x-sx,dz=z.z-sz,l=Math.hypot(dx,dz)||1,k=kb*(1-ZDEF[z.type].kbRes);
 z.vx+=dx/l*k;z.vz+=dz/l*k;z.hp-=dmg;if(quiet!==1){z.flash=1;z.stun=z.type==='boss'?0:stun;if(z.type!=='boss')z.wind=0}
 pushText(z.x,2.2*ZDEF[z.type].scale,z.z,String(Math.round(dmg)),dmg>=20?'#ffd23f':'#ffffff');
 if(!quiet&&!(P.fuse>0))P.sup=Math.min(100,P.sup+SUP_HIT*P.sg*DIFF[CFG.diff].sup*((NET.atk?NET.atk.wp:selectedWeapon)==='darkblade'?2.5:1));P.hp=Math.min(P.maxHp,P.hp+dmg*P.ls);
 if(z.hp<=0){z.dead=true;z.dying=z.type==='boss'?.8:.35;if(NET.role==='off'&&(z.type==='boss'||z.type==='tank'||z.type==='brute'))G.stop=z.type==='boss'?.1:.055;G.kills++;killCoin(z);if(z.type==='boss')for(const o of alive()){o.dead=true;o.dying=.35;G.kills++;killCoin(o)}}
}
// Dark Blade slash 3: hentakan ke tanah di depan (dipicu saat pedang menyentuh tanah)
function dkSlamHit(P){
 const fx=Math.sin(P.ry),fz=Math.cos(P.ry),cx=P.x+fx*2.6,cz=P.z+fz*2.6;let hit=0;
 for(const z of alive())if(Math.hypot(z.x-cx,z.z-cz)<5.8*P.rg+ZDEF[z.type].scale*.4){hitZombie(z,110*P.dm*(NET.atk?1:currentWeapon().damage),14,cx,cz,1);hit++;weaponProc(z,P)}
 pushFx(cx,cz,5.2,'#b04dff');pushFx(cx,cz,2.8,'#ffffff');pushSlash(cx,cz,P.ry,3,1.7);
 burst(cx,.3,cz,46,['#b04dff','#7a2cff','#1b1030','#ffffff'],7,6,.3,.8,8);
 G.shake=Math.max(G.shake,hit?1.2:.8);AU.play('big');
 if(NET.role==='host'&&!NET.vis)netBc({t:'fx',k:'dk',x:P.x,z:P.z,ry:P.ry});
}
function hurtPlayer(dmg,fx,fz,who){
 if(who&&who.remote)return hurtRemote(who,dmg,fx,fz);
 const P=G.P;if(P.inv>0||P.down)return;if(SAVE.vib!==0)try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}if(selectedWeapon==='darkblade')dmg*=.6;
 P.hp-=dmg;P.inv=.7;P.hurt=.3;if(!(P.fuse>0))P.sup=Math.min(100,P.sup+SUP_HURT*P.sg*DIFF[CFG.diff].sup);
 const dx=P.x-fx,dz=P.z-fz,l=Math.hypot(dx,dz)||1;P.kx+=dx/l*6;P.kz+=dz/l*6;
 G.shake=Math.max(G.shake,.45);pushText(P.x,2.6,P.z,'-'+Math.round(dmg),'#ff4d4d');
 if(P.hp<=0){P.hp=0;if(NET.role==='host'&&[...NET.players.values()].some(q=>q.alive)){P.down=true;P.sup=0;toast('Kamu tumbang! Tunggu wave selesai untuk bangkit')}else setPhase('over')}
}
function update(dtRaw){
 if(G.phase==='lobby'){lobbyUpdate(Math.min(dtRaw,.05));return}
 if(G.phase!=='play')return;
 if(G.awk){awakenTick(Math.min(dtRaw,.05));if(NET.role==='off')return}   // co-op: dunia tetap jalan, animasi hanya untuk pemakai super
   // waktu berhenti selama cutscene
 if(G.cut){cutTick(Math.min(dtRaw,.05));return}
 if(NET.role==='guest'){try{guestTick(Math.min(dtRaw,.05))}catch(e){console.error('guestTick',e)}return}
 if(G.stop>0&&NET.role==='off'&&G.phase==='play'){G.stop-=dtRaw;return}
 const dt=Math.min(dtRaw,.05),P=G.P;G.time+=dt;
 superFxTick(dt);poisTick(dt);
 if(P.dkSlam>0){P.dkSlam-=dt;if(P.dkSlam<=0)dkSlamHit(P)}
 P.atkCd-=dt;P.comboT-=dt;P.dashT-=dt;P.dashCd-=dt;P.spCd-=dt;P.inv-=dt;P.hurt-=dt;P.swing-=dt;
 if(P.fuse>0){P.fuse-=dt;P.sup=0;if(P.fuse<=0){P.fuse=0;pushFx(P.x,P.z,5,'#c084fc');toast('Bilah kembali menjadi dua')}}
 G.shake=Math.max(0,G.shake-dt*2.5);G.toast.t-=dt;
 const k=G.keys;
 let mx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+G.joy.x;
 let mz=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)+G.joy.z;
 const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
 if(P.down||G.awk){mx=mz=0;G.req.attack=G.req.dash=G.req.special=G.req.super=false;G.attackHeld=false}
 P.moving=ml>.15&&!P.down&&!G.awk;const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),ox=mx;mx=ox*cy+mz*sy;mz=-ox*sy+mz*cy;
 const near=r=>{let b=null,bd=r;for(const z of alive()){const d=Math.hypot(z.x-P.x,z.z-P.z);if(d<bd){bd=d;b=z}}return b};
 if(G.req.dash&&!P.jump&&!P.aiming){
  const l=Math.hypot(mx,mz);
  if(l>.15){P.dx=mx/l;P.dz=mz/l}else{P.dx=Math.sin(P.ry);P.dz=Math.cos(P.ry)}
  P.dashT=.18;P.dashCd=0;P.inv=Math.max(P.inv,.4);ghostCd=0;
 }
 const SP=SPECIALS[G.special];
 if(SP.aim){
  if(G.req.special&&P.spCd<=0&&!P.aiming&&!P.jump){P.aiming=true;P.aimX=Math.sin(P.ry);P.aimZ=Math.cos(P.ry)}
  if(P.aiming){
   const l=Math.hypot(mx,mz);if(l>.2){P.aimX=mx/l;P.aimZ=mz/l}
   mx=mz=0;P.moving=false;
   if(!G.spHeld||(P.aimT=(P.aimT||0)+dt)>3){P.aimT=0;G.spHeld=false;P.aiming=false;const [tx,tz]=aimTarget(P);P.ry=Math.atan2(P.aimX,P.aimZ);P.spCd=SP.cd*P.cd;P.jump={t:0,dur:.5,sx:P.x,sz:P.z,tx,tz};P.swing=.3;P.combo=3}
  }
 }else if(G.req.special&&P.spCd<=0){
  P.spCd=SP.cd*P.cd;P.swing=.3;P.combo=3;SP.run(P);if(NET.role==='host')netBc({t:'fx',k:'sp',id:SP.id,w:'host',x:P.x,z:P.z,ry:P.ry});
 }
 if(P.jump){const J=P.jump;J.t+=dt;const u=Math.min(1,J.t/J.dur);P.x=J.sx+(J.tx-J.sx)*u;P.z=J.sz+(J.tz-J.sz)*u;P.y=Math.sin(Math.PI*u)*3.6;P.inv=Math.max(P.inv,.2);mx=mz=0;P.moving=false;if(u>=1){P.jump=null;P.y=0;groundSlam(P);if(NET.role==='host')netBc({t:'fx',k:'sp',id:'slam',w:'host',x:P.x,z:P.z,ry:P.ry})}}
 if(P.pulses>0){P.pulseT-=dt;if(P.pulseT<=0){P.pulseT=.28;P.pulses--;pushFx(P.x,P.z,4.2,'#8dffda');pushSlash(P.x,P.z,P.ry+P.pulses*1.7,3,1.4);P.swing=.3;P.combo=3;G.shake=Math.max(G.shake,.3);for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<4.2+ZDEF[z.type].scale*.4)hitZombie(z,14*P.dm*P.sd,5,P.x,P.z,.35)}}
 if(P.sPulses>0){P.sPulseT-=dt;P.inv=Math.max(P.inv,.2);if(P.sPulseT<=0){P.sPulseT=.17;P.sPulses--;pushFx(P.x,P.z,5.8,'#c084fc');pushSlash(P.x,P.z,P.ry+P.sPulses*2.1,3,1.9);P.swing=.3;P.combo=3;G.shake=Math.max(G.shake,.35);for(const z of alive())if(Math.hypot(z.x-P.x,z.z-P.z)<5.8+ZDEF[z.type].scale*.4)hitZombie(z,22*P.sM,4,P.x,P.z,.3,2)}}
 if(G.req.super&&P.sup>=100&&!P.jump&&!G.awk)startAwaken(P);
 if((G.attackHeld||G.req.attack)&&P.atkCd<=0&&P.dashT<=0&&!P.jump&&!P.aiming){
  const t=near(FAM(selectedWeapon)?70:5);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);
  P.combo=P.comboT>0?(P.combo%3)+1:1;const c=P.combo;
  P.comboT=.9;P.atkCd=(c===3?.55:.27)*currentWeapon().speed;const dkw=selectedWeapon==='darkblade',rw=!!FAM(selectedWeapon);P.swD=dkw?(c===3?.5:.3):.25;P.swing=P.swD;if(!(dkw&&c===3)&&!rw)pushSlash(P.x,P.z,P.ry,c,dkw?1.35:1);if(rw)rangedAtk(P,selectedWeapon,c,P.ry,P.dm*currentWeapon().damage,P.rg*currentWeapon().range,false);const twoHead=selectedWeapon==='dual'&&P.fuse>0;if(twoHead)pushSlash(P.x,P.z,P.ry+Math.PI,c,1);
  const fx=Math.sin(P.ry),fz=Math.cos(P.ry);if(!rw){P.kx+=fx*4.5;P.kz+=fz*4.5}let hit=0;const dk3=dkw&&c===3;if(dk3)P.dkSlam=.36;
  for(const z of alive()){if(dk3||rw)break;
   const dx=z.x-P.x,dz=z.z-P.z,d=Math.hypot(dx,dz);
   if(d<2.9*P.rg*currentWeapon().range+ZDEF[z.type].scale*.4&&(c===3||d<.1||(twoHead?Math.abs(dx*fx+dz*fz)/d>.1:(dx*fx+dz*fz)/d>.1))){hitZombie(z,(c===3?26:12)*P.dm*currentWeapon().damage,c===3?8:2.5,P.x,P.z,c===3?.55:.25);hit++;weaponProc(z,P)}
  }
  if(hit)G.shake=Math.max(G.shake,c===3?.5:.18);
 }
 G.req.attack=G.req.dash=G.req.special=G.req.super=false;
 let vx=mx*6*P.sp,vz=mz*6*P.sp;
 if(P.dashT>0){vx=P.dx*20;vz=P.dz*20;P.ry=Math.atan2(P.dx,P.dz);ghostCd-=dt;if(ghostCd<=0){pushGhost(P.x,P.z,P.ry);ghostCd=.025}}else if(cam.shiftLock){P.ry=cam.yaw+Math.PI}else if(P.moving&&P.swing<=0)P.ry=Math.atan2(mx,mz);
 if(P.aiming)P.ry=Math.atan2(P.aimX,P.aimZ);const kd=Math.exp(-9*dt);P.kx*=kd;P.kz*=kd;
 P.x+=(vx+P.kx)*dt;P.z+=(vz+P.kz)*dt;
 const lim=HALF-1;P.x=Math.max(-lim,Math.min(lim,P.x));
 P.z=Math.max(-lim,Math.min(lim,P.z));
 for(const z of G.zombies){
  if(!z.active)continue;
  if(z.dead){z.dying-=dt;if(z.dying<=0)z.active=false;continue}
  const d=ZDEF[z.type];
  z.freeze=Math.max(0,(z.freeze||0)-dt);z.slow=Math.max(0,(z.slow||0)-dt);if(z.burn>0){z.burn-=dt;z.burnT-=dt;if(z.burnT<=0){z.burnT=.5;hitZombie(z,7*z.burnM,0,z.x,z.z,0,1);if(z.dead)continue}}
  z.pop=Math.min(1,z.pop+dt*3);z.flash=Math.max(0,z.flash-dt*4);z.delay-=dt;z.stun-=dt;z.atkCd-=dt;if(z.type==='boss'&&z.delay<=0&&z.freeze<=0&&z.sum<1e8){z.sum-=dt;if(z.sum<=0){z.sum=(BOSSES[z.bi||0].sum||10);for(let q=0;q<2;q++)spawnOne('normal',z.x+(q?2:-2),z.z+1.5,waveMul(G.room+1,'normal'))}}
  const dk=Math.exp(-8*dt);z.vx*=dk;z.vz*=dk;z.x+=z.vx*dt;z.z+=z.vz*dt;
  const T=nearT(z);if(!T){z.busy=false;continue}
  const dx=T.x-z.x,dz=T.z-z.z,dist=Math.hypot(dx,dz)||1,reach=1.25*d.scale;
  z.busy=false;if(z.type==='boss'&&z.delay<=0&&z.freeze<=0)bossAbility(z,T,dt,dx,dz,dist);
  if(z.stun<=0&&z.delay<=0&&z.freeze<=0&&!z.busy){
   if(z.wind>0){z.wind-=dt;if(z.wind<=0){if(z.type==='boss'){pushFx(z.x,z.z,reach*1.4,'#ff4d4d');G.shake=Math.max(G.shake,.6)}if(dist<reach*1.4)hurtPlayer(d.dmg*z.dm,z.x,z.z,T)}}
   else if(dist>reach){const sl=z.slow>0?.45:1;z.x+=dx/dist*d.speed*z.sm*sl*dt;z.z+=dz/dist*d.speed*z.sm*sl*dt;z.walk+=dt*d.speed*z.sm}
   else if(z.atkCd<=0){z.wind=z.type==='boss'?.8:.45;z.atkCd=z.type==='boss'?2.2:1.3}
  }
 }
 const al=alive();
 for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){
  const a=al[i],b=al[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=.9*(ZDEF[a.type].scale+ZDEF[b.type].scale)/2;
  if(d<m){const p=(m-d)/2;a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p}
 }
 for(const z of al){z.x=Math.max(-lim,Math.min(lim,z.x));z.z=Math.max(-lim,Math.min(lim,z.z))}
 for(const t of G.texts)if(t.active){t.t+=dt;if(t.t>.9)t.active=false}
 for(const f of G.fx)if(f.active){f.t+=dt;if(f.t>.45)f.active=false}
 for(const s of G.slashes)if(s.active){s.t+=dt;if(s.t>.32)s.active=false}
 for(const g of G.ghosts)if(g.active){g.t+=dt;if(g.t>.4)g.active=false}
 for(const b of G.bolts)if(b.active){b.t+=dt;if(b.t>.35)b.active=false}
 for(const b of G.beams)if(b.active){b.t+=dt;if(b.t>.45)b.active=false}
 if(NET.role==='host'){try{netHostTick(dt)}catch(e){console.error('netHostTick',e)}}
 if(!G.cut&&!G.cleared&&NET.role==='off'&&CFG.mode==='level'&&CFG.level===10&&G.room+1>=LEVEL_WAVES[9]&&al.length<=1){startPushCut(P,al[0]);return}
 if(!G.cleared&&al.length===0&&G.zombies.every(z=>!z.active||z.dead)){
  G.cleared=true;G.waveBreak=7;
  const wv=G.room+1;if(P.down){P.down=false;P.hp=P.maxHp*.4;pushFx(P.x,P.z,5,'#6bff9a')}else P.hp=Math.min(P.maxHp,P.hp+(wv%5===0?P.maxHp*.4:15));
  if(NET.role==='host')netWaveClear(wv);
  if(CFG.mode==='level'&&wv>=LEVEL_WAVES[CFG.level-1]){if(LEVEL_REWARD[CFG.level]&&NET.role==='off')spawnDrop(P,LEVEL_REWARD[CFG.level]);else setPhase('win')}else{toast('Wave '+wv+' selesai! Wave berikutnya dalam 7 detik');if(NET.role==='off')offerUpgrades(wv%5===0);else netOfferUpg(wv%5===0)}
 }
 if(G.drop)dropTick(dt,P);
 if(G.winIn!=null){G.winIn-=dt;if(G.winIn<=0){G.winIn=null;setPhase('win')}}
 if(G.cleared&&G.phase==='play'&&!G.drop&&G.winIn==null){
  G.waveBreak=Math.max(0,G.waveBreak-dt);
  if(G.waveBreak<=0){
   if(NET.role==='host')netUpgClose();G.room++;spawnRoom();
   const nw=G.room+1;
   const unlock=nw===10?' Zombie baru: BRUTE!':nw===20?' Zombie baru: TOXIC!':nw===30?' Zombie baru: PHANTOM!':'';
   toast(((nw%5===0?'BOS! Wave ':'Wave ')+nw+' dimulai!'+unlock));
  }
 }
}
