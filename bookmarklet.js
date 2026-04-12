// Cambria Tracker v3 — run on lobby.cambria.gg
// Opens tracker in a separate window. Re-run to focus/close.
(function(){
  if(window._ctWin && !window._ctWin.closed){ window._ctWin.focus(); return; }

  const BASE = 'https://lobby-api.cambria.gg:443';
  const DB_KEY = 'cambria_db_v8', SYNC_KEY = 'cambria_sync_v8';

  const CSS = `
:root{--gold:#F0A500;--gold2:#FFD166;--gb:rgba(240,165,0,0.08);--gbd:rgba(240,165,0,0.2);--gbh:rgba(240,165,0,0.5);
  --teal:#0FA870;--tb:rgba(15,168,112,0.1);--blue:#3B82F6;--bb:rgba(59,130,246,0.1);--red:#EF4444;--rb:rgba(239,68,68,0.1);
  --bg:#0C0C0F;--c1:#111116;--c2:#17171E;--c3:#1E1E28;--b0:rgba(255,255,255,0.06);--b1:rgba(240,165,0,0.18);
  --t1:#F4F4F6;--t2:#9090A0;--t3:#555568;--px:'Press Start 2P',monospace;--ui:'Outfit',sans-serif;--mo:'JetBrains Mono',monospace}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;overflow:hidden;background:var(--bg);color:var(--t1);font-family:var(--ui);font-size:13px}
body::before{content:'';position:fixed;inset:0;background-image:linear-gradient(rgba(240,165,0,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,0.015) 1px,transparent 1px);background-size:32px 32px;pointer-events:none}
.app{height:100%;display:flex;flex-direction:column}
/* HEADER */
.hdr{padding:11px 14px;border-bottom:1px solid var(--b0);display:flex;align-items:center;gap:9px;background:#0d0d11;flex-shrink:0;position:relative}
.hdr::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,var(--gold),transparent 60%)}
.ttl{font-family:var(--px);font-size:7px;color:var(--gold);letter-spacing:2px}
.sub{font-size:9px;color:var(--t3);margin-top:2px}
.sync-btn{margin-left:auto;display:flex;align-items:center;gap:5px;padding:6px 11px;background:var(--gb);border:1px solid var(--gbd);border-radius:6px;color:var(--gold);font-size:10px;font-weight:700;font-family:var(--ui);cursor:pointer;transition:all .15s}
.sync-btn:hover{background:rgba(240,165,0,.15);border-color:var(--gbh)}
.sync-btn:disabled{opacity:.4;cursor:not-allowed}
.sync-btn.spin svg{animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
/* STATUS */
.status{padding:5px 14px;background:var(--c1);border-bottom:1px solid var(--b0);font-size:10px;color:var(--t2);display:flex;align-items:center;gap:6px;flex-shrink:0}
.dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.dg{background:var(--teal);box-shadow:0 0 6px rgba(15,168,112,.5)}.da{background:var(--gold)}.dr{background:var(--red)}.dx{background:var(--t3)}
/* STATS */
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px 10px;background:var(--c1);border-bottom:1px solid var(--b0);flex-shrink:0}
.sc{background:var(--c2);border-radius:7px;padding:7px 8px;text-align:center}
.sn{font-size:16px;font-weight:700;color:var(--t1);line-height:1}.sn.a{color:var(--gold)}.sl{font-size:9px;color:var(--t3);margin-top:2px}
/* SEARCH */
.sw{padding:8px 10px;background:var(--c1);border-bottom:1px solid var(--b0);flex-shrink:0;position:relative;z-index:10}
.sb{display:flex;background:var(--c2);border:1px solid var(--b1);border-radius:9px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.sb:focus-within{border-color:var(--gold);box-shadow:0 0 0 2px rgba(240,165,0,.1)}
.si{flex:1;height:34px;background:transparent;border:none;outline:none;font-size:12px;font-family:var(--ui);color:var(--t1);padding:0 11px}
.si::placeholder{color:var(--t3)}
.sg{height:34px;padding:0 14px;background:var(--gold);border:none;color:#1a0e00;font-size:11px;font-weight:700;font-family:var(--ui);cursor:pointer}
.sg:hover{background:var(--gold2)}
.dd{position:absolute;left:10px;right:10px;top:100%;background:var(--c2);border:1px solid var(--b1);border-top:none;border-radius:0 0 9px 9px;overflow:hidden;z-index:100}
.di{display:flex;align-items:center;gap:8px;padding:7px 11px;cursor:pointer;border-bottom:1px solid var(--b0);transition:background .1s}
.di:last-child{border-bottom:none}.di:hover{background:var(--c3)}
.dav{width:24px;height:24px;border-radius:50%;background:var(--gb);border:1px solid var(--gbd);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:var(--gold);flex-shrink:0}
/* TABS */
.tabs{display:flex;background:var(--c1);border-bottom:1px solid var(--b0);flex-shrink:0}
.tab{flex:1;padding:8px 4px;font-size:9px;font-weight:700;text-align:center;cursor:pointer;color:var(--t3);border-bottom:2px solid transparent;transition:all .15s;letter-spacing:.3px}
.tab:hover{color:var(--t2)}
.tab.on{color:var(--gold);border-bottom-color:var(--gold)}
/* CONTENT */
.ct{flex:1;overflow-y:auto;padding:10px}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:var(--b1);border-radius:2px}
/* CARDS */
.pf{animation:fu .2s ease}@keyframes fu{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.cd{background:var(--c1);border:1px solid var(--b1);border-radius:12px;overflow:hidden;margin-bottom:7px}
.cs{height:2px;background:linear-gradient(90deg,var(--gold) 0%,transparent 100%)}
.cs.teal{background:linear-gradient(90deg,var(--teal) 0%,transparent 100%)}
.cs.blue{background:linear-gradient(90deg,var(--blue) 0%,transparent 100%)}
.cs.red{background:linear-gradient(90deg,var(--red) 0%,transparent 100%)}
.cb{padding:12px 14px}
/* HERO */
.ph{display:flex;align-items:flex-start;gap:10px}
.pav{width:42px;height:42px;border-radius:50%;background:var(--gb);border:2px solid var(--gbd);display:flex;align-items:center;justify-content:center;font-family:var(--px);font-size:10px;color:var(--gold);flex-shrink:0}
.pn{font-family:var(--px);font-size:8px;color:var(--t1);letter-spacing:1px;line-height:1.5}
.pw{font-family:var(--mo);font-size:9px;color:var(--t3);margin-top:3px}
.pb{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
/* SECTION */
.sh{display:flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--t3);margin-bottom:8px}
.sh::after{content:'';flex:1;height:1px;background:var(--b0)}
/* KPI */
.kg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px}
.kg2{grid-template-columns:repeat(2,1fr)}
.k{background:var(--c2);border:1px solid var(--b0);border-radius:7px;padding:8px 9px}
.kl{font-size:8px;color:var(--t3);margin-bottom:3px}.kv{font-size:15px;font-weight:700;color:var(--t1);line-height:1}
.kv.g{color:var(--gold)}.kv.t{color:var(--teal)}.kv.b{color:var(--blue)}.kv.r{color:var(--red)}
.ks{font-size:9px;color:var(--t3);margin-top:2px}
/* LB */
.li{display:flex;align-items:center;gap:7px;padding:6px 9px;background:var(--c2);border:1px solid var(--b0);border-radius:7px;margin-bottom:3px;transition:border-color .15s}
.li:hover{border-color:var(--b1)}.lic{font-size:13px;width:17px;text-align:center;flex-shrink:0}.ln{flex:1;font-size:11px;font-weight:500;color:var(--t2)}
.lbw{width:44px;height:3px;background:var(--b0);border-radius:2px;overflow:hidden;flex-shrink:0}.lbf{height:100%;border-radius:2px;background:var(--gold)}
.lv{font-size:10px;color:var(--t3);min-width:75px;text-align:right}.lr{font-family:var(--px);font-size:7px;color:var(--gold);flex-shrink:0;margin-left:5px}
/* BADGES */
.badge{display:inline-flex;align-items:center;gap:2px;font-size:8px;font-weight:700;padding:2px 6px;border-radius:20px;border:1px solid}
.bg{background:rgba(240,165,0,.12);color:var(--gold);border-color:rgba(240,165,0,.3)}
.bt{background:var(--tb);color:var(--teal);border-color:rgba(15,168,112,.3)}
.bb{background:var(--bb);color:var(--blue);border-color:rgba(59,130,246,.3)}
.bm{background:rgba(255,255,255,.04);color:var(--t2);border-color:var(--b0)}
.bp{background:rgba(139,92,246,.12);color:#8B5CF6;border-color:rgba(139,92,246,.3)}
/* DUEL ROW */
.dr-row{display:flex;align-items:center;gap:6px;padding:5px 8px;background:var(--c2);border:1px solid var(--b0);border-radius:7px;margin-bottom:3px;font-size:10px}
.dr-row:hover{border-color:var(--b1)}
.dr-result{width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:8px;flex-shrink:0}
.won{background:rgba(15,168,112,.15);color:var(--teal)}.lost{background:rgba(239,68,68,.15);color:var(--red)}
.dr-opp{flex:1;color:var(--t1);font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dr-type{font-size:9px;color:var(--t3);flex-shrink:0}
.dr-date{font-size:9px;color:var(--t3);flex-shrink:0;min-width:50px;text-align:right}
.dr-stake{font-size:9px;color:var(--gold);flex-shrink:0}
/* EXC ROW */
.ex-row{display:flex;align-items:center;gap:7px;padding:6px 9px;background:var(--c2);border:1px solid var(--b0);border-radius:7px;margin-bottom:3px}
.ex-row:hover{border-color:var(--b1)}
.ex-name{flex:1;font-size:11px;font-weight:600;color:var(--t1)}
.ex-amt{font-size:11px;font-weight:700;color:var(--gold)}
.ex-date{font-size:9px;color:var(--t3)}
/* EMPTY */
.em{text-align:center;padding:32px 14px;color:var(--t3)}
.nf{background:var(--c1);border:1px solid var(--b0);border-radius:12px;padding:28px 14px;text-align:center}
`;

  const HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>⚔ Cambria Tracker</title>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<div class="app">
<div class="hdr">
  <span style="font-size:16px">⚔</span>
  <div><div class="ttl">CAMBRIA TRACKER</div><div class="sub">First Landing · Player Intel</div></div>
  <button class="sync-btn" id="syncBtn" onclick="doSync()">
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync
  </button>
</div>
<div class="status"><div class="dot da" id="sd"></div><span id="st">Loading...</span></div>
<div class="stats">
  <div class="sc"><div class="sn" id="dbt">0</div><div class="sl">Indexed</div></div>
  <div class="sc"><div class="sn a" id="dbn">0</div><div class="sl">New</div></div>
  <div class="sc"><div class="sn" id="dbtime" style="font-size:11px">—</div><div class="sl">Synced</div></div>
</div>
<div class="sw" style="position:relative">
  <div class="sb">
    <input class="si" id="si" placeholder="Search player..." autocomplete="off" spellcheck="false"/>
    <button class="sg" onclick="doSearch()">Go</button>
  </div>
  <div id="dw"></div>
</div>
<div class="ct" id="ct">
  <div class="em"><div style="font-size:26px;margin-bottom:8px">🗡️</div>
  <div style="font-size:13px;font-weight:600;color:var(--t2);margin-bottom:4px">Search a player</div>
  <div style="font-size:10px;line-height:1.9">ELO · Excalibur ETH & AT<br>Islands · Duel history</div></div>
</div>
</div>

<script>
const BASE='${BASE}';
const DK='${DB_KEY}',SK='${SYNC_KEY}';
let db={},nc=0;

function lDB(){try{db=JSON.parse(localStorage.getItem(DK)||'{}')}catch(e){db={}}}
function sDB(){try{localStorage.setItem(DK,JSON.stringify(db));localStorage.setItem(SK,new Date().toISOString())}catch(e){}}
function ups(name,wallet,data){
  if(!name&&!wallet)return;
  const k=(wallet||name).toLowerCase();
  if(!db[k]){db[k]={name,wallet,sources:{},firstSeen:new Date().toISOString()};nc++;}
  if(name)db[k].name=name;if(wallet)db[k].wallet=wallet;
  db[k].lastSeen=new Date().toISOString();Object.assign(db[k].sources,data);
}
function setSt(c,t){document.getElementById('sd').className='dot '+(c==='green'?'dg':c==='amber'?'da':c==='red'?'dr':'dx');document.getElementById('st').textContent=t;}
function upS(){
  document.getElementById('dbt').textContent=Object.keys(db).length.toLocaleString();
  document.getElementById('dbn').textContent=nc;
  const s=localStorage.getItem(SK);
  if(s){const d=new Date(s);document.getElementById('dbtime').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});}
}

