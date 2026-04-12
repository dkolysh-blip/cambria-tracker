// Cambria Tracker v3 — paste into lobby.cambria.gg console
// Toggle sidebar: run again to remove
(function(){
if(document.getElementById('_ct_app')){document.getElementById('_ct_app').remove();if(document.getElementById('_ct_style'))document.getElementById('_ct_style').remove();return;}

const BASE='https://lobby-api.cambria.gg:443';
const DK='cambria_db_v8',SK='cambria_sync_v8';
let _db={},_nc=0,_curP=null,_curTab='overview';

// Font
if(!document.getElementById('_ct_font')){const l=document.createElement('link');l.id='_ct_font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap';document.head.appendChild(l);}

// Styles
if(!document.getElementById('_ct_style')){
const st=document.createElement('style');st.id='_ct_style';
st.textContent=`#_ct_app *{box-sizing:border-box;margin:0;padding:0;font-family:'Outfit',system-ui,sans-serif}
#_ct_app{position:fixed;top:0;right:0;width:400px;height:100vh;background:#0C0C0F;border-left:1px solid rgba(240,165,0,0.25);z-index:99999;display:flex;flex-direction:column;overflow:hidden;box-shadow:-8px 0 32px rgba(0,0,0,0.8)}
#_ct_app::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(240,165,0,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,0.015) 1px,transparent 1px);background-size:32px 32px;pointer-events:none}
#_ct_app .hdr{padding:11px 14px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:9px;background:#0d0d11;flex-shrink:0;position:relative;z-index:1}
#_ct_app .hdr::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,#F0A500,transparent 60%)}
#_ct_app .ttl{font-family:'Press Start 2P',monospace;font-size:7px;color:#F0A500;letter-spacing:2px}
#_ct_app .sub{font-size:9px;color:#555568;margin-top:2px}
#_ct_app .sbtn{margin-left:auto;display:flex;align-items:center;gap:5px;padding:6px 11px;background:rgba(240,165,0,0.08);border:1px solid rgba(240,165,0,0.2);border-radius:6px;color:#F0A500;font-size:10px;font-weight:700;cursor:pointer;transition:all .15s}
#_ct_app .sbtn:hover{background:rgba(240,165,0,0.15);border-color:rgba(240,165,0,0.5)}
#_ct_app .sbtn:disabled{opacity:.4;cursor:not-allowed}
#_ct_app .sbtn.spin svg{animation:_ct_sp .7s linear infinite}
@keyframes _ct_sp{to{transform:rotate(360deg)}}
#_ct_app .cbtn{background:none;border:none;color:#555568;cursor:pointer;font-size:18px;line-height:1;padding:0 2px;margin-left:6px}
#_ct_app .status{padding:5px 14px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);font-size:10px;color:#9090A0;display:flex;align-items:center;gap:6px;flex-shrink:0;position:relative;z-index:1}
#_ct_app .dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
#_ct_app .dg{background:#0FA870;box-shadow:0 0 6px rgba(15,168,112,.5)}
#_ct_app .da{background:#F0A500}
#_ct_app .dr2{background:#EF4444}
#_ct_app .dx{background:#555568}
#_ct_app .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px 10px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:1}
#_ct_app .sc{background:#17171E;border-radius:7px;padding:7px 8px;text-align:center}
#_ct_app .sn{font-size:16px;font-weight:700;color:#F4F4F6;line-height:1}
#_ct_app .sn.a{color:#F0A500}
#_ct_app .sl{font-size:9px;color:#555568;margin-top:2px}
#_ct_app .sw{padding:8px 10px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:10}
#_ct_app .sb{display:flex;background:#17171E;border:1px solid rgba(240,165,0,0.18);border-radius:9px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
#_ct_app .sb:focus-within{border-color:#F0A500;box-shadow:0 0 0 2px rgba(240,165,0,.1)}
#_ct_app .si{flex:1;height:34px;background:transparent;border:none;outline:none;font-size:12px;color:#F4F4F6;padding:0 11px}
#_ct_app .si::placeholder{color:#555568}
#_ct_app .sg{height:34px;padding:0 14px;background:#F0A500;border:none;color:#1a0e00;font-size:11px;font-weight:700;cursor:pointer}
#_ct_app .sg:hover{background:#FFD166}
#_ct_app .dd{position:absolute;left:10px;right:10px;top:calc(100% - 2px);background:#17171E;border:1px solid rgba(240,165,0,0.2);border-top:none;border-radius:0 0 9px 9px;overflow:hidden;z-index:100}
#_ct_app .di{display:flex;align-items:center;gap:8px;padding:7px 11px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.06);transition:background .1s}
#_ct_app .di:last-child{border-bottom:none}
#_ct_app .di:hover{background:#1E1E28}
#_ct_app .dav{width:24px;height:24px;border-radius:50%;background:rgba(240,165,0,0.08);border:1px solid rgba(240,165,0,0.2);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:#F0A500;flex-shrink:0}
#_ct_app .tabs{display:flex;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:1}
#_ct_app .tab{flex:1;padding:7px 2px;font-size:9px;font-weight:700;text-align:center;cursor:pointer;color:#555568;border-bottom:2px solid transparent;transition:all .15s;letter-spacing:.3px}
#_ct_app .tab:hover{color:#9090A0}
#_ct_app .tab.on{color:#F0A500;border-bottom-color:#F0A500}
#_ct_app .ct{flex:1;overflow-y:auto;padding:10px;position:relative;z-index:1}
#_ct_app .ct::-webkit-scrollbar{width:4px}
#_ct_app .ct::-webkit-scrollbar-track{background:#0C0C0F}
#_ct_app .ct::-webkit-scrollbar-thumb{background:rgba(240,165,0,0.2);border-radius:2px}
#_ct_app .pf{animation:_ct_fu .2s ease}
@keyframes _ct_fu{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
#_ct_app .cd{background:#111116;border:1px solid rgba(240,165,0,0.18);border-radius:12px;overflow:hidden;margin-bottom:7px}
#_ct_app .cs{height:2px;background:linear-gradient(90deg,#F0A500 0%,transparent 100%)}
#_ct_app .cs.teal{background:linear-gradient(90deg,#0FA870 0%,transparent 100%)}
#_ct_app .cb{padding:12px 14px}
#_ct_app .ph{display:flex;align-items:flex-start;gap:10px}
#_ct_app .pav{width:42px;height:42px;border-radius:50%;background:rgba(240,165,0,0.08);border:2px solid rgba(240,165,0,0.2);display:flex;align-items:center;justify-content:center;font-family:'Press Start 2P',monospace;font-size:10px;color:#F0A500;flex-shrink:0}
#_ct_app .pn{font-family:'Press Start 2P',monospace;font-size:8px;color:#F4F4F6;letter-spacing:1px;line-height:1.5}
#_ct_app .pw{font-family:'JetBrains Mono',monospace;font-size:9px;color:#555568;margin-top:3px}
#_ct_app .pb{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
#_ct_app .sh{display:flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#555568;margin-bottom:8px}
#_ct_app .sh::after{content:'';flex:1;height:1px;background:rgba(255,255,255,0.06)}
#_ct_app .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px}
#_ct_app .kg2{grid-template-columns:repeat(2,1fr)!important}
#_ct_app .k{background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;padding:8px 9px}
#_ct_app .kl{font-size:8px;color:#555568;margin-bottom:3px}
#_ct_app .kv{font-size:15px;font-weight:700;color:#F4F4F6;line-height:1}
#_ct_app .kv.g{color:#F0A500}.kv.t{color:#0FA870}.kv.b{color:#3B82F6}.kv.r{color:#EF4444}
#_ct_app .ks{font-size:9px;color:#555568;margin-top:2px}
#_ct_app .li{display:flex;align-items:center;gap:7px;padding:6px 9px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px}
#_ct_app .li:hover{border-color:rgba(240,165,0,0.2)}
#_ct_app .lic{font-size:13px;width:17px;text-align:center;flex-shrink:0}
#_ct_app .ln{flex:1;font-size:11px;font-weight:500;color:#9090A0}
#_ct_app .lbw{width:44px;height:3px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;flex-shrink:0}
#_ct_app .lbf{height:100%;border-radius:2px;background:#F0A500}
#_ct_app .lv{font-size:10px;color:#555568;min-width:75px;text-align:right}
#_ct_app .lr{font-family:'Press Start 2P',monospace;font-size:7px;color:#F0A500;flex-shrink:0;margin-left:5px}
#_ct_app .badge{display:inline-flex;align-items:center;gap:2px;font-size:8px;font-weight:700;padding:2px 6px;border-radius:20px;border:1px solid}
#_ct_app .bg{background:rgba(240,165,0,.12);color:#F0A500;border-color:rgba(240,165,0,.3)}
#_ct_app .bt{background:rgba(15,168,112,.1);color:#0FA870;border-color:rgba(15,168,112,.3)}
#_ct_app .bb{background:rgba(59,130,246,.1);color:#3B82F6;border-color:rgba(59,130,246,.3)}
#_ct_app .bm{background:rgba(255,255,255,.04);color:#9090A0;border-color:rgba(255,255,255,0.06)}
#_ct_app .bp{background:rgba(139,92,246,.12);color:#8B5CF6;border-color:rgba(139,92,246,.3)}
#_ct_app .dr-row{display:flex;align-items:center;gap:6px;padding:5px 8px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px;font-size:10px}
#_ct_app .dr-row:hover{border-color:rgba(240,165,0,0.2)}
#_ct_app .dr-res{width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;flex-shrink:0}
#_ct_app .dw{background:rgba(15,168,112,.15);color:#0FA870}
#_ct_app .dl{background:rgba(239,68,68,.15);color:#EF4444}
#_ct_app .em{text-align:center;padding:28px 12px;color:#555568}
#_ct_app .nf{background:#111116;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:24px 12px;text-align:center}`;
document.head.appendChild(st);
}

// HTML
const app=document.createElement('div');app.id='_ct_app';
app.innerHTML=`<div class="hdr"><span style="font-size:16px">⚔</span><div><div class="ttl">CAMBRIA TRACKER</div><div class="sub">Player Intel</div></div><button class="sbtn" id="_ct_sync"><svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync</button><button class="cbtn" id="_ct_close">×</button></div>
<div class="status"><div class="dot da" id="_ct_dot"></div><span id="_ct_st">Loading...</span></div>
<div class="stats"><div class="sc"><div class="sn" id="_ct_tot">0</div><div class="sl">Indexed</div></div><div class="sc"><div class="sn a" id="_ct_new">0</div><div class="sl">New</div></div><div class="sc"><div class="sn" id="_ct_time" style="font-size:11px">—</div><div class="sl">Synced</div></div></div>
<div class="sw" style="position:relative"><div class="sb"><input class="si" id="_ct_si" placeholder="Search player..." autocomplete="off" spellcheck="false"/><button class="sg" id="_ct_go">Go</button></div><div id="_ct_dd"></div></div>
<div class="ct" id="_ct_ct"><div class="em"><div style="font-size:26px;margin-bottom:8px">🗡️</div><div style="font-size:12px;font-weight:600;color:#9090A0;margin-bottom:4px">Search a player</div><div style="font-size:10px;line-height:1.9">ELO · Excalibur ETH & AT<br>Islands · Duel history</div></div></div>`;
document.body.appendChild(app);

function _lDB(){try{_db=JSON.parse(localStorage.getItem(DK)||'{}')}catch(e){_db={}}}
function _sDB(){try{localStorage.setItem(DK,JSON.stringify(_db));localStorage.setItem(SK,new Date().toISOString())}catch(e){}}
function _ups(name,wallet,data){
  if(!name&&!wallet)return;const k=(wallet||name).toLowerCase();
  if(!_db[k]){_db[k]={name,wallet,sources:{},firstSeen:new Date().toISOString()};_nc++;}
  if(name)_db[k].name=name;if(wallet)_db[k].wallet=wallet;
  _db[k].lastSeen=new Date().toISOString();Object.assign(_db[k].sources,data);
}
function _setSt(c,t){const m={green:'dg',amber:'da',red:'dr2',gray:'dx'};document.getElementById('_ct_dot').className='dot '+(m[c]||'dx');document.getElementById('_ct_st').textContent=t;}
function _upS(){
  document.getElementById('_ct_tot').textContent=Object.keys(_db).length.toLocaleString();
  document.getElementById('_ct_new').textContent=_nc;
  const s=localStorage.getItem(SK);
  if(s){const d=new Date(s);document.getElementById('_ct_time').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});}
}
function _fmt(n){return n?Number(n).toLocaleString():'0';}
function _fETH(n){return n?(+n).toFixed(4)+' ETH':'—';}
function _fAT(n){return n?_fmt(Math.round(n))+' AT':'—';}
function _fDate(s){if(!s)return'—';const d=new Date(s);return d.toLocaleDateString('en',{day:'2-digit',month:'short'});}

