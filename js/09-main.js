// Loop game, pencapaian, dan start (harus paling akhir)
// Bagian dari Zombie Invasion. Urutan muat ada di index.html — jangan diubah.
// loop
let errEl=null,errN=0;
function errShow(n,e){errN++;if(errN>40)return;try{console.error(n,e);if(!errEl){errEl=document.createElement('div');errEl.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#b00020;color:#fff;font:11px monospace;padding:3px 6px;pointer-events:none;white-space:pre-wrap';document.body.appendChild(errEl)}const st=String(e&&e.stack||'').split('\n').slice(0,3).join(' | ');errEl.textContent='ERR '+n+': '+(e&&e.message||e)+' '+st.slice(0,220)}catch(x){}}
addEventListener('error',ev=>errShow('global',ev.error||ev.message));

// ===== Pencapaian (achievements) + statistik =====
const ACH_T=[["kills", 50, 60, "🧟", "Pemula Pembasmi", "Rookie Slayer"], ["kills", 250, 150, "🧟", "Pemburu Zombie", "Zombie Hunter"], ["kills", 1000, 400, "🗡", "Penebas Handal", "Skilled Slasher"], ["kills", 5000, 1200, "💀", "Penyapu Kota", "City Sweeper"], ["kills", 20000, 4000, "👑", "Legenda Pembasmi", "Slayer Legend"], ["waves", 5, 80, "🌊", "Bertahan Hidup", "Survivor"], ["waves", 25, 300, "🌊", "Penjaga Gerbang", "Gatekeeper"], ["waves", 100, 1000, "🏰", "Benteng Terakhir", "Last Bastion"], ["waves", 300, 3000, "🛡", "Tak Terkalahkan", "Unbroken"], ["bossW", 10, 200, "📈", "Wave 10 Sekali Jalan", "Wave 10 In One Run"], ["bossW", 25, 700, "📈", "Wave 25 Sekali Jalan", "Wave 25 In One Run"], ["bossW", 50, 2000, "🚀", "Wave 50 Sekali Jalan", "Wave 50 In One Run"], ["bosses", 1, 150, "👹", "Pembunuh Bos", "Boss Killer"], ["bosses", 5, 500, "👹", "Pemburu Bos", "Boss Hunter"], ["bosses", 25, 2000, "🐉", "Bos? Sarapan Saja", "Bosses For Breakfast"], ["dashes", 25, 50, "💨", "Lincah", "Nimble"], ["dashes", 150, 200, "💨", "Bayangan", "Shadow"], ["dashes", 750, 800, "⚡", "Secepat Kilat", "Quick As Lightning"], ["supers", 1, 80, "✨", "Kebangkitan Pertama", "First Awakening"], ["supers", 10, 300, "✨", "Pemakai Super", "Super User"], ["supers", 50, 1200, "🌟", "Dewa Super", "Super God"], ["fin", 25, 60, "🌀", "Putaran Pertama", "First Spin"], ["fin", 200, 300, "🌀", "Penari Pedang", "Sword Dancer"], ["fin", 1000, 1000, "🌪", "Badai Pedang", "Blade Tornado"], ["wins", 1, 200, "🏆", "Kota Selamat", "City Saved"], ["wins", 5, 800, "🏆", "Pahlawan Level", "Level Hero"], ["wins", 10, 3000, "🥇", "Penakluk Semua Level", "All Levels Conquered"], ["min", 10, 60, "⏱", "Pemanasan", "Warming Up"], ["min", 60, 400, "⏱", "Pecandu Zombie", "Zombie Addict"], ["min", 300, 2000, "⏳", "Penghuni Kota", "City Dweller"], ["coins", 1000, 100, "🪙", "Kantong Terisi", "Pockets Full"], ["coins", 10000, 600, "💰", "Saudagar", "Merchant"], ["coins", 100000, 3000, "💎", "Raja Harta", "Treasure King"], ["deaths", 10, 100, "☠", "Jatuh Bangkit", "Fall And Rise"], ["weps", 3, 150, "⚔", "Kolektor Pedang", "Sword Collector"], ["weps", 6, 600, "⚔", "Gudang Senjata", "Armory"], ["abs", 3, 150, "🔮", "Ahli Ability", "Ability Adept"], ["abs", 6, 600, "🔮", "Penyihir Pedang", "Blade Mage"]],ACH_L={"kills": "Kalahkan {n} zombie", "waves": "Selesaikan {n} wave", "bossW": "Capai wave {n} dalam satu run", "bosses": "Kalahkan {n} bos", "dashes": "Dash {n} kali", "supers": "Pakai super {n} kali", "fin": "Lakukan {n} tebasan ke-3 (finisher)", "wins": "Menangkan {n} level", "min": "Main selama {n} menit", "coins": "Kumpulkan {n} koin", "deaths": "Tumbang {n} kali", "weps": "Miliki {n} pedang", "abs": "Miliki {n} ability"};
SAVE.st=Object.assign({kills:0,waves:0,bossW:0,bosses:0,dashes:0,supers:0,fin:0,wins:0,sec:0,coins:0,deaths:0},SAVE.st||{});if(!Array.isArray(SAVE.ach))SAVE.ach=[];if(!Array.isArray(SAVE.achC))SAVE.achC=[];
const achVal=k=>k==='min'?Math.floor(SAVE.st.sec/60):k==='weps'?SAVE.owned.length:k==='abs'?SAVE.abOwned.length:SAVE.st[k]||0;
const achId=(a,i)=>a[0]+a[1];
let achQ=[],achShow=0,achDirty=false,achPrev={k:0,cl:false,ph:'',dash:0,awk:false,sw:0,coins:SAVE.coins,chk:0,sv:0};
function achPopup(a){achQ.push(a)}
function achTick(dt){
 const P=G.P,ph=G.phase,st=SAVE.st;if(!P)return;
 if(ph==='play'&&!G.cut&&dt<.5){st.sec+=dt;achDirty=true}
 if(G.kills<achPrev.k)achPrev.k=G.kills;const dk=G.kills-achPrev.k;if(dk>0){if(dk<60)st.kills+=dk;achPrev.k=G.kills;achDirty=true}
 if(ph==='play'){
  if(G.cleared&&!achPrev.cl){st.waves++;st.bossW=Math.max(st.bossW,G.room+1);achDirty=true}
  achPrev.cl=G.cleared;
  if(P.dashT>0&&achPrev.dash<=0){st.dashes++;achDirty=true}achPrev.dash=P.dashT;
  if(G.awk&&!achPrev.awk){st.supers++;achDirty=true}achPrev.awk=!!G.awk;
  if(P.swing>0&&P.combo===3&&achPrev.sw<=0){st.fin++;achDirty=true}achPrev.sw=P.swing;
  for(const z of G.zombies){if(z.type==='boss'){if(z.dead&&z.active&&!z._ac){z._ac=1;st.bosses++;achDirty=true}else if(!z.dead)z._ac=0}}
 }else{achPrev.cl=false;achPrev.sw=0;achPrev.dash=0}
 if(ph!==achPrev.ph){if(ph==='over'&&achPrev.ph==='play'){st.deaths++;achDirty=true}if(ph==='win'&&achPrev.ph==='play'){st.wins++;achDirty=true}achPrev.ph=ph}
 const dc=SAVE.coins-achPrev.coins;if(dc>0&&dc<1e6){st.coins+=dc;achDirty=true}achPrev.coins=SAVE.coins;
 achPrev.chk-=dt;if(achPrev.chk<=0){achPrev.chk=.6;for(const a of ACH_T){const id=achId(a);if(!SAVE.ach.includes(id)&&achVal(a[0])>=a[1]){SAVE.ach.push(id);achPopup(a);achDirty=true}}}
 achPrev.sv-=dt;if(achDirty&&achPrev.sv<=0){achPrev.sv=8;achDirty=false;save()}
 const pop=$('achPop');if(achShow>0){achShow-=dt;if(achShow<=0)pop.classList.remove('on')}else if(achQ.length&&ph!=='menu'){const a=achQ.shift();pop.innerHTML='🏅 Pencapaian terbuka!<small>'+a[3]+' '+a[4]+'</small>';pop.classList.add('on');achShow=3.2;try{AU&&AU.play&&AU.play('coin')}catch(e){}}
}
function achRender(){
 const st=SAVE.st,done=SAVE.ach.length,ready=ACH_T.filter(a=>SAVE.ach.includes(achId(a))&&!SAVE.achC.includes(achId(a)));
 $('achTop').innerHTML='<div><b>'+done+'/'+ACH_T.length+'</b>Pencapaian</div><div><b>'+st.kills+'</b>Total zombie dikalahkan</div><div><b>'+st.bossW+'</b>Rekor wave sekali jalan</div>';
 const rows=ACH_T.map(a=>{const id=achId(a),v=Math.min(a[1],achVal(a[0])),ok=SAVE.ach.includes(id),cl=SAVE.achC.includes(id),pc=Math.round(v/a[1]*100);
  return '<div class="ach'+(ok?' done':'')+'"><i>'+a[3]+'</i><div><b>'+a[4]+'</b><small>'+ACH_L[a[0]].replace('{n}',a[1])+' · '+v+'/'+a[1]+'</small><div class="bar2"><u style="width:'+pc+'%"></u></div></div><button data-a="'+id+'"'+(ok&&!cl?'':' disabled')+'>'+(cl?'Diklaim':ok?'Klaim 🪙'+a[2]:'🪙'+a[2])+'</button></div>'}).join('');
 $('achList').innerHTML=(ready.length>1?'<button class="hub-btn go" id="achAll" style="padding:8px">Klaim semua ('+ready.length+')</button>':'')+rows;
}
function achClaim(id){const a=ACH_T.find(x=>achId(x)===id);if(!a||!SAVE.ach.includes(id)||SAVE.achC.includes(id))return;SAVE.achC.push(id);SAVE.coins+=a[2];achPrev.coins=SAVE.coins;save()}
$('hubAch').onclick=()=>{lobbyBusy=true;syncLock();G.joy.x=G.joy.z=0;achRender();$('achP').style.display='grid'};
$('achX').onclick=closePanels;
$('achList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='achAll'){for(const a of ACH_T)achClaim(achId(a))}else if(b.dataset.a)achClaim(b.dataset.a);achRender();$('hubCoin').textContent=SAVE.coins});

let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);const dt=(now-last)/1000;last=now;
 const sf=(n,f)=>{try{f()}catch(e){errShow(n,e)}};
 sf('update',()=>update(dt));sf('ach',()=>achTick(Math.min(dt,.5)));sf('cam',()=>camUpdate(Math.min(dt,.05)));sf('hubPose',()=>hubPose(now/1000));sf('render',()=>render(now/1000));sf('pUpdate',()=>pUpdate(Math.min(.05,dt)));sf('hubRender',()=>hubRender());sf('texts',()=>{floatTexts();nameTag()});sf('draw',()=>{if(G.phase!=='lobby'&&G.phase!=='menu')renderer.render(scene,camera)});
}
requestAnimationFrame(loop);