async function doSync(){
  const btn=document.getElementById('syncBtn');
  btn.classList.add('spin');btn.disabled=true;nc=0;setSt('amber','Syncing...');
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
    if(tp==='stakers')(d.leaderboard||[]).forEach(p=>ups(p.name,p.wallet_address,{staker_rank:p.rank,staker_pts:p.points}));
    else if(tp==='excalibur'){
      // Разделяем ETH (amount<100) и AT (amount>=100) Excalibur
      const items=Array.isArray(d)?d:[];
      const ethWins={},ethAmt={},atWins={},atAmt={};
      items.forEach(x=>{
        const w=x.wallet_address;
        if(x.amount<100){
          ethWins[w]=(ethWins[w]||0)+1; ethAmt[w]=(ethAmt[w]||0)+x.amount;
        } else {
          atWins[w]=(atWins[w]||0)+1; atAmt[w]=(atAmt[w]||0)+x.amount;
        }
      });
      items.forEach(x=>ups(x.name,x.wallet_address,{
        exc_eth_wins: ethWins[x.wallet_address]||0,
        exc_eth_amt: ethAmt[x.wallet_address]||0,
        exc_at_wins: atWins[x.wallet_address]||0,
        exc_at_amt: atAmt[x.wallet_address]||0,
      }));
    }
    else if(tp==='duel')(d.arena_nh||[]).forEach(p=>ups(null,p.wallet_address,{elo:Math.round(p.currentElo),elo_high:Math.round(p.highestElo),duel_wins:p.wins,duel_losses:p.losses,duel_streak:p.currentStreak,duel_games:p.gamesPlayed}));
    else(d.leaderboard||[]).forEach(p=>ups(p.name,p.wallet_address,{[tp+'_rank']:p.rank,[tp+'_pts']:p.points}));
  });
  sDB();upS();
  const tot=Object.keys(db).length;
  setSt(tot>0?'green':'red',tot>0?tot.toLocaleString()+' players · '+nc+' new':'No data');
  btn.classList.remove('spin');btn.disabled=false;
  btn.innerHTML='<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync';
}