window._ctSync=async function(){
  const btn=document.getElementById('_ct_sync');
  btn.classList.add('spin');btn.disabled=true;_nc=0;_setSt('amber','Syncing...');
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
    if(tp==='stakers')(d.leaderboard||[]).forEach(p=>_ups(p.name,p.wallet_address,{staker_rank:p.rank,staker_pts:p.points}));
    else if(tp==='excalibur'){
      const items=Array.isArray(d)?d:[];
      const ew={},ea={},aw={},aa={};
      items.forEach(x=>{const w=x.wallet_address;if(x.amount<100){ew[w]=(ew[w]||0)+1;ea[w]=(ea[w]||0)+x.amount;}else{aw[w]=(aw[w]||0)+1;aa[w]=(aa[w]||0)+x.amount;}});
      items.forEach(x=>_ups(x.name,x.wallet_address,{exc_eth_wins:ew[x.wallet_address]||0,exc_eth_amt:ea[x.wallet_address]||0,exc_at_wins:aw[x.wallet_address]||0,exc_at_amt:aa[x.wallet_address]||0}));
    }
    else if(tp==='duel')(d.arena_nh||[]).forEach(p=>_ups(null,p.wallet_address,{elo:Math.round(p.currentElo),elo_high:Math.round(p.highestElo),duel_wins:p.wins,duel_losses:p.losses,duel_streak:p.currentStreak,duel_games:p.gamesPlayed}));
    else(d.leaderboard||[]).forEach(p=>_ups(p.name,p.wallet_address,{[tp+'_rank']:p.rank,[tp+'_pts']:p.points}));
  });
  _sDB();_upS();
  const tot=Object.keys(_db).length;
  _setSt(tot>0?'green':'red',tot>0?tot.toLocaleString()+' players · '+_nc+' new':'No data');
  btn.classList.remove('spin');btn.disabled=false;
  btn.innerHTML='<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync';
};

