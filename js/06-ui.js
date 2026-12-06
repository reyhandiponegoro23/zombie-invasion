// UI: kode hadiah, input, toko, papan misi, HUD, tombol
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
const CODES={'1awxk':{weapon:'darkblade'},'zigame':{ability:'zeus'}};
function redeemCode(raw){
 const k=String(raw||'').trim().toLowerCase(),c=CODES[k];
 if(!k)return{ok:false,msg:'Masukkan kode dulu.'};
 if(!c)return{ok:false,msg:'Kode tidak valid.'};
 SAVE.codes=Array.isArray(SAVE.codes)?SAVE.codes:[];
 const has=c.weapon?SAVE.owned.includes(c.weapon):SAVE.abOwned.includes(c.ability);
 if(SAVE.codes.includes(k)&&has)return{ok:false,msg:'Kode ini sudah kamu pakai.'};
 if(!SAVE.codes.includes(k))SAVE.codes.push(k);
 let name;
 if(c.weapon){if(!SAVE.owned.includes(c.weapon))SAVE.owned.push(c.weapon);selectedWeapon=c.weapon;SAVE.weapon=c.weapon;name=WEAPONS[c.weapon].name}
 else{if(!SAVE.abOwned.includes(c.ability))SAVE.abOwned.push(c.ability);SAVE.ability=c.ability;name=SPECIALS.find(x=>x.id===c.ability).name}
 save();return{ok:true,msg:'Berhasil! '+name+' didapat dan langsung dipakai.'};
}
function doRedeem(){const r=redeemCode($('codeIn').value),m=$('codeMsg');m.textContent=r.msg;m.className='hint '+(r.ok?'good':'bad');if(r.ok){$('codeIn').value='';AU.play('big');renderShop()}}
$('codeGo').onclick=doRedeem;$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')doRedeem()});
function renderAbility(){
 $('coinN2').textContent=SAVE.coins;const L=$('abList');L.innerHTML='';
 SPECIALS.forEach(sp=>{
  const own=SAVE.abOwned.includes(sp.id),eq=SAVE.ability===sp.id,d=document.createElement('div');d.className='wcard';
  d.innerHTML=`<div class="wb" style="--c:#b18cff"></div><div><b>${sp.name}</b><small>${sp.desc}</small><small class="su">Cooldown ${sp.cd}s${sp.aim?' \u00b7 bidik manual':''}</small></div>`;
  const b=document.createElement('button');b.className='sm';
  if(eq){b.textContent='Dipakai';b.disabled=true}
  else if(own){b.textContent='Pasang';b.onclick=()=>{SAVE.ability=sp.id;save();renderAbility()}}
  else if(sp.price==null){b.textContent='Hanya dari kode';b.disabled=true}
  else{b.textContent='Beli \ud83e\ude99'+sp.price;b.disabled=SAVE.coins<sp.price;b.onclick=()=>{if(SAVE.coins>=sp.price){SAVE.coins-=sp.price;SAVE.abOwned.push(sp.id);SAVE.ability=sp.id;save();renderAbility()}}}
  d.appendChild(b);L.appendChild(d)});
}
let wantOnline=false;
function renderMission(){
 if(CFG.level>maxLv())CFG.level=maxLv();
 const seg=(id,items,cur,fn)=>{const e=$(id);e.innerHTML='';items.forEach(([v,label,dis])=>{const b=document.createElement('button');b.textContent=label;if(v===cur)b.className='on';if(dis)b.disabled=true;else b.onclick=()=>{fn(v);save();renderMission()};e.appendChild(b)})};
 seg('netSeg',[[false,'Solo'],[true,'\ud83d\udc65 Online Co-op (Beta)']],wantOnline,v=>{wantOnline=v});
 $('missionClose').textContent=wantOnline?'Buat / Gabung Room \u25b6':'Mulai Arena \u25b6';
 seg('modeSeg',[['level','Level'],['infinity','Infinity']],CFG.mode,v=>{CFG.mode=v});
 $('lvlWrap').style.display=CFG.mode==='level'?'block':'none';
 seg('lvlSeg',LEVEL_WAVES.slice(0,VIS()).map((w,i)=>[i+1,(i+1>SAVE.lvlDone+1?'\ud83d\udd12 ':i+1<=SAVE.lvlDone?'\u2713 ':'')+'Lv '+(i+1)+' \u00b7 '+w+' wave'+(i===9?' \ud83c\udf0a':i>9?' \ud83c\udfdd':''),i+1>SAVE.lvlDone+1]),CFG.level,v=>{CFG.level=v});
 seg('diffSeg',Object.keys(DIFF).map(k=>[k,DIFF[k].name]),CFG.diff,v=>{CFG.diff=v});
 const D=DIFF[CFG.diff];
 const LV=CFG.mode==='level'?CFG.level-1:0;
 $('missionSum').textContent=(CFG.mode==='level'?'Level '+CFG.level+': selesaikan '+LEVEL_WAVES[CFG.level-1]+' wave (bos tiap 5 wave, tiap level bosnya berbeda). Level dikerjakan berurutan \u2014 menang untuk membuka level berikutnya. Makin tinggi level, zombie makin kuat (HP \u00d7'+(1+LV*.3).toFixed(2)+', damage \u00d7'+(1+LV*.12).toFixed(2)+', kecepatan naik, dan jenis zombie kuat muncul lebih awal).':'Infinity: bertahan sebanyak mungkin wave tanpa batas.')+' Kesulitan '+D.name+': zombie '+D.hp+'\u00d7 HP, '+D.dm+'\u00d7 damage, hadiah koin '+D.coin+'\u00d7, bar super terisi '+Math.round(D.sup*100)+'% dari kecepatan dasar. Rekor wave: '+(SAVE.best||0)+'.'+(CFG.mode==='level'&&LEVEL_REWARD[CFG.level]?' Hadiah level ini: '+WEAPONS[LEVEL_REWARD[CFG.level]].name+' (drop setelah wave terakhir; kalau sudah punya, diganti '+REWARD_COIN+' koin).':'');
}
function setPhase(p){
 if(NET.role==='host'&&(p==='over'||p==='win'))netBc({t:'end',p,room:G.room,kills:G.kills,time:G.time,rc:G.runCoins||0});
 G.phase=p;
 syncLock(false);
 $('hud').style.display=p==='play'||p==='pause'||p==='upgrade'?'block':'none';$('hud').classList.toggle('lobby',p==='lobby');if(p!=='lobby'){$('act').style.display='none';$('lobToast').style.display='none';$('shopP').style.display='none';$('missionP').style.display='none';$('abilityP').style.display='none'}
 $('upg').style.display=p==='upgrade'?'grid':'none';
 $('menu').style.display=p==='menu'?'grid':'none';
 $('lobbyP').style.display=p==='lobby'?'grid':'none';if(p==='lobby')renderLobby();
 $('pause').style.display=p==='pause'?'grid':'none';
 $('end').style.display=p==='over'||p==='win'?'grid':'none';
 if(p==='over'||p==='win'){
  const gain=CFG.mode==='infinity'?(G.runCoins||0):Math.round(((G.room+1)*12+G.kills*2)*DIFF[CFG.diff].coin*(p==='win'?1.5:1)*(1+(CFG.level-1)*.25));if(CFG.mode!=='infinity')SAVE.coins+=gain;SAVE.best=Math.max(SAVE.best||0,G.room+1);let unlockMsg='';if(p==='win'&&CFG.mode==='level'&&CFG.level>(SAVE.lvlDone||0)){SAVE.lvlDone=CFG.level;unlockMsg=CFG.level<LEVEL_WAVES.length?'Level '+(CFG.level+1)+' terbuka!':'Semua level selesai!'}save();
  $('et').textContent=p==='win'?(CFG.mode==='level'?'Level '+CFG.level+' Selesai!':'Kota Selamat!'):'Kamu Kalah';
  const s=Math.floor(G.time%60).toString().padStart(2,'0');
  $('er').innerHTML=`<li>Karakter: <b>${currentCharacter().name}</b></li><li>Senjata: <b>${currentWeapon().name}</b></li><li>Ability: <b>${SPECIALS[G.special].name}</b></li><li>Wave dicapai: <b>${G.room+1}</b></li><li>Mode: <b>${CFG.mode==='level'?'Level '+CFG.level:'Infinity'} · ${DIFF[CFG.diff].name}</b></li><li>Koin didapat: <b>+${gain}</b></li>${p==='win'&&G.reward?'<li>Hadiah: <b>'+(G.reward.coin?G.reward.name+' sudah dimiliki → +'+G.reward.coin+' koin':WEAPONS[G.reward.wid].name+' didapat! (pakai di Weapon Store)')+'</b></li>':''}<li>Zombie dikalahkan: <b>${G.kills}</b></li><li>Waktu: <b>${Math.floor(G.time/60)}:${s}</b></li><li>Peningkatan: <b>${G.ups.length?G.ups.join(', '):'—'}</b></li>${unlockMsg?'<li>Terbuka: <b>'+unlockMsg+'</b></li>':''}`;
 }
}
const touch=true; // UI mobile (joystick + tombol) selalu tampil di arena, juga di desktop
$('joy').style.display=$('tb').style.display=touch?'block':'none';$('joy').style.display=touch?'grid':'none';$('cds').style.display=touch?'none':'flex';
const weaponOrder=['sword','dual','greatblade','energy','staff','bow','storm','toxic','fire','hunt'];
const weaponDescriptions={
 sword:'Seimbang untuk serangan dan kecepatan.',
 dual:'Dua bilah ringan dengan serangan cepat.',
 greatblade:'Pedang besar dengan damage tinggi.',
 energy:'Bilah energi dengan jangkauan luas.',
 staff:'Tongkat sihir: bola sihir jarak jauh, kombo ke-3 bola besar menembus.',
 bow:'Busur: panah menembus lurus, kombo menyebar jadi 5 panah.',
 storm:'Tongkat Petir: petir berantai melompat ke 4 zombie, kombo ke-3 tiga sambaran dari langit.',
 toxic:'Tongkat Racun: bola racun meledak jadi genangan beracun yang melukai dan memperlambat zombie.',
 fire:'Busur Api: panah api meledak dan membakar area, kombo ke-3 panah meteor.',
 hunt:'Busur Pemburu: panah mengejar sendiri, tiap panah memilih zombie berbeda; kombo ke-3 tujuh panah.'
};
const weaponSvg=(id)=>{
 const grad=id==='dual'?'purpleGrad':'iceGrad';
 const blade=(x)=>`<g transform="translate(${x} 0)"><path d="M110 15 L121 92 L110 111 L99 92 Z" fill="url(#${grad})" stroke="#e8e8ff" stroke-width="2"/><path d="M110 15 L110 108" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M88 103 L132 103 L126 112 L94 112 Z" fill="#b7a8d8" stroke="#252033" stroke-width="2"/><path d="M110 112 L110 143" stroke="#c8b8a0" stroke-width="8" stroke-linecap="round"/><path d="M99 145 L121 145" stroke="#e2d5c2" stroke-width="5" stroke-linecap="round"/></g>`;
 const defs='<defs><linearGradient id="iceGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#8eeaff"/><stop offset="1" stop-color="#2875ff"/></linearGradient><linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#d7a0ff"/><stop offset="1" stop-color="#7b20ff"/></linearGradient><linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4a6"/><stop offset=".5" stop-color="#ffc52b"/><stop offset="1" stop-color="#e66b16"/></linearGradient><linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#a4ffff"/><stop offset="1" stop-color="#19b9ff"/></linearGradient><linearGradient id="fireGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3a0"/><stop offset=".4" stop-color="#ffb000"/><stop offset="1" stop-color="#ff3b1a"/></linearGradient><linearGradient id="frostGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#9fe8ff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient><linearGradient id="katGrad" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff"/><stop offset=".55" stop-color="#ffd9ec"/><stop offset="1" stop-color="#ff9ac8"/></linearGradient><filter id="blurG"><feGaussianBlur stdDeviation="4"/></filter></defs>';
 const S={
  dual:blade(-28)+blade(28),
  sword:blade(0),
  greatblade:'<g><path d="M110 6 L128 24 L133 98 L110 116 L87 98 L92 24 Z" fill="url(#goldGrad)" stroke="#fff3c4" stroke-width="2"/><path d="M110 24 L110 108" stroke="#fff" opacity=".75" stroke-width="3"/><path d="M122 50 l6 0 M92 70 l6 0 M122 86 l6 0" stroke="#d98a10" stroke-width="5"/><path d="M68 100 L152 100 L144 114 L76 114 Z" fill="#8a5a12" stroke="#2a1608" stroke-width="2"/><circle cx="110" cy="107" r="6" fill="#ff3b3b" stroke="#fff" stroke-width="1.5"/><rect x="101" y="114" width="18" height="30" rx="4" fill="#3a2418"/><circle cx="110" cy="148" r="8" fill="#e8a21a" stroke="#2a1608" stroke-width="2"/></g>',
  energy:'<g><rect x="94" y="8" width="32" height="96" rx="16" fill="#c084fc" opacity=".6" filter="url(#blurG)"/><rect x="101" y="12" width="18" height="92" rx="9" fill="url(#energyGrad)" stroke="#fff" stroke-width="2"/><rect x="108" y="16" width="4" height="84" rx="2" fill="#fff"/><g fill="none" stroke="#d6f6ff" stroke-width="2" opacity=".85"><ellipse cx="110" cy="38" rx="19" ry="5"/><ellipse cx="110" cy="62" rx="19" ry="5"/><ellipse cx="110" cy="86" rx="19" ry="5"/></g><rect x="82" y="103" width="56" height="9" rx="3" fill="#5b6bff" stroke="#1a1f4a" stroke-width="2"/><rect x="103" y="112" width="14" height="32" rx="3" fill="#2b2f4a"/><circle cx="110" cy="149" r="7" fill="#4df0ff"/></g>',
  katana:'<g transform="rotate(9 110 80)"><path d="M114 6 Q126 56 106 104 L98 104 Q114 58 108 14 Z" fill="url(#katGrad)" stroke="#fff" stroke-width="1.5"/><path d="M111 20 Q120 58 103 100" stroke="#ff7ab8" stroke-width="2" fill="none"/><ellipse cx="102" cy="107" rx="18" ry="5" fill="#d4af37" stroke="#3a2a08" stroke-width="2"/><rect x="97" y="110" width="11" height="36" rx="3" fill="#1a1a24"/><path d="M97 118 L108 124 M97 128 L108 134 M97 138 L108 144" stroke="#c0213c" stroke-width="3"/><circle cx="102" cy="150" r="5" fill="#c0213c"/></g>',
  flame:'<g><path d="M110 2 Q122 24 116 40 Q132 30 127 58 L129 100 L110 116 L91 100 L93 58 Q88 30 104 40 Q98 24 110 2 Z" fill="url(#fireGrad)" stroke="#fff3a0" stroke-width="2"/><path d="M110 32 Q119 62 110 106 Q101 62 110 32 Z" fill="#fff3a0" opacity=".85"/><path d="M78 102 L142 102 L136 114 L84 114 Z" fill="#8a1c0c" stroke="#2a0a06" stroke-width="2"/><path d="M80 100 l-6 -12 l12 6 Z M140 100 l6 -12 l-12 6 Z" fill="#ffb000"/><rect x="102" y="114" width="16" height="30" rx="4" fill="#4a1410"/><circle cx="110" cy="148" r="7" fill="#ff7a2f" stroke="#2a0a06" stroke-width="2"/></g>',
  darkblade:'<g><circle cx="110" cy="62" r="46" fill="#7a2cff" opacity=".22"/><path d="M110 2 L132 28 L126 100 L110 120 L94 100 L88 28 Z" fill="#1b1030" stroke="#b04dff" stroke-width="3" stroke-linejoin="round"/><path d="M110 14 L110 108" stroke="#e9c9ff" stroke-width="3" opacity=".85"/><path d="M88 28 L68 42 L90 48 M132 28 L152 42 L130 48" fill="#1b1030" stroke="#b04dff" stroke-width="3" stroke-linejoin="round"/><path d="M95 70 L84 78 L96 82 M125 70 L136 78 L124 82" fill="none" stroke="#7a2cff" stroke-width="3"/><rect x="82" y="112" width="56" height="10" rx="3" fill="#ffd23f" stroke="#7a5a00" stroke-width="2"/><rect x="104" y="122" width="12" height="28" fill="#120a1f" stroke="#b04dff" stroke-width="2"/><circle cx="110" cy="152" r="6" fill="#b04dff"/></g>',
  staff:'<g><circle cx="110" cy="30" r="30" fill="#b04dff" opacity=".3"/><rect x="105" y="48" width="10" height="102" rx="3" fill="#7a5230" stroke="#2b1b0e" stroke-width="2"/><rect x="99" y="86" width="22" height="12" rx="2" fill="#ffd23f" stroke="#7a5a00" stroke-width="2"/><path d="M88 28 Q92 52 110 54 Q128 52 132 28" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/><path d="M110 4 L126 30 L110 56 L94 30 Z" fill="#c77dff" stroke="#fff" stroke-width="2"/><path d="M110 14 L118 30 L110 46 L102 30 Z" fill="#fff"/><path d="M60 24 l5 8 M158 20 l-5 8 M150 52 l6 4" stroke="#e6c8ff" stroke-width="3" stroke-linecap="round"/></g>',
  bow:'<g><path d="M80 6 Q150 80 80 154" fill="none" stroke="#5a3a18" stroke-width="11" stroke-linecap="round"/><path d="M82 10 Q146 80 82 150" fill="none" stroke="#c98a3c" stroke-width="4" stroke-linecap="round"/><path d="M80 6 L80 154" stroke="#fff" stroke-width="2"/><rect x="118" y="66" width="14" height="28" rx="3" fill="#ffd23f" stroke="#7a5a00" stroke-width="2"/><path d="M44 80 L150 80" stroke="#c9a26b" stroke-width="5"/><path d="M146 70 L168 80 L146 90 Z" fill="#dfe9ff" stroke="#fff" stroke-width="1.5"/><path d="M44 80 L56 70 M44 80 L56 90 M54 80 L66 70 M54 80 L66 90" stroke="#ff4d6d" stroke-width="4"/></g>',
  frost:'<g><path d="M110 4 L125 30 L122 98 L110 116 L98 98 L95 30 Z" fill="url(#frostGrad)" stroke="#fff" stroke-width="2"/><path d="M110 12 L110 108" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M96 44 L80 36 L96 60 Z M124 62 L142 52 L124 80 Z M97 78 L82 76 L97 92 Z" fill="#e8fbff" stroke="#7ad7ff" stroke-width="1.5"/><path d="M80 102 L140 102 L134 114 L86 114 Z" fill="#9ad8ff" stroke="#17395e" stroke-width="2"/><path d="M82 100 l-6 -14 l12 8 Z M138 100 l6 -14 l-12 8 Z" fill="#e8fbff"/><rect x="102" y="114" width="16" height="30" rx="4" fill="#27406a"/><circle cx="110" cy="148" r="7" fill="#bfefff" stroke="#17395e" stroke-width="2"/></g>'
 };
 Object.assign(S,{storm:'<g><circle cx="110" cy="40" r="34" fill="#4db8ff" opacity=".25"/><rect x="105" y="52" width="10" height="98" rx="3" fill="#2b3f6b" stroke="#0f1a33" stroke-width="2"/><path d="M105 70 L115 70 M105 90 L115 90 M105 110 L115 110" stroke="#7ad7ff" stroke-width="3"/><path d="M88 24 Q96 52 110 56 Q124 52 132 24" fill="none" stroke="#9fd8ff" stroke-width="5" stroke-linecap="round"/><path d="M88 24 L84 10 M132 24 L136 10" stroke="#9fd8ff" stroke-width="5" stroke-linecap="round"/><path d="M116 6 L98 40 L110 40 L102 70 L128 30 L114 30 Z" fill="#fff7a0" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M70 40 L82 34 L76 46 L90 42 M150 40 L138 34 L144 46 L130 42" fill="none" stroke="#7ad7ff" stroke-width="3" stroke-linecap="round"/></g>',toxic:'<g><path d="M112 150 Q98 120 114 100 Q126 80 108 58" fill="none" stroke="#4a3320" stroke-width="10" stroke-linecap="round"/><path d="M112 150 Q98 120 114 100 Q126 80 108 58" fill="none" stroke="#6b8f2a" stroke-width="4" stroke-dasharray="6 8" stroke-linecap="round"/><path d="M84 30 Q84 10 110 8 Q136 10 136 30 Q136 52 110 56 Q84 52 84 30 Z" fill="#2b4a1a" stroke="#1a2d10" stroke-width="3"/><circle cx="110" cy="30" r="18" fill="#7dff5a" opacity=".85"/><circle cx="103" cy="26" r="4" fill="#d8ff9a"/><circle cx="118" cy="34" r="3" fill="#d8ff9a"/><path d="M96 18 L100 26 M124 18 L120 26" stroke="#1a2d10" stroke-width="3"/><path d="M100 54 Q98 70 100 76 M118 56 Q121 68 118 78" stroke="#7dff5a" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="70" cy="40" r="6" fill="#7dff5a" opacity=".7"/><circle cx="150" cy="26" r="8" fill="#7dff5a" opacity=".6"/><circle cx="158" cy="54" r="4" fill="#d8ff9a" opacity=".8"/></g>',fire:'<g><path d="M80 6 Q150 80 80 154" fill="none" stroke="#5a2a12" stroke-width="10" stroke-linecap="round"/><path d="M82 10 Q146 80 82 150" fill="none" stroke="#ff7a2f" stroke-width="4" stroke-linecap="round"/><path d="M126 30 Q140 22 134 42 Q150 36 142 58 Q132 50 126 30 Z M132 100 Q148 96 140 122 Q128 114 132 100 Z" fill="#ffd23f" stroke="#ff4d1a" stroke-width="2"/><path d="M80 6 L80 154" stroke="#ffe9b0" stroke-width="2"/><path d="M40 80 L132 80" stroke="#c9a26b" stroke-width="5"/><path d="M132 68 Q150 62 148 80 Q150 98 132 92 Z" fill="#ff7a2f" stroke="#ffd23f" stroke-width="3"/><path d="M136 74 Q146 80 136 86 Z" fill="#fff3a0"/><path d="M40 80 L52 70 M40 80 L52 90" stroke="#ffd23f" stroke-width="4"/><path d="M60 74 Q50 62 62 52 M74 76 Q70 60 82 52" stroke="#ff7a2f" stroke-width="3" fill="none" opacity=".7"/></g>',hunt:'<g><path d="M64 6 Q72 40 94 60 L94 100 Q72 120 64 154" fill="none" stroke="#c07bff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 6 L64 154" stroke="#fff" stroke-width="1.5" opacity=".8"/><rect x="88" y="68" width="12" height="24" rx="3" fill="#ff6bd5" stroke="#7a1f66" stroke-width="2"/><circle cx="158" cy="80" r="24" fill="none" stroke="#ff6bd5" stroke-width="3"/><circle cx="158" cy="80" r="12" fill="none" stroke="#ff6bd5" stroke-width="3"/><circle cx="158" cy="80" r="3" fill="#fff"/><path d="M158 48 L158 62 M158 98 L158 112 M126 80 L140 80 M176 80 L190 80" stroke="#ff6bd5" stroke-width="3"/><path d="M70 80 L150 80" stroke="#e9c9ff" stroke-width="4"/><path d="M72 52 Q110 40 150 70 M72 108 Q110 120 150 90" fill="none" stroke="#ff6bd5" stroke-width="3" stroke-dasharray="5 5"/><path d="M150 74 L164 80 L150 86 Z" fill="#fff"/></g>'});
 return `<svg viewBox="0 0 220 160" role="img" aria-label="${WEAPONS[id].name}">${defs}${S[id]||S.sword}</svg>`;
};
function renderWeapon(){
 const w=currentWeapon(),idx=weaponOrder.indexOf(selectedWeapon);
 $('weaponName').textContent=w.name;
 $('weaponDesc').textContent=weaponDescriptions[selectedWeapon];
 $('weaponArt').innerHTML=weaponSvg(selectedWeapon);
 [...$('weaponDots').children].forEach((d,i)=>d.classList.toggle('active',i===idx));
}
function cycleWeapon(dir){const i=weaponOrder.indexOf(selectedWeapon);selectedWeapon=weaponOrder[(i+dir+weaponOrder.length)%weaponOrder.length];renderWeapon()}
$('weaponPrev').onclick=()=>cycleWeapon(-1);
$('weaponNext').onclick=()=>cycleWeapon(1);
let swipeStartX=null;
$('weaponStage').addEventListener('touchstart',e=>{swipeStartX=e.touches[0].clientX},{passive:true});
$('weaponStage').addEventListener('touchend',e=>{if(swipeStartX===null)return;const dx=e.changedTouches[0].clientX-swipeStartX;if(Math.abs(dx)>35)cycleWeapon(dx<0?1:-1);swipeStartX=null},{passive:true});
renderWeapon(); $('go').addEventListener('click',()=>{try{if(matchMedia('(pointer:coarse)').matches){const el=document.documentElement;Promise.resolve(el.requestFullscreen?el.requestFullscreen():0).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}}catch(e){}});$('go').onclick=enterLobby;$('again').onclick=()=>{if(NET.role==='guest'){$('again').textContent='Menunggu host…';return}if(NET.role==='host'&&NET.players.size)netHostStart(true);else startRun()};$('toLobby').onclick=enterLobby;$('act').onclick=doAct;$('shopClose').onclick=closePanels;$('hubArena').onclick=openMission;$('hubSword').onclick=openShop;$('hubAbility').onclick=openAbility;$('shopX').onclick=closePanels;$('missionX').onclick=closePanels;$('abilityX').onclick=closePanels;$('abilityClose').onclick=closePanels;['shopP','missionP','abilityP'].forEach(id=>$(id).addEventListener('pointerdown',e=>{if(e.target===$(id))closePanels()}));$('missionClose').onclick=startFromBoard;$('resume').onclick=togglePause;$('pb').onclick=togglePause;$('zi').onclick=()=>{cam.dist=Math.max(1,cam.dist-1.5)};$('zo').onclick=()=>{cam.dist=Math.min(24,cam.dist+1.5)};
$('tomenu').onclick=enterLobby;
function renderUpg(){const c=$('uc');c.innerHTML='';choices.forEach((u,i)=>{const b=document.createElement('button');b.innerHTML=`${u[0]}<small>${u[1]}</small>`;b.onclick=()=>pick(i);c.appendChild(b)})}
function hud(){
 const P=G.P,full=P.sup>=100;
 $('hp').firstChild.style.width=P.hp/P.maxHp*100+'%';$('hp').lastChild.textContent=`HP ${Math.ceil(P.hp)}/${P.maxHp}`;
 const fzd=P.fuse>0;$('sp').firstChild.style.width=(fzd?P.fuse/30*100:P.sup)+'%';$('sp').lastChild.textContent=fzd?'PEDANG ASSASSIN '+Math.ceil(P.fuse)+'s':full?SUPERS[selectedWeapon].name.toUpperCase()+' SIAP! (E)':'SUPER';$('loadoutHud').textContent=currentCharacter().name+' \u00b7 '+currentWeapon().name+' \u00b7 '+SPECIALS[G.special].name+(CFG.mode==='infinity'?' \u00b7 \ud83e\ude99 +'+(G.runCoins||0):'');$('bU').textContent=SUPERS[selectedWeapon].name;$('bU').style.fontSize='10px';$('sp').classList.toggle('full',full&&!fzd);$('sp').classList.toggle('fused',fzd);
 $('rm').textContent='Wave '+(G.room+1)+(CFG.mode==='level'?'/'+LEVEL_WAVES[CFG.level-1]:'')+((G.room+1)%5===0?' \u2014 BOS: '+BOSSES[bossIndex(G.room+1)].name:'');
 const bz=G.zombies.find(z=>z.active&&!z.dead&&z.type==='boss'),bb=$('bb');bb.style.display=bz?'block':'none';if(bz)bb.firstChild.style.width=Math.max(0,bz.hp/bz.maxHp*100)+'%';$('rs').textContent=G.drop?'Ambil hadiah yang bersinar di arena!':G.winIn!=null?'Hadiah didapat!':G.cleared?'Wave berikutnya: '+Math.ceil(G.waveBreak)+' detik':'Kalahkan semua zombie!';
 const tt=$('toast');tt.style.display=G.toast.t>0?'block':'none';tt.textContent=G.toast.text;
 const SPd=SPECIALS[G.special],sF=Math.max(0,Math.min(1,P.spCd/(SPd.cd*P.cd)));$('cdS').childNodes[1].textContent=SPd.name;$('bS').textContent=SPd.name;$('bS').style.fontSize='11px';
 const set=(id,f,txt)=>{const e=$(id);e.querySelector('u').style.height=f*100+'%';e.querySelector('em').textContent=txt||''};
 set('cdD',0,'');set('cdS',sF,Math.ceil(Math.max(0,P.spCd)));
 $('bD').classList.remove('off');$('bS').classList.toggle('off',sF>0);$('bU').classList.toggle('off',!full);
}
setInterval(()=>{if(G.phase==='play'||G.phase==='pause')hud()},80);
// input
function hasMouseLock(){
 return document.pointerLockElement===document.body ||
        document.pointerLockElement===renderer.domElement;
}
var lockManual=false;
function lockWanted(){return cam.shiftLock&&G.phase==='play'}
// Satu fungsi yang menyamakan status pointer lock dengan kebutuhan game (play/lobi aktif + Shift Lock ON).
function syncLock(manual){
 const has=hasMouseLock(),want=lockWanted();
 if(want&&!has){
  const t=document.body;
  if(t.requestPointerLock){
   lockManual=!!manual;
   try{const r=t.requestPointerLock();if(r&&typeof r.catch==='function')r.catch(()=>{})}catch(err){}
  }
 }else if(!want&&has&&document.exitPointerLock){
  document.exitPointerLock();
 }
}
function setShiftLock(on){
 cam.shiftLock=!!on;
 $('sl').classList.toggle('active',cam.shiftLock);
 $('sl').textContent=cam.shiftLock?'SHIFT LOCK: ON':'SHIFT LOCK: OFF';
 $('sl').setAttribute('aria-pressed',String(cam.shiftLock));
 syncLock(true);
}
$('sl').addEventListener('click',()=>setShiftLock(!cam.shiftLock));
document.addEventListener('pointerlockchange',()=>{
 const locked=hasMouseLock();
 document.body.classList.toggle('pointer-locked',locked);
 // Lock dilepas browser (mis. tekan Esc) saat bermain: jeda game, klik/lanjut akan mengunci lagi.
 if(!locked&&G.phase==='play'&&cam.shiftLock)setPhase('pause');
});
document.addEventListener('pointerlockerror',()=>{
 // Shift Lock tetap ON; klik berikutnya mencoba mengunci lagi. Klik kanan tetap jadi kontrol kamera cadangan.
 if(lockManual)toast('Mouse lock ditolak browser \u2014 klik layar sekali lagi, atau tahan klik kanan untuk memutar kamera');
});
// Klik di area game saat Shift Lock ON tapi mouse belum terkunci: kunci ulang.
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&lockWanted()&&!hasMouseLock()&&!e.target.closest('button,.panel'))syncLock(true)});
addEventListener('mousemove',e=>{
 if(hasMouseLock()&&lockWanted()){
  cam.yaw-=e.movementX*.0028;
  cam.pitch=Math.max(-.08,Math.min(1.25,cam.pitch+e.movementY*.0022));
 }
});
addEventListener('keydown',e=>{
 if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
 if(e.code==='Space')e.preventDefault();if(e.repeat)return;G.keys[e.code]=true;
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){if(G.phase==='play')setShiftLock(!cam.shiftLock)}
 if(e.code==='KeyQ')G.req.dash=true;if(e.code==='KeyR'){G.req.special=true;G.spHeld=true}if(e.code==='KeyE'){if(G.phase==='lobby')doAct();else G.req.super=true}
 if(e.code==='Escape'&&G.phase==='lobby'&&lobbyBusy){closePanels();return}
 if(e.code==='Escape'||e.code==='KeyP')togglePause();
 if(e.code==='Equal'||e.code==='NumpadAdd')cam.dist=Math.max(1,cam.dist-1.5);
 if(e.code==='Minus'||e.code==='NumpadSubtract')cam.dist=Math.min(24,cam.dist+1.5);
});
addEventListener('keyup',e=>{G.keys[e.code]=false;if(e.code==='KeyR')G.spHeld=false});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&G.phase==='play'&&!e.target.closest('button,#joy')){clearTimeout(mT);G.attackHeld=true;G.req.attack=true}});
let mT=0;addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){clearTimeout(mT);mT=setTimeout(()=>{G.attackHeld=false},140)}});
const relAll=()=>{G.attackHeld=false;G.spHeld=false;for(const k in G.keys)G.keys[k]=false};document.addEventListener('visibilitychange',relAll);['touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(!e.touches.length)setTimeout(relAll,160)},{passive:true}));
addEventListener('blur',()=>{G.attackHeld=false;G.spHeld=false;for(const k in G.keys)G.keys[k]=false;if(G.phase==='play'&&NET.role==='off')setPhase('pause')});
addEventListener('contextmenu',e=>e.preventDefault());
const drags=new Map();
addEventListener('pointerdown',e=>{
 if(G.phase!=='play'&&G.phase!=='lobby')return;
 // Jika pointer lock aktif, gerakkan kamera dari movementX/Y.
 // Jika browser menolak pointer lock, klik kanan tetap bisa memutar kamera.
 const rightDrag=e.pointerType==='mouse'&&e.button===2&&!hasMouseLock();
 const touchDrag=e.pointerType!=='mouse'&&!e.target.closest('button,#joy,#sl,.panel');
 if(rightDrag||touchDrag)drags.set(e.pointerId,[e.clientX,e.clientY]);
});
addEventListener('pointermove',e=>{const d=drags.get(e.pointerId);if(!d)return;
 if(e.pointerType!=='mouse'&&drags.size>=2){
  const other=[...drags.entries()].find(([id])=>id!==e.pointerId);
  if(other){
   const o=other[1],before=Math.hypot(d[0]-o[0],d[1]-o[1]),after=Math.hypot(e.clientX-o[0],e.clientY-o[1]);
   cam.dist=Math.max(1,Math.min(24,cam.dist-(after-before)*.03));
  }
 }else{
  cam.yaw-=(e.clientX-d[0])*.006;
  cam.pitch=Math.max(-.08,Math.min(1.25,cam.pitch+(e.clientY-d[1])*.005));
 }
 d[0]=e.clientX;d[1]=e.clientY;
});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>drags.delete(e.pointerId)));
addEventListener('wheel',e=>{cam.dist=Math.max(1,Math.min(24,cam.dist+e.deltaY*.01))},{passive:true});
const hold=(id,down,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();down()});if(up)['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,up))};
{const bA=$('bA');let aT=0;bA.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(aT);G.attackHeld=true;G.req.attack=true;try{bA.setPointerCapture(e.pointerId)}catch(_){}});['pointerup','pointercancel','lostpointercapture'].forEach(n=>bA.addEventListener(n,()=>{clearTimeout(aT);aT=setTimeout(()=>{G.attackHeld=false},140)}))}hold('bD',()=>G.req.dash=true);hold('bS',()=>{G.req.special=true;G.spHeld=true},()=>{G.spHeld=false});hold('bU',()=>G.req.super=true);
const joy=$('joy'),knob=$('knob');
const jset=e=>{const r=joy.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/50,dy=(e.clientY-r.top-r.height/2)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}
 G.joy.x=dx;G.joy.z=dy;knob.style.transform=`translate(${dx*40}px,${dy*40}px)`};
const jend=()=>{G.joy.x=G.joy.z=0;knob.style.transform='none'};
joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);jset(e)});
joy.addEventListener('pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))jset(e)});
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