function named(){return Object.values(db).filter(p=>p.name);}
function fmt(n){return n?Number(n).toLocaleString():'0';}
function fmtETH(n){return n?(+n).toFixed(4)+' ETH':'—';}
function fmtAT(n){return n?fmt(Math.round(n))+' AT':'—';}
function fmtDate(s){if(!s)return'—';const d=new Date(s);return d.toLocaleDateString('en',{day:'2-digit',month:'short'});}

function showDD(q){
  const w=document.getElementById('dw');
  if(!q||q.length<2){w.innerHTML='';return;}
  const m=named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,7);
  if(!m.length){w.innerHTML='';return;}
  w.innerHTML='<div class="dd">'+m.map(p=>{
    const s=p.sources,mt=[];
    if(s.exc_eth_wins)mt.push(s.exc_eth_wins+'x⚔ETH');
    if(s.exc_at_wins)mt.push(s.exc_at_wins+'x⚔AT');
    if(s.elo)mt.push('ELO '+s.elo);
    if(s.staker_rank)mt.push('#'+s.staker_rank+' staker');
    return '<div class="di" onclick="pick(\''+p.name.replace(/'/g,"\\'")+'\')"><div class="dav">'+p.name.slice(0,2).toUpperCase()+'</div><div><div style="font-size:11px;font-weight:500;color:var(--t1)">'+p.name+'</div><div style="font-size:9px;color:var(--t3)">'+( mt.join(' · ')||'indexed')+'</div></div></div>';
  }).join('')+'</div>';
}
function pick(n){document.getElementById('si').value=n;document.getElementById('dw').innerHTML='';doSearch();}