function _named(){return Object.values(_db).filter(p=>p.name);}

function _showDD(q){
  const w=document.getElementById('_ct_dd');if(!q||q.length<2){w.innerHTML='';return;}
  const m=_named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,7);
  if(!m.length){w.innerHTML='';return;}
  w.innerHTML='<div class="dd">'+m.map(p=>{
    const s=p.sources,mt=[];
    if(s.exc_eth_wins)mt.push(s.exc_eth_wins+'x⚔ETH');
    if(s.exc_at_wins)mt.push(s.exc_at_wins+'x🗡AT');
    if(s.elo)mt.push('ELO '+s.elo);
    if(s.staker_rank)mt.push('#'+s.staker_rank);
    return '<div class="di" onclick="window._ctPick(\''+p.name.replace(/'/g,"\\'")+'\')"><div class="dav">'+p.name.slice(0,2).toUpperCase()+'</div><div><div style="font-size:11px;font-weight:500;color:#F4F4F6">'+p.name+'</div><div style="font-size:9px;color:#555568">'+( mt.join(' · ')||'indexed')+'</div></div></div>';
  }).join('')+'</div>';
}
window._ctPick=function(n){document.getElementById('_ct_si').value=n;document.getElementById('_ct_dd').innerHTML='';window._ctSearch();};
window._ctSearch=function(){
  const q=document.getElementById('_ct_si').value.trim();if(!q)return;
  document.getElementById('_ct_dd').innerHTML='';
  const f=_named().find(p=>p.name.toLowerCase()===q.toLowerCase())||_named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
  if(f)_renderProfile(f);
  else document.getElementById('_ct_ct').innerHTML='<div class="nf"><div style="font-size:18px;margin-bottom:6px">🔍</div><div style="font-size:11px;font-weight:600;color:#F4F4F6;margin-bottom:4px">"'+q+'" not found</div><div style="font-size:9px;color:#555568;line-height:1.8">Not in top-100 yet.</div></div>';
};
window._ctTab=function(tab){
  _curTab=tab;
  document.querySelectorAll('#_ct_app .tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===tab));
  if(_curP)_renderTab(_curP);
};
function _renderProfile(p){
  _curP=p;_curTab='overview';
  const s=p.sources,av=(p.name||'??').slice(0,2).toUpperCase();
  const ws=p.wallet?p.wallet.slice(0,10)+'…'+p.wallet.slice(-6):'—';
  const bg=[];
  if(s.exc_eth_wins)bg.push('<span class="badge bg">⚔ '+s.exc_eth_wins+'x ETH</span>');
  if(s.exc_at_wins)bg.push('<span class="badge bp">🗡 '+s.exc_at_wins+'x AT</span>');
  if(s.elo)bg.push('<span class="badge bb">ELO '+s.elo+'</span>');
  if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank']))bg.push('<span class="badge bt">🏝 Islander</span>');
  if(s.staker_rank)bg.push('<span class="badge bm">#'+s.staker_rank+' Staker</span>');
  const since=p.firstSeen?_fDate(p.firstSeen):'—';
  document.getElementById('_ct_ct').innerHTML='<div class="pf">'+
    '<div class="cd"><div class="cs"></div><div class="cb"><div class="ph">'+
      '<div class="pav">'+av+'</div>'+
      '<div style="flex:1;min-width:0"><div class="pn">'+p.name+'</div><div class="pw">'+ws+'</div><div class="pb">'+bg.join('')+'</div></div>'+
      '<div style="text-align:right;flex-shrink:0"><div style="font-size:8px;color:#555568">First seen</div><div style="font-size:10px;color:#9090A0;margin-top:2px">'+since+'</div></div>'+
    '</div></div></div>'+
    '<div class="tabs">'+
      '<div class="tab on" data-tab="overview" onclick="window._ctTab(\'overview\')">Overview</div>'+
      '<div class="tab" data-tab="excalibur" onclick="window._ctTab(\'excalibur\')">⚔ Excalibur</div>'+
      '<div class="tab" data-tab="duels" onclick="window._ctTab(\'duels\')">Duels</div>'+
      '<div class="tab" data-tab="islands" onclick="window._ctTab(\'islands\')">Islands</div>'+
    '</div>'+
    '<div id="_ct_tab"></div>'+
  '</div>';
  _renderTab(p);
}
function _renderTab(p){
  const s=p.sources,el=document.getElementById('_ct_tab');if(!el)return;
  if(_curTab==='overview'){
    const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
    let h='<div style="padding:10px">';
    if(s.elo||s.duel_wins!==undefined){
      h+='<div class="sh">Duel Arena</div><div class="kg">'+
        (s.elo?'<div class="k"><div class="kl">ELO</div><div class="kv b">'+s.elo+'</div>'+(s.elo_high?'<div class="ks">Peak '+s.elo_high+'</div>':'')+'</div>':'')+
        (s.duel_wins!==undefined?'<div class="k"><div class="kl">W / L</div><div class="kv">'+s.duel_wins+' <span style="color:#555568;font-size:12px">/ '+s.duel_losses+'</span></div></div>':'')+
        (wr!==null?'<div class="k"><div class="kl">Win rate</div><div class="kv t">'+wr+'%</div>'+(s.duel_games?'<div class="ks">'+s.duel_games+' games</div>':'')+'</div>':'')+
        (s.duel_streak!==undefined?'<div class="k"><div class="kl">Streak</div><div class="kv '+(s.duel_streak>0?'t':s.duel_streak<0?'r':'')+'">'+(s.duel_streak>0?'+':'')+s.duel_streak+'</div></div>':'')+
      '</div>';
    }
    if(s.exc_eth_wins||s.exc_at_wins){
      h+='<div class="sh">Excalibur Jackpots</div><div class="kg kg2">'+
        (s.exc_eth_wins?'<div class="k"><div class="kl">⚔ ETH Jackpot</div><div class="kv g">'+s.exc_eth_wins+'x</div><div class="ks">'+_fETH(s.exc_eth_amt)+'</div></div>':'')+
        (s.exc_at_wins?'<div class="k"><div class="kl">🗡 AT Jackpot</div><div class="kv g">'+s.exc_at_wins+'x</div><div class="ks">'+_fAT(s.exc_at_amt)+'</div></div>':'')+
      '</div>';
    }
    const top=[s.staker_rank&&['💎','Top staker','#'+s.staker_rank,_fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)],s.cook_rank&&['🍳','Cooking','#'+s.cook_rank,_fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)],s.craft_rank&&['🪡','Crafting','#'+s.craft_rank,_fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)]].filter(Boolean);
    if(top.length)h+='<div class="sh">Top Ranks</div>'+top.map(([ic,nm,rk,vl,pt])=>'<div class="li"><div class="lic">'+ic+'</div><div class="ln">'+nm+'</div><div class="lbw"><div class="lbf" style="width:'+pt+'%"></div></div><div class="lv">'+vl+'</div><div class="lr">'+rk+'</div></div>').join('');
    el.innerHTML=h+'</div>';
  }
  else if(_curTab==='excalibur'){
    let h='<div style="padding:10px">';
    if(!s.exc_eth_wins&&!s.exc_at_wins)h+='<div class="em"><div style="font-size:18px;margin-bottom:6px">⚔</div><div style="color:#9090A0;font-size:11px">No Excalibur wins</div></div>';
    else{
      if(s.exc_eth_wins)h+='<div class="sh">ETH Jackpot — Staked Duels</div><div class="kg kg2"><div class="k"><div class="kl">Wins</div><div class="kv g">'+s.exc_eth_wins+'x</div></div><div class="k"><div class="kl">Total won</div><div class="kv g">'+_fETH(s.exc_eth_amt)+'</div></div></div>';
      if(s.exc_at_wins)h+='<div class="sh" style="margin-top:6px">AT Jackpot — Sword in the Stone</div><div class="kg kg2"><div class="k"><div class="kl">Wins</div><div class="kv g">'+s.exc_at_wins+'x</div><div class="ks">100k AT per pull</div></div><div class="k"><div class="kl">Total won</div><div class="kv g">'+_fAT(s.exc_at_amt)+'</div></div></div>';
    }
    const all=_named();
    const topETH=all.filter(p=>p.sources.exc_eth_wins).sort((a,b)=>b.sources.exc_eth_amt-a.sources.exc_eth_amt).slice(0,5);
    const topAT=all.filter(p=>p.sources.exc_at_wins).sort((a,b)=>b.sources.exc_at_amt-a.sources.exc_at_amt).slice(0,5);
    if(topETH.length)h+='<div class="sh" style="margin-top:8px">All-time ETH top-5</div>'+topETH.map((p,i)=>'<div style="display:flex;align-items:center;gap:7px;padding:6px 9px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px"><span style="font-family:\'Press Start 2P\',monospace;font-size:7px;color:#555568;min-width:14px">#'+(i+1)+'</span><span style="flex:1;font-size:11px;font-weight:600;color:#F4F4F6">'+p.name+'</span><span style="font-size:9px;color:#555568">'+p.sources.exc_eth_wins+'x</span><span style="font-size:11px;font-weight:700;color:#F0A500">'+_fETH(p.sources.exc_eth_amt)+'</span></div>').join('');
    if(topAT.length)h+='<div class="sh" style="margin-top:8px">All-time AT top-5</div>'+topAT.map((p,i)=>'<div style="display:flex;align-items:center;gap:7px;padding:6px 9px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px"><span style="font-family:\'Press Start 2P\',monospace;font-size:7px;color:#555568;min-width:14px">#'+(i+1)+'</span><span style="flex:1;font-size:11px;font-weight:600;color:#F4F4F6">'+p.name+'</span><span style="font-size:9px;color:#555568">'+p.sources.exc_at_wins+'x</span><span style="font-size:11px;font-weight:700;color:#F0A500">'+_fAT(p.sources.exc_at_amt)+'</span></div>').join('');
    el.innerHTML=h+'</div>';
  }
  else if(_curTab==='duels'){
    el.innerHTML='<div style="padding:10px"><div class="sh">Duel history</div><div id="_ct_dh"><div style="text-align:center;padding:16px;color:#555568;font-size:11px">Loading...</div></div></div>';
    _loadDuels(p.wallet);
  }
  else if(_curTab==='islands'){
    const all2=[['🍳','Cooking','cook'],['🪡','Crafting','craft'],['🔨','Smelting','smelt'],['🌱','Farming','farm'],['🎣','Fishing','fish'],['⛏','Mining','mine'],['🌿','Gathering','gather']];
    const ranked=all2.filter(([,,k])=>s[k+'_rank']);
    let h='<div style="padding:10px">';
    if(!ranked.length)h+='<div class="em"><div style="font-size:18px;margin-bottom:6px">🏝</div><div style="color:#9090A0;font-size:11px">Not ranked in Islands</div></div>';
    else h+='<div class="sh">Leaderboard positions</div>'+ranked.map(([ic,nm,k])=>'<div class="li"><div class="lic">'+ic+'</div><div class="ln">'+nm+'</div><div class="lbw"><div class="lbf" style="width:'+Math.max(5,100-s[k+'_rank'])+'%"></div></div><div class="lv">'+_fmt(s[k+'_pts'])+' pts</div><div class="lr">#'+s[k+'_rank']+'</div></div>').join('');
    el.innerHTML=h+'</div>';
  }
}
async function _loadDuels(wallet){
  if(!wallet){document.getElementById('_ct_dh').innerHTML='<div style="font-size:10px;color:#555568;padding:8px 0">No wallet data available</div>';return;}
  try{
    const data=await fetch(BASE+'/user/matchhistory',{credentials:'include'}).then(r=>r.json());
    const lw=wallet.toLowerCase();
    const mine=data.filter(d=>d.source_id?.toLowerCase()===lw||d.opponent_id?.toLowerCase()===lw);
    if(!mine.length){document.getElementById('_ct_dh').innerHTML='<div style="font-size:10px;color:#555568;padding:8px 0">No duels found in match history for this player.<br><br>Note: /user/matchhistory shows your own duels. This player\'s duels visible here are ones where you played against them.</div>';return;}
    const wins=mine.filter(d=>d.winner_id?.toLowerCase()===lw).length;
    const total=mine.length;
    const typeMap={'flower_poker':'🌸 Flower Poker','whip':'🥊 Whip','rock_paper_scissors':'✂️ RPS','dharoks':'⚔️ Dharoks','regular':'⚔️ Regular','arena_dm':'🏟️ Arena'};
    const rows=mine.slice(0,50).map(d=>{
      const isMe=d.source_id?.toLowerCase()===lw;
      const won=d.winner_id?.toLowerCase()===lw;
      const opp=isMe?d.opponent_name:d.source_name;
      const type=typeMap[d.duel_type]||d.duel_type||'Duel';
      const stake=d.rules?.stakeType==='crypto_ethereum'?'<span style="color:#F0A500;font-size:9px;flex-shrink:0">ETH</span>':d.rules?.stakeType==='game_item'?'<span style="color:#8B5CF6;font-size:9px;flex-shrink:0">Item</span>':'';
      return '<div class="dr-row"><div class="dr-res '+(won?'dw':'dl')+'">'+(won?'W':'L')+'</div><div style="flex:1;font-size:10px;font-weight:500;color:#F4F4F6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(opp||'Unknown')+'</div><div style="font-size:9px;color:#555568;flex-shrink:0">'+type+'</div>'+stake+'<div style="font-size:9px;color:#555568;min-width:44px;text-align:right;flex-shrink:0">'+_fDate(d.created_at)+'</div></div>';
    }).join('');
    document.getElementById('_ct_dh').innerHTML=
      '<div style="display:flex;gap:5px;margin-bottom:8px">'+
        '<div class="k" style="flex:1"><div class="kl">Matches</div><div class="kv">'+total+'</div></div>'+
        '<div class="k" style="flex:1"><div class="kl">Wins</div><div class="kv t">'+wins+'</div></div>'+
        '<div class="k" style="flex:1"><div class="kl">Win rate</div><div class="kv t">'+(total?Math.round(wins/total*100):0)+'%</div></div>'+
      '</div>'+
      '<div style="font-size:9px;color:#555568;margin-bottom:5px">Showing '+Math.min(50,mine.length)+' of '+mine.length+' duels</div>'+
      rows;
  }catch(e){document.getElementById('_ct_dh').innerHTML='<div style="font-size:10px;color:#EF4444">'+e.message+'</div>';}
}

document.getElementById('_ct_close').onclick=()=>{document.getElementById('_ct_app').remove();};
document.getElementById('_ct_sync').onclick=window._ctSync;
document.getElementById('_ct_si').addEventListener('input',e=>_showDD(e.target.value));
document.getElementById('_ct_si').addEventListener('keydown',e=>{if(e.key==='Enter')window._ctSearch();});
document.getElementById('_ct_go').onclick=window._ctSearch;
document.addEventListener('click',e=>{if(document.getElementById('_ct_app')&&!e.target.closest('#_ct_app .sw'))document.getElementById('_ct_dd').innerHTML='';});

_lDB();const cc=Object.keys(_db).length;
if(cc>0){_upS();_setSt('amber',cc.toLocaleString()+' cached · syncing...');}
window._ctSync();
})();
