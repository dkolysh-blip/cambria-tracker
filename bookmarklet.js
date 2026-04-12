// Cambria Tracker — Bookmarklet
// Запусти на lobby.cambria.gg — откроет трекер в отдельном окне
(function(){
  if(window._cambriaTrackerWin && !window._cambriaTrackerWin.closed){
    window._cambriaTrackerWin.focus(); return;
  }
  const BASE='https://lobby-api.cambria.gg:443';
  const DB_KEY='cambria_db_v7', SYNC_KEY='cambria_sync_v7';

  const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>⚔ Cambria Tracker</title>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{
  --gold:#F0A500;--gold2:#FFD166;--goldbg:rgba(240,165,0,0.08);--goldb:rgba(240,165,0,0.2);--goldbh:rgba(240,165,0,0.5);
  --teal:#0FA870;--tealbg:rgba(15,168,112,0.1);
  --blue:#3B82F6;--bluebg:rgba(59,130,246,0.1);
  --red:#EF4444;
  --bg:#0C0C0F;--card:#111116;--raised:#17171E;--hover:#1E1E28;
  --b:rgba(255,255,255,0.06);--bg2:rgba(240,165,0,0.18);
  --t1:#F4F4F6;--t2:#9090A0;--t3:#555568;
  --px:'Press Start 2P',monospace;--body:'Outfit',sans-serif;--mono:'JetBrains Mono',monospace;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;overflow:hidden}
body{background:var(--bg);color:var(--t1);font-family:var(--body);font-size:14px;display:flex;flex-direction:column}
body::before{content:'';position:fixed;inset:0;background-image:linear-gradient(rgba(240,165,0,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,0.015) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;z-index:0}
/* HEADER */
.hdr{padding:12px 16px;border-bottom:1px solid var(--b);display:flex;align-items:center;gap:10px;background:#0d0d11;flex-shrink:0;position:relative;z-index:1}
.hdr::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,var(--gold),transparent 60%)}
.logo-ico{font-size:18px}
.logo-title{font-family:var(--px);font-size:8px;color:var(--gold);letter-spacing:2px}
.logo-sub{font-size:10px;color:var(--t3);margin-top:2px}
.hdr-right{margin-left:auto;display:flex;align-items:center;gap:8px}
.btn{display:flex;align-items:center;gap:6px;padding:7px 12px;background:var(--goldbg);border:1px solid var(--goldb);border-radius:7px;color:var(--gold);font-size:11px;font-weight:600;font-family:var(--body);cursor:pointer;transition:all .15s}
.btn:hover{background:rgba(240,165,0,.15);border-color:var(--goldbh)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn svg{flex-shrink:0}
.btn.spinning svg{animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
/* STATUS */
.status{padding:6px 16px;background:var(--card);border-bottom:1px solid var(--b);font-size:11px;color:var(--t2);display:flex;align-items:center;gap:7px;flex-shrink:0;position:relative;z-index:1}
.dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.dot-green{background:var(--teal);box-shadow:0 0 6px rgba(15,168,112,.6)}
.dot-amber{background:var(--gold)}
.dot-red{background:var(--red)}
.dot-gray{background:var(--t3)}
/* STATS */
.db-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px 12px;background:var(--card);border-bottom:1px solid var(--b);flex-shrink:0;position:relative;z-index:1}
.db-card{background:var(--raised);border-radius:8px;padding:8px 10px;text-align:center}
.db-num{font-size:18px;font-weight:700;color:var(--t1);line-height:1}
.db-num.acc{color:var(--gold)}
.db-lbl{font-size:9px;color:var(--t3);margin-top:3px}
/* SEARCH */
.search-wrap{padding:10px 12px;border-bottom:1px solid var(--b);background:var(--card);flex-shrink:0;position:relative;z-index:1}
.search-box{display:flex;background:var(--raised);border:1px solid var(--bg2);border-radius:10px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.search-box:focus-within{border-color:var(--gold);box-shadow:0 0 0 2px rgba(240,165,0,.1)}
.search-ic{display:flex;align-items:center;padding:0 12px;color:var(--t3);flex-shrink:0}
.search-in{flex:1;height:36px;background:transparent;border:none;outline:none;font-size:13px;font-family:var(--body);color:var(--t1)}
.search-in::placeholder{color:var(--t3)}
.search-go{height:36px;padding:0 16px;background:var(--gold);border:none;color:#1a0e00;font-size:12px;font-weight:700;font-family:var(--body);cursor:pointer}
.search-go:hover{background:var(--gold2)}
.dropdown{position:absolute;left:12px;right:12px;top:100%;background:var(--raised);border:1px solid var(--bg2);border-top:none;border-radius:0 0 10px 10px;overflow:hidden;z-index:100;margin-top:-2px}
.drop-item{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--b);transition:background .1s}
.drop-item:last-child{border-bottom:none}
.drop-item:hover{background:var(--hover)}
.drop-av{width:26px;height:26px;border-radius:50%;background:var(--goldbg);border:1px solid var(--goldb);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:var(--gold);flex-shrink:0}
/* CONTENT */
.content{flex:1;overflow-y:auto;padding:12px;position:relative;z-index:1}
/* BADGES */
.badge{display:inline-flex;align-items:center;gap:3px;font-size:9px;font-weight:600;padding:2px 7px;border-radius:20px;border:1px solid}
.badge-g{background:rgba(240,165,0,.12);color:var(--gold);border-color:rgba(240,165,0,.3)}
.badge-t{background:var(--tealbg);color:var(--teal);border-color:rgba(15,168,112,.3)}
.badge-b{background:var(--bluebg);color:var(--blue);border-color:rgba(59,130,246,.3)}
.badge-m{background:rgba(255,255,255,.04);color:var(--t2);border-color:var(--b)}
/* PROFILE */
.profile{animation:fup .2s ease}
@keyframes fup{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.card{background:var(--card);border:1px solid var(--bg2);border-radius:14px;overflow:hidden;margin-bottom:8px}
.card-stripe{height:2px;background:linear-gradient(90deg,var(--gold) 0%,transparent 100%)}
.card-body{padding:14px 16px}
.p-hero{display:flex;align-items:flex-start;gap:12px}
.p-av{width:46px;height:46px;border-radius:50%;background:var(--goldbg);border:2px solid var(--goldb);display:flex;align-items:center;justify-content:center;font-family:var(--px);font-size:11px;color:var(--gold);flex-shrink:0}
.p-name{font-family:var(--px);font-size:9px;color:var(--t1);letter-spacing:1px;line-height:1.5}
.p-wallet{font-family:var(--mono);font-size:10px;color:var(--t3);margin-top:4px}
.p-badges{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}
.sec-h{display:flex;align-items:center;gap:6px;font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--t3);margin-bottom:10px}
.sec-h::after{content:'';flex:1;height:1px;background:var(--b)}
.kpi-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.kpi{background:var(--raised);border:1px solid var(--b);border-radius:8px;padding:9px 10px}
.kpi-lbl{font-size:9px;color:var(--t3);margin-bottom:3px}
.kpi-val{font-size:17px;font-weight:700;color:var(--t1);line-height:1}
.kpi-val.g{color:var(--gold)}.kpi-val.t{color:var(--teal)}.kpi-val.b{color:var(--blue)}.kpi-val.r{color:var(--red)}
.kpi-sub{font-size:10px;color:var(--t3);margin-top:3px}
.lb-item{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--raised);border:1px solid var(--b);border-radius:8px;margin-bottom:4px;transition:border-color .15s}
.lb-item:hover{border-color:var(--bg2)}
.lb-ic{font-size:14px;width:18px;text-align:center;flex-shrink:0}
.lb-nm{flex:1;font-size:12px;font-weight:500;color:var(--t2)}
.lb-bw{width:48px;height:3px;background:var(--b);border-radius:2px;overflow:hidden;flex-shrink:0}
.lb-bf{height:100%;border-radius:2px;background:var(--gold);transition:width .5s}
.lb-vl{font-size:11px;color:var(--t3);min-width:80px;text-align:right}
.lb-rk{font-family:var(--px);font-size:8px;color:var(--gold);flex-shrink:0;margin-left:6px}
/* EMPTY */
.empty{text-align:center;padding:40px 16px;color:var(--t3)}
.empty-ic{font-size:28px;margin-bottom:10px}
.empty-title{font-size:14px;font-weight:600;color:var(--t2);margin-bottom:6px}
.empty-sub{font-size:11px;line-height:1.9}
.nf{background:var(--card);border:1px solid var(--b);border-radius:14px;padding:32px 16px;text-align:center}
/* SCROLLBAR */
::-webkit-scrollbar{width:5px}
::-webkit-scrollbar-track{background:var(--bg)}
::-webkit-scrollbar-thumb{background:var(--bg2);border-radius:3px}
</style>
</head>
<body>
<div class="hdr">
  <div class="logo-ico">⚔</div>
  <div style="flex:1">
    <div class="logo-title">Cambria Tracker</div>
    <div class="logo-sub">First Landing · Player Intel</div>
  </div>
  <div class="hdr-right">
    <button class="btn" id="syncBtn" onclick="doSync()">
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>
      Sync
    </button>
  </div>
</div>

<div class="status">
  <div class="dot dot-amber" id="sDot"></div>
  <span id="sTxt">Loading...</span>
</div>

<div class="db-row">
  <div class="db-card"><div class="db-num" id="dbTotal">0</div><div class="db-lbl">Indexed</div></div>
  <div class="db-card"><div class="db-num acc" id="dbNew">0</div><div class="db-lbl">New</div></div>
  <div class="db-card"><div class="db-num" id="dbTime" style="font-size:12px">—</div><div class="db-lbl">Synced</div></div>
</div>

<div class="search-wrap" style="position:relative">
  <div class="search-box">
    <div class="search-ic">⚔</div>
    <input class="search-in" id="sIn" placeholder="Search player..." autocomplete="off" spellcheck="false"/>
    <button class="search-go" onclick="doSearch()">Go</button>
  </div>
  <div id="dropWrap" style="position:relative"></div>
</div>

<div class="content" id="content">
  <div class="empty">
    <div class="empty-ic">🗡️</div>
    <div class="empty-title">Search a player</div>
    <div class="empty-sub">ELO · Excalibur wins<br>Islands leaderboards</div>
  </div>
</div>

<script>
const BASE='https://lobby-api.cambria.gg:443';
const DB_KEY='cambria_db_v7', SYNC_KEY='cambria_sync_v7';
let db={}, nc=0;

function loadDB(){try{db=JSON.parse(localStorage.getItem(DB_KEY)||'{}')}catch(e){db={}}}
function saveDB(){try{localStorage.setItem(DB_KEY,JSON.stringify(db));localStorage.setItem(SYNC_KEY,new Date().toISOString())}catch(e){}}
function upsert(name,wallet,data){
  if(!name&&!wallet)return;
  const k=(wallet||name).toLowerCase();
  if(!db[k]){db[k]={name,wallet,sources:{},firstSeen:new Date().toISOString()};nc++;}
  if(name)db[k].name=name;if(wallet)db[k].wallet=wallet;
  db[k].lastSeen=new Date().toISOString();Object.assign(db[k].sources,data);
}
function setSt(c,t){const m={green:'dot-green',amber:'dot-amber',red:'dot-red',gray:'dot-gray'};document.getElementById('sDot').className='dot '+m[c];document.getElementById('sTxt').textContent=t;}
function upStats(){
  document.getElementById('dbTotal').textContent=Object.keys(db).length.toLocaleString();
  document.getElementById('dbNew').textContent=nc;
  const s=localStorage.getItem(SYNC_KEY);
  if(s){const d=new Date(s);document.getElementById('dbTime').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});}
}
async function doSync(){
  const btn=document.getElementById('syncBtn');
  btn.classList.add('spinning');btn.disabled=true;nc=0;
  setSt('amber','Syncing...');
  const eps=[
    ['/leaderboard/top-crypto-stakers','stakers'],['/leaderboard/excalibur','excalibur'],['/duels/ranked-stats','duel'],
    ['/islands/cash-in/leaderboard?itemCategory=crafting','craft'],['/islands/cash-in/leaderboard?itemCategory=smelting','smelt'],
    ['/islands/cash-in/leaderboard?itemCategory=cooking','cook'],['/islands/cash-in/leaderboard?itemCategory=farming','farm'],
    ['/islands/energy/leaderboard?subType=mining','mine'],['/islands/energy/leaderboard?subType=fishing','fish'],['/islands/energy/leaderboard?subType=gathering','gather'],
  ];
  const res=await Promise.allSettled(eps.map(([ep])=>fetch(BASE+ep,{credentials:'include'}).then(r=>r.json()).catch(()=>null)));
  res.forEach((r,i)=>{
    if(r.status!=='fulfilled'||!r.value)return;
    const d=r.value,tp=eps[i][1];
    if(tp==='stakers')(d.leaderboard||[]).forEach(p=>upsert(p.name,p.wallet_address,{staker_rank:p.rank,staker_pts:p.points}));
    else if(tp==='excalibur'){const w={},e={};(Array.isArray(d)?d:[]).forEach(x=>{w[x.wallet_address]=(w[x.wallet_address]||0)+1;e[x.wallet_address]=(e[x.wallet_address]||0)+x.amount;});(Array.isArray(d)?d:[]).forEach(x=>upsert(x.name,x.wallet_address,{exc_wins:w[x.wallet_address],exc_eth:e[x.wallet_address]}));}
    else if(tp==='duel')(d.arena_nh||[]).forEach(p=>upsert(null,p.wallet_address,{elo:Math.round(p.currentElo),elo_high:Math.round(p.highestElo),duel_wins:p.wins,duel_losses:p.losses,duel_streak:p.currentStreak,duel_games:p.gamesPlayed}));
    else(d.leaderboard||[]).forEach(p=>upsert(p.name,p.wallet_address,{[tp+'_rank']:p.rank,[tp+'_pts']:p.points}));
  });
  saveDB();upStats();
  const tot=Object.keys(db).length;
  setSt(tot>0?'green':'red',tot>0?tot.toLocaleString()+' players · '+nc+' new':'No data — open lobby.cambria.gg first');
  btn.classList.remove('spinning');btn.disabled=false;
  btn.innerHTML='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg> Sync';
}
function named(){return Object.values(db).filter(p=>p.name);}
function fmt(n){return n?Number(n).toLocaleString():'0';}
function showDrop(q){
  const w=document.getElementById('dropWrap');
  if(!q||q.length<2){w.innerHTML='';return;}
  const m=named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,7);
  if(!m.length){w.innerHTML='';return;}
  w.innerHTML='<div class="dropdown">'+m.map(p=>{
    const s=p.sources,mt=[];
    if(s.exc_wins)mt.push(s.exc_wins+'x⚔');if(s.elo)mt.push('ELO '+s.elo);if(s.staker_rank)mt.push('#'+s.staker_rank);
    return '<div class="drop-item" onclick="pick(\''+p.name.replace(/'/g,"\\'")+'\')"><div class="drop-av">'+p.name.slice(0,2).toUpperCase()+'</div><div><div style="font-size:12px;font-weight:500;color:var(--t1)">'+p.name+'</div><div style="font-size:10px;color:var(--t3)">'+( mt.join(' · ')||'indexed')+'</div></div></div>';
  }).join('')+'</div>';
}
function pick(n){document.getElementById('sIn').value=n;document.getElementById('dropWrap').innerHTML='';doSearch();}
function doSearch(){
  const q=document.getElementById('sIn').value.trim();if(!q)return;
  document.getElementById('dropWrap').innerHTML='';
  const f=named().find(p=>p.name.toLowerCase()===q.toLowerCase())||named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
  const c=document.getElementById('content');
  if(!f){c.innerHTML='<div class="nf"><div style="font-size:22px;margin-bottom:8px">🔍</div><div style="font-size:13px;font-weight:600;color:var(--t1);margin-bottom:4px">"'+q+'" not found</div><div style="font-size:11px;color:var(--t3);line-height:1.8">Not in any top-100 yet.<br>Database grows with each Sync.</div></div>';return;}
  const s=f.sources,av=(f.name||'??').slice(0,2).toUpperCase();
  const ws=f.wallet?f.wallet.slice(0,10)+'…'+f.wallet.slice(-6):'—';
  const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
  const since=f.firstSeen?new Date(f.firstSeen).toLocaleDateString('en',{day:'2-digit',month:'short',year:'numeric'}):'—';
  const bg=[];
  if(s.exc_wins)bg.push('<span class="badge badge-g">⚔ '+s.exc_wins+'x Excalibur</span>');
  if(s.elo)bg.push('<span class="badge badge-b">ELO '+s.elo+'</span>');
  if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank']))bg.push('<span class="badge badge-t">🏝 Islander</span>');
  if(s.staker_rank)bg.push('<span class="badge badge-m">#'+s.staker_rank+' Staker</span>');
  const duel=(s.elo||s.duel_wins!==undefined)?'<div class="card"><div class="card-stripe"></div><div class="card-body"><div class="sec-h">Duel arena</div><div class="kpi-row">'+(s.elo?'<div class="kpi"><div class="kpi-lbl">ELO</div><div class="kpi-val b">'+s.elo+'</div>'+(s.elo_high?'<div class="kpi-sub">Peak '+s.elo_high+'</div>':'')+'</div>':'')+(s.duel_wins!==undefined?'<div class="kpi"><div class="kpi-lbl">W / L</div><div class="kpi-val">'+s.duel_wins+' <span style="color:var(--t3);font-size:13px">/ '+s.duel_losses+'</span></div></div>':'')+(wr!==null?'<div class="kpi"><div class="kpi-lbl">Win rate</div><div class="kpi-val t">'+wr+'%</div>'+(s.duel_games?'<div class="kpi-sub">'+s.duel_games+' games</div>':'')+'</div>':'')+(s.duel_streak!==undefined?'<div class="kpi"><div class="kpi-lbl">Streak</div><div class="kpi-val '+(s.duel_streak>0?'t':s.duel_streak<0?'r':'')+'">'+(s.duel_streak>0?'+':'')+s.duel_streak+'</div></div>':'')+'</div></div></div>':'';
  const lbRows=[
    s.exc_wins&&['⚔','Excalibur',null,s.exc_wins+' wins · '+(s.exc_eth||0).toFixed(3)+' ETH',Math.min(100,s.exc_wins*12.5)],
    s.staker_rank&&['💎','Top staker','#'+s.staker_rank,fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)],
    s.cook_rank&&['🍳','Cooking','#'+s.cook_rank,fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)],
    s.craft_rank&&['🪡','Crafting','#'+s.craft_rank,fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)],
    s.smelt_rank&&['🔨','Smelting','#'+s.smelt_rank,fmt(s.smelt_pts)+' pts',Math.max(5,100-s.smelt_rank)],
    s.farm_rank&&['🌱','Farming','#'+s.farm_rank,fmt(s.farm_pts)+' pts',Math.max(5,100-s.farm_rank)],
    s.fish_rank&&['🎣','Fishing','#'+s.fish_rank,fmt(s.fish_pts)+' pts',Math.max(5,100-s.fish_rank)],
    s.mine_rank&&['⛏','Mining','#'+s.mine_rank,fmt(s.mine_pts)+' pts',Math.max(5,100-s.mine_rank)],
    s.gather_rank&&['🌿','Gathering','#'+s.gather_rank,fmt(s.gather_pts)+' pts',Math.max(5,100-s.gather_rank)],
  ].filter(Boolean);
  const lbs=lbRows.map(([ic,nm,rk,vl,pt])=>'<div class="lb-item"><div class="lb-ic">'+ic+'</div><div class="lb-nm">'+nm+'</div><div class="lb-bw"><div class="lb-bf" style="width:'+pt+'%"></div></div><div class="lb-vl">'+vl+'</div>'+(rk?'<div class="lb-rk">'+rk+'</div>':'')+'</div>').join('');
  c.innerHTML='<div class="profile"><div class="card"><div class="card-stripe"></div><div class="card-body"><div class="p-hero"><div class="p-av">'+av+'</div><div style="flex:1;min-width:0"><div class="p-name">'+f.name+'</div><div class="p-wallet">'+ws+'</div><div class="p-badges">'+bg.join('')+'</div></div><div style="text-align:right;flex-shrink:0"><div style="font-size:9px;color:var(--t3)">First indexed</div><div style="font-size:11px;color:var(--t2);margin-top:2px">'+since+'</div></div></div></div></div>'+duel+(lbs?'<div class="card"><div class="card-stripe"></div><div class="card-body"><div class="sec-h">Leaderboards</div>'+lbs+'</div></div>':'')+'</div>';
}
document.getElementById('sIn').addEventListener('input',e=>showDrop(e.target.value));
document.getElementById('sIn').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch();});
document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))document.getElementById('dropWrap').innerHTML='';});
loadDB();
const cached=Object.keys(db).length;
if(cached>0){upStats();setSt('amber',cached.toLocaleString()+' cached · syncing...');}
doSync();
<\/script>
</body>
</html>`;

  const blob = new Blob([html], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  window._cambriaTrackerWin = window.open(url, 'CambriaTracker', 
    'width=480,height=760,resizable=yes,scrollbars=no,location=no,toolbar=no,menubar=no,status=no');
  if(window._cambriaTrackerWin) window._cambriaTrackerWin.focus();
})();