// TABS для профиля
let curTab='overview', curPlayer=null;
function setTab(tab){
  curTab=tab;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===tab));
  if(curPlayer) renderTab(curPlayer);
}
window._setTab=setTab;

function doSearch(){
  const q=document.getElementById('si').value.trim();if(!q)return;
  document.getElementById('dw').innerHTML='';
  const f=named().find(p=>p.name.toLowerCase()===q.toLowerCase())||named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
  if(f) renderProfile(f);
  else document.getElementById('ct').innerHTML='<div class="nf"><div style="font-size:20px;margin-bottom:7px">🔍</div><div style="font-size:12px;font-weight:600;color:var(--t1);margin-bottom:4px">"'+q+'" not found</div><div style="font-size:10px;color:var(--t3);line-height:1.8">Not in any top-100 yet.<br>Database grows with each Sync.</div></div>';
}

function renderProfile(p){
  curPlayer=p; curTab='overview';
  const s=p.sources;
  const av=(p.name||'??').slice(0,2).toUpperCase();
  const ws=p.wallet?p.wallet.slice(0,10)+'…'+p.wallet.slice(-6):'—';
  const since=p.firstSeen?fmtDate(p.firstSeen):'—';
  const bg=[];
  if(s.exc_eth_wins)bg.push('<span class="badge bg">⚔ '+s.exc_eth_wins+'x ETH Exc</span>');
  if(s.exc_at_wins)bg.push('<span class="badge bp">🗡 '+s.exc_at_wins+'x AT Exc</span>');
  if(s.elo)bg.push('<span class="badge bb">ELO '+s.elo+'</span>');
  if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank']))bg.push('<span class="badge bt">🏝 Islander</span>');
  if(s.staker_rank)bg.push('<span class="badge bm">#'+s.staker_rank+' Staker</span>');

  const ct=document.getElementById('ct');
  ct.innerHTML='<div class="pf">'+
    '<div class="cd"><div class="cs"></div><div class="cb"><div class="ph">'+
      '<div class="pav">'+av+'</div>'+
      '<div style="flex:1;min-width:0"><div class="pn">'+p.name+'</div><div class="pw">'+ws+'</div><div class="pb">'+bg.join('')+'</div></div>'+
      '<div style="text-align:right;flex-shrink:0"><div style="font-size:8px;color:var(--t3)">First seen</div><div style="font-size:10px;color:var(--t2);margin-top:2px">'+since+'</div></div>'+
    '</div></div></div>'+
    '<div class="tabs">'+
      '<div class="tab on" data-tab="overview" onclick="window._setTab(\'overview\')">Overview</div>'+
      '<div class="tab" data-tab="excalibur" onclick="window._setTab(\'excalibur\')">⚔ Excalibur</div>'+
      '<div class="tab" data-tab="duels" onclick="window._setTab(\'duels\')">Duels</div>'+
      '<div class="tab" data-tab="islands" onclick="window._setTab(\'islands\')">Islands</div>'+
    '</div>'+
    '<div id="tabContent"></div>'+
  '</div>';
  renderTab(p);
}

function renderTab(p){
  const s=p.sources;
  const el=document.getElementById('tabContent');
  if(!el)return;

  if(curTab==='overview'){
    const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
    let html='<div style="padding:10px">';
    // Duel ELO
    if(s.elo||s.duel_wins!==undefined){
      html+='<div class="sh">Duel Arena</div><div class="kg">'+
        (s.elo?'<div class="k"><div class="kl">ELO</div><div class="kv b">'+s.elo+'</div>'+(s.elo_high?'<div class="ks">Peak '+s.elo_high+'</div>':'')+'</div>':'')+
        (s.duel_wins!==undefined?'<div class="k"><div class="kl">W / L</div><div class="kv">'+s.duel_wins+' <span style="color:var(--t3);font-size:12px">/ '+s.duel_losses+'</span></div></div>':'')+
        (wr!==null?'<div class="k"><div class="kl">Win rate</div><div class="kv t">'+wr+'%</div>'+(s.duel_games?'<div class="ks">'+s.duel_games+' games</div>':'')+'</div>':'')+
        (s.duel_streak!==undefined?'<div class="k"><div class="kl">Streak</div><div class="kv '+(s.duel_streak>0?'t':s.duel_streak<0?'r':'')+'">'+(s.duel_streak>0?'+':'')+s.duel_streak+'</div></div>':'')+
      '</div>';
    }
    // Excalibur summary
    if(s.exc_eth_wins||s.exc_at_wins){
      html+='<div class="sh">Excalibur</div><div class="kg kg2">'+
        (s.exc_eth_wins?'<div class="k"><div class="kl">ETH Jackpot wins</div><div class="kv g">'+s.exc_eth_wins+'x</div><div class="ks">'+fmtETH(s.exc_eth_amt)+'</div></div>':'')+
        (s.exc_at_wins?'<div class="k"><div class="kl">AT Jackpot wins</div><div class="kv g">'+s.exc_at_wins+'x</div><div class="ks">'+fmtAT(s.exc_at_amt)+'</div></div>':'')+
      '</div>';
    }
    // Top leaderboard pos
    const lbRows=[
      s.staker_rank&&['💎','Top staker','#'+s.staker_rank,fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)],
      s.cook_rank&&['🍳','Cooking','#'+s.cook_rank,fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)],
      s.craft_rank&&['🪡','Crafting','#'+s.craft_rank,fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)],
    ].filter(Boolean);
    if(lbRows.length){
      html+='<div class="sh">Top ranks</div>'+lbRows.map(([ic,nm,rk,vl,pt])=>'<div class="li"><div class="lic">'+ic+'</div><div class="ln">'+nm+'</div><div class="lbw"><div class="lbf" style="width:'+pt+'%"></div></div><div class="lv">'+vl+'</div><div class="lr">'+rk+'</div></div>').join('');
    }
    html+='</div>';
    el.innerHTML=html;
  }

  else if(curTab==='excalibur'){
    let html='<div style="padding:10px">';
    if(!s.exc_eth_wins&&!s.exc_at_wins){
      html+='<div class="em"><div style="font-size:20px;margin-bottom:8px">⚔</div><div style="color:var(--t2);font-size:11px">No Excalibur wins recorded</div></div>';
    } else {
      if(s.exc_eth_wins){
        html+='<div class="sh">ETH Jackpot (Staked Duels)</div>'+
          '<div class="kg kg2">'+
            '<div class="k"><div class="kl">Wins</div><div class="kv g">'+s.exc_eth_wins+'x</div></div>'+
            '<div class="k"><div class="kl">Total won</div><div class="kv g">'+fmtETH(s.exc_eth_amt)+'</div></div>'+
          '</div>';
      }
      if(s.exc_at_wins){
        html+='<div class="sh" style="margin-top:6px">AT Jackpot (Sword in the Stone)</div>'+
          '<div class="kg kg2">'+
            '<div class="k"><div class="kl">Wins</div><div class="kv g">'+s.exc_at_wins+'x</div><div class="ks">100k AT per pull</div></div>'+
            '<div class="k"><div class="kl">Total won</div><div class="kv g">'+fmtAT(s.exc_at_amt)+'</div></div>'+
          '</div>';
      }
    }
    html+='<div style="margin-top:10px"><div class="sh">Global leaderboard top-5</div>';
    // Показываем топ с обоих типов
    html+='<div style="font-size:9px;color:var(--t3);margin-bottom:6px">ETH jackpot (staked duels)</div>';
    html+=renderExcLeaderboard('eth');
    html+='<div style="font-size:9px;color:var(--t3);margin:6px 0">AT jackpot (Sword in the Stone)</div>';
    html+=renderExcLeaderboard('at');
    html+='</div></div>';
    el.innerHTML=html;
  }

  else if(curTab==='duels'){
    el.innerHTML='<div style="padding:10px"><div class="sh">Recent duel history</div><div id="duelHistContent"><div style="text-align:center;padding:20px;color:var(--t3);font-size:11px">Loading...</div></div></div>';
    loadDuelHistory(p.wallet);
  }

  else if(curTab==='islands'){
    const allIslands=[
      ['🍳','Cooking','cook'],['🪡','Crafting','craft'],['🔨','Smelting','smelt'],
      ['🌱','Farming','farm'],['🎣','Fishing','fish'],['⛏','Mining','mine'],['🌿','Gathering','gather'],
    ];
    const ranked=allIslands.filter(([,, k])=>s[k+'_rank']);
    let html='<div style="padding:10px">';
    if(!ranked.length){
      html+='<div class="em"><div style="font-size:20px;margin-bottom:8px">🏝</div><div style="color:var(--t2);font-size:11px">Not ranked in any Islands leaderboard</div></div>';
    } else {
      html+='<div class="sh">Leaderboard positions</div>';
      html+=ranked.map(([ic,nm,k])=>{
        const rank=s[k+'_rank'], pts=s[k+'_pts'], pct=Math.max(5,100-rank);
        return '<div class="li"><div class="lic">'+ic+'</div><div class="ln">'+nm+'</div><div class="lbw"><div class="lbf" style="width:'+pct+'%"></div></div><div class="lv">'+fmt(pts)+' pts</div><div class="lr">#'+rank+'</div></div>';
      }).join('');
    }
    html+='</div>';
    el.innerHTML=html;
  }
}

function renderExcLeaderboard(type){
  const all=Object.values(db).filter(p=>p.name);
  const key=type==='eth'?'exc_eth_wins':'exc_at_wins';
  const amtKey=type==='eth'?'exc_eth_amt':'exc_at_amt';
  const top=all.filter(p=>p.sources[key]).sort((a,b)=>b.sources[amtKey]-a.sources[amtKey]).slice(0,5);
  if(!top.length)return'<div style="font-size:10px;color:var(--t3)">No data yet — sync first</div>';
  return top.map((p,i)=>'<div class="ex-row"><span style="font-family:var(--px);font-size:7px;color:var(--t3);min-width:16px">#'+(i+1)+'</span><span class="ex-name">'+p.name+'</span><span style="font-size:9px;color:var(--t3)">'+p.sources[key]+'x</span><span class="ex-amt">'+(type==='eth'?fmtETH(p.sources[amtKey]):fmtAT(p.sources[amtKey]))+'</span></div>').join('');
}

async function loadDuelHistory(wallet){
  if(!wallet){ document.getElementById('duelHistContent').innerHTML='<div style="font-size:10px;color:var(--t3)">No wallet — search by exact name</div>'; return; }
  // Только своя история через /user/matchhistory
  // Для других игроков показываем что они есть в нашей истории
  try {
    const myWallet = location.search ? null : null; // unknown
    const data = await fetch(BASE+'/user/matchhistory',{credentials:'include'}).then(r=>r.json());
    const lowerWallet = wallet.toLowerCase();
    // Фильтруем дуэли где участвовал этот игрок
    const playerDuels = data.filter(d =>
      d.source_id?.toLowerCase()===lowerWallet || d.opponent_id?.toLowerCase()===lowerWallet
    );

    if(!playerDuels.length){
      document.getElementById('duelHistContent').innerHTML='<div style="font-size:10px;color:var(--t3);padding:10px 0">No duels found in your match history with this player.<br>If this is your own profile, all duels will show.</div>';
      return;
    }

    const myOwn = data[0]?.source_id?.toLowerCase()===lowerWallet || data[0]?.opponent_id?.toLowerCase()===lowerWallet;
    const rows = playerDuels.slice(0,30).map(d=>{
      const isSource = d.source_id?.toLowerCase()===lowerWallet;
      const myId = lowerWallet;
      const won = d.winner_id?.toLowerCase()===myId;
      const opp = isSource ? d.opponent_name : d.source_name;
      const stakeLabel = d.rules?.stakeType==='crypto_ethereum'?'ETH':d.rules?.stakeType==='game_item'?'Item':d.rules?.stakeType==='none'?'':d.rules?.stakeType||'';
      const typeLabel = (d.duel_type||'').replace(/_/g,' ');
      const state = d.state||'';
      const isSettled = state.includes('settled')||state.includes('ended')||state.includes('claimed');
      return '<div class="dr-row">'+
        '<div class="dr-result '+(won?'won':'lost')+'">'+(won?'W':'L')+'</div>'+
        '<div class="dr-opp">'+( opp||'Unknown')+'</div>'+
        '<div class="dr-type">'+typeLabel+'</div>'+
        (stakeLabel?'<div class="dr-stake">'+stakeLabel+'</div>':'')+
        '<div class="dr-date">'+fmtDate(d.created_at)+'</div>'+
      '</div>';
    }).join('');

    const wins=playerDuels.filter(d=>d.winner_id?.toLowerCase()===lowerWallet).length;
    const total=playerDuels.length;
    document.getElementById('duelHistContent').innerHTML=
      '<div style="display:flex;gap:5px;margin-bottom:8px">'+
        '<div class="k" style="flex:1"><div class="kl">Matches</div><div class="kv">'+total+'</div></div>'+
        '<div class="k" style="flex:1"><div class="kl">Wins</div><div class="kv t">'+wins+'</div></div>'+
        '<div class="k" style="flex:1"><div class="kl">Win rate</div><div class="kv t">'+(total?Math.round(wins/total*100):0)+'%</div></div>'+
      '</div>'+
      '<div style="font-size:9px;color:var(--t3);margin-bottom:6px">Last '+Math.min(30,playerDuels.length)+' duels</div>'+
      rows;
  } catch(e){
    document.getElementById('duelHistContent').innerHTML='<div style="font-size:10px;color:var(--red)">Error: '+e.message+'</div>';
  }
}

document.getElementById('si').addEventListener('input',e=>showDD(e.target.value));
document.getElementById('si').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch();});
document.addEventListener('click',e=>{if(!e.target.closest('.sw'))document.getElementById('dw').innerHTML='';});
lDB();const cc=Object.keys(db).length;
if(cc>0){upS();setSt('amber',cc.toLocaleString()+' cached · syncing...');}
doSync();
<\/script></body></html>`;

  const blob = new Blob([HTML], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  window._ctWin = window.open(url, 'CambriaTracker',
    'width=480,height=780,resizable=yes,scrollbars=no,location=no,toolbar=no,menubar=no,status=no');
  if(window._ctWin) window._ctWin.focus();
})();
