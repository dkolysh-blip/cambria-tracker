// Cambria Tracker v3
// Run on lobby.cambria.gg — press F12 → Console → paste → Enter
// Run again to close
(function(){
if(document.getElementById('_ct')){document.getElementById('_ct').remove();document.getElementById('_ctstyle')?.remove();return;}

const BASE='https://lobby-api.cambria.gg:443';
const DK='cambria_db_v8',SK='cambria_sync_v8';
let db={},nc=0,curTab='overview',curPlayer=null;

function lDB(){try{db=JSON.parse(localStorage.getItem(DK)||'{}')}catch(e){db={}}}
function sDB(){try{localStorage.setItem(DK,JSON.stringify(db));localStorage.setItem(SK,new Date().toISOString())}catch(e){}}
function ups(name,wallet,data){
  if(!name&&!wallet)return;const k=(wallet||name).toLowerCase();
  if(!db[k]){db[k]={name,wallet,sources:{},firstSeen:new Date().toISOString()};nc++;}
  if(name)db[k].name=name;if(wallet)db[k].wallet=wallet;
  db[k].lastSeen=new Date().toISOString();Object.assign(db[k].sources,data);
}
function $(id){return document.getElementById(id)}
function setSt(c,t){$('_sd').className='_dot _d'+c;$('_st').textContent=t;}
function upS(){
  $('_dbt').textContent=Object.keys(db).length.toLocaleString();
  $('_dbn').textContent=nc;
  const s=localStorage.getItem(SK);
  if(s){const d=new Date(s);$('_dbtm').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});}
}
function named(){return Object.values(db).filter(p=>p.name);}
function fmt(n){return n?Number(n).toLocaleString():'0';}
function fmtETH(n){return n?(+n).toFixed(4)+' ETH':'—';}
function fmtAT(n){return n?fmt(Math.round(n))+' AT':'—';}
function fmtDate(s){if(!s)return'—';const d=new Date(s);return d.toLocaleDateString('en',{day:'2-digit',month:'short'});}

const style=document.createElement('style');
style.id='_ctstyle';
style.textContent=`
#_ct{position:fixed;top:0;right:0;width:400px;height:100vh;background:#0C0C0F;border-left:1px solid rgba(240,165,0,0.2);z-index:99999;display:flex;flex-direction:column;font-family:'Segoe UI',system-ui,sans-serif;font-size:13px;color:#F4F4F6;box-shadow:-8px 0 32px rgba(0,0,0,0.8)}
#_ct *{box-sizing:border-box;margin:0;padding:0}
#_ct::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(240,165,0,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,0.012) 1px,transparent 1px);background-size:32px 32px;pointer-events:none}
._hdr{padding:11px 13px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:9px;background:#0d0d11;flex-shrink:0;position:relative;z-index:1}
._hdr::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,#F0A500,transparent 60%)}
._ttl{font-size:9px;font-weight:800;color:#F0A500;letter-spacing:2px}
._sub{font-size:9px;color:#555568;margin-top:2px}
._sbtn{display:flex;align-items:center;gap:5px;padding:5px 10px;background:rgba(240,165,0,0.08);border:1px solid rgba(240,165,0,0.2);border-radius:6px;color:#F0A500;font-size:10px;font-weight:700;cursor:pointer;transition:all .15s;margin-left:auto}
._sbtn:hover{background:rgba(240,165,0,.15)}
._sbtn:disabled{opacity:.4}
._sbtn svg{transition:transform .6s}
._sbtn.spin svg{animation:_spin .7s linear infinite}
@keyframes _spin{to{transform:rotate(360deg)}}
._xbtn{background:none;border:none;color:#555568;cursor:pointer;font-size:20px;line-height:1;padding:2px 0 2px 8px}
._xbtn:hover{color:#9090A0}
._status{padding:5px 13px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);font-size:10px;color:#9090A0;display:flex;align-items:center;gap:6px;flex-shrink:0;position:relative;z-index:1}
._dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
._dgreen{background:#0FA870;box-shadow:0 0 6px rgba(15,168,112,.5)}._damber{background:#F0A500}._dred{background:#EF4444}._dgray{background:#555568}
._stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px 10px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:1}
._sc{background:#17171E;border-radius:7px;padding:6px 8px;text-align:center}
._sn{font-size:16px;font-weight:700;color:#F4F4F6;line-height:1}._sna{color:#F0A500}._sl{font-size:9px;color:#555568;margin-top:2px}
._sw{padding:7px 9px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:10}
._sb{display:flex;background:#17171E;border:1px solid rgba(240,165,0,0.18);border-radius:9px;overflow:hidden;transition:border-color .15s}
._sb:focus-within{border-color:#F0A500;box-shadow:0 0 0 2px rgba(240,165,0,.1)}
._si{flex:1;height:33px;background:transparent;border:none;outline:none;font-size:12px;color:#F4F4F6;padding:0 11px}
._si::placeholder{color:#555568}
._sg{height:33px;padding:0 13px;background:#F0A500;border:none;color:#1a0e00;font-size:11px;font-weight:700;cursor:pointer}
._sg:hover{background:#FFD166}
._dd{position:absolute;left:9px;right:9px;top:100%;background:#17171E;border:1px solid rgba(240,165,0,0.2);border-top:none;border-radius:0 0 9px 9px;overflow:hidden;z-index:100}
._di{display:flex;align-items:center;gap:8px;padding:7px 11px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.06);transition:background .1s}
._di:last-child{border-bottom:none}._di:hover{background:#1E1E28}
._dav{width:24px;height:24px;border-radius:50%;background:rgba(240,165,0,0.08);border:1px solid rgba(240,165,0,0.2);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:#F0A500;flex-shrink:0}
._tabs{display:flex;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;position:relative;z-index:1}
._tab{flex:1;padding:7px 3px;font-size:9px;font-weight:700;text-align:center;cursor:pointer;color:#555568;border-bottom:2px solid transparent;transition:all .15s}
._tab:hover{color:#9090A0}._tab.on{color:#F0A500;border-bottom-color:#F0A500}
._ct{flex:1;overflow-y:auto;padding:9px;position:relative;z-index:1}
._ct::-webkit-scrollbar{width:4px}._ct::-webkit-scrollbar-track{background:#0C0C0F}._ct::-webkit-scrollbar-thumb{background:rgba(240,165,0,0.18);border-radius:2px}
._pf{animation:_fu .2s ease}@keyframes _fu{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
._cd{background:#111116;border:1px solid rgba(240,165,0,0.18);border-radius:11px;overflow:hidden;margin-bottom:7px}
._cs{height:2px}._csg{background:linear-gradient(90deg,#F0A500 0%,transparent 100%)}
._cb{padding:11px 13px}
._ph{display:flex;align-items:flex-start;gap:10px}
._pav{width:40px;height:40px;border-radius:50%;background:rgba(240,165,0,0.08);border:2px solid rgba(240,165,0,0.2);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#F0A500;flex-shrink:0}
._pn{font-size:9px;font-weight:800;color:#F4F4F6;letter-spacing:1px;line-height:1.5}
._pw{font-family:monospace;font-size:9px;color:#555568;margin-top:3px}
._pb{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
._badge{display:inline-flex;align-items:center;gap:2px;font-size:8px;font-weight:700;padding:2px 6px;border-radius:20px;border:1px solid}
._bg{background:rgba(240,165,0,.12);color:#F0A500;border-color:rgba(240,165,0,.3)}
._bt{background:rgba(15,168,112,.1);color:#0FA870;border-color:rgba(15,168,112,.3)}
._bb{background:rgba(59,130,246,.1);color:#3B82F6;border-color:rgba(59,130,246,.3)}
._bm{background:rgba(255,255,255,.04);color:#9090A0;border-color:rgba(255,255,255,0.06)}
._bp{background:rgba(139,92,246,.12);color:#8B5CF6;border-color:rgba(139,92,246,.3)}
._sh{display:flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#555568;margin-bottom:7px}
._sh::after{content:'';flex:1;height:1px;background:rgba(255,255,255,0.06)}
._kg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px}
._kg2{grid-template-columns:repeat(2,1fr)}
._k{background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;padding:7px 9px}
._kl{font-size:8px;color:#555568;margin-bottom:2px}._kv{font-size:15px;font-weight:700;color:#F4F4F6;line-height:1}
._kv.g{color:#F0A500}._kv.t{color:#0FA870}._kv.b{color:#3B82F6}._kv.r{color:#EF4444}
._ks{font-size:9px;color:#555568;margin-top:2px}
._li{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px}
._li:hover{border-color:rgba(240,165,0,0.18)}
._lic{font-size:13px;width:16px;text-align:center;flex-shrink:0}._ln{flex:1;font-size:11px;font-weight:500;color:#9090A0}
._lbw{width:40px;height:3px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;flex-shrink:0}._lbf{height:100%;border-radius:2px;background:#F0A500}
._lv{font-size:10px;color:#555568;min-width:70px;text-align:right}._lr{font-size:8px;font-weight:700;color:#F0A500;flex-shrink:0;margin-left:5px}
._dr{display:flex;align-items:center;gap:5px;padding:5px 8px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px;font-size:10px}
._dr:hover{border-color:rgba(240,165,0,0.18)}
._drc{width:15px;height:15px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;flex-shrink:0}
._drw{background:rgba(15,168,112,.15);color:#0FA870}._drl{background:rgba(239,68,68,.15);color:#EF4444}
._dro{flex:1;color:#F4F4F6;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
._drt{font-size:9px;color:#555568;flex-shrink:0}._drd{font-size:9px;color:#555568;flex-shrink:0}._drs{font-size:9px;color:#F0A500;flex-shrink:0}
._ex{display:flex;align-items:center;gap:7px;padding:5px 8px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:7px;margin-bottom:3px}
._exn{flex:1;font-size:11px;font-weight:600;color:#F4F4F6}._exa{font-size:11px;font-weight:700;color:#F0A500}._exd{font-size:9px;color:#555568}
._em{text-align:center;padding:28px 12px;color:#555568}
._nf{background:#111116;border:1px solid rgba(255,255,255,0.06);border-radius:11px;padding:24px 12px;text-align:center}
`;
document.head.appendChild(style);

const ov=document.createElement('div');
ov.id='_ct';
ov.innerHTML=`
<div class="_hdr">
  <span style="font-size:16px">⚔</span>
  <div><div class="_ttl">CAMBRIA TRACKER</div><div class="_sub">Player Intel · First Landing</div></div>
  <button class="_sbtn" id="_syncBtn" onclick="window._ctSync()">
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync
  </button>
  <button class="_xbtn" onclick="document.getElementById('_ct').remove();document.getElementById('_ctstyle').remove()">×</button>
</div>
<div class="_status"><div class="_dot _damber" id="_sd"></div><span id="_st">Loading...</span></div>
<div class="_stats">
  <div class="_sc"><div class="_sn" id="_dbt">0</div><div class="_sl">Indexed</div></div>
  <div class="_sc"><div class="_sn _sna" id="_dbn">0</div><div class="_sl">New</div></div>
  <div class="_sc"><div class="_sn" id="_dbtm" style="font-size:11px">—</div><div class="_sl">Synced</div></div>
</div>
<div class="_sw" style="position:relative">
  <div class="_sb">
    <input class="_si" id="_si" placeholder="Search player..." autocomplete="off" spellcheck="false"/>
    <button class="_sg" onclick="window._ctSearch()">Go</button>
  </div>
  <div id="_dw"></div>
</div>
<div class="_ct" id="_content">
  <div class="_em">
    <div style="font-size:26px;margin-bottom:8px">🗡️</div>
    <div style="font-size:12px;font-weight:700;color:#9090A0;margin-bottom:4px">Search a player</div>
    <div style="font-size:10px;line-height:1.9;color:#555568">ELO · ETH & AT Excalibur<br>Islands · Duel history</div>
  </div>
</div>`;
document.body.appendChild(ov);

window._ctSync=async function(){
  const btn=$('_syncBtn');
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
      const items=Array.isArray(d)?d:[];
      const ew={},ea={},aw={},aa={};
      items.forEach(x=>{
        const w=x.wallet_address;
        if(x.amount<100){ew[w]=(ew[w]||0)+1;ea[w]=(ea[w]||0)+x.amount;}
        else{aw[w]=(aw[w]||0)+1;aa[w]=(aa[w]||0)+x.amount;}
      });
      items.forEach(x=>ups(x.name,x.wallet_address,{
        exc_eth_wins:ew[x.wallet_address]||0,exc_eth_amt:ea[x.wallet_address]||0,
        exc_at_wins:aw[x.wallet_address]||0,exc_at_amt:aa[x.wallet_address]||0,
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
};

function showDD(q){
  const w=$('_dw');
  if(!q||q.length<2){w.innerHTML='';return;}
  const m=named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,7);
  if(!m.length){w.innerHTML='';return;}
  w.innerHTML='<div class="_dd">'+m.map(p=>{
    const s=p.sources,mt=[];
    if(s.exc_eth_wins)mt.push(s.exc_eth_wins+'x⚔ETH');
    if(s.exc_at_wins)mt.push(s.exc_at_wins+'x🗡AT');
    if(s.elo)mt.push('ELO '+s.elo);
    return '<div class="_di" onclick="window._ctPick(\''+p.name.replace(/'/g,"\\'")+'\')"><div class="_dav">'+p.name.slice(0,2).toUpperCase()+'</div><div><div style="font-size:11px;font-weight:600;color:#F4F4F6">'+p.name+'</div><div style="font-size:9px;color:#555568">'+( mt.join(' · ')||'indexed')+'</div></div></div>';
  }).join('')+'</div>';
}
window._ctPick=function(n){$('_si').value=n;$('_dw').innerHTML='';window._ctSearch();};

window._ctSearch=function(){
  const q=$('_si').value.trim();if(!q)return;
  $('_dw').innerHTML='';
  const f=named().find(p=>p.name.toLowerCase()===q.toLowerCase())||named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
  if(f)window._ctRenderProfile(f);
  else $('_content').innerHTML='<div class="_nf"><div style="font-size:20px;margin-bottom:7px">🔍</div><div style="font-size:12px;font-weight:700;color:#F4F4F6;margin-bottom:4px">"'+q+'" not found</div><div style="font-size:10px;color:#555568;line-height:1.8">Not in any top-100 yet.<br>Database grows with each Sync.</div></div>';
};

window._ctSetTab=function(tab){
  curTab=tab;
  document.querySelectorAll('#_ct ._tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===tab));
  if(curPlayer)window._ctRenderTab(curPlayer);
};

window._ctRenderProfile=function(p){
  curPlayer=p;curTab='overview';
  const s=p.sources,av=(p.name||'??').slice(0,2).toUpperCase();
  const ws=p.wallet?p.wallet.slice(0,10)+'…'+p.wallet.slice(-6):'—';
  const since=p.firstSeen?fmtDate(p.firstSeen):'—';
  const bg=[];
  if(s.exc_eth_wins)bg.push('<span class="_badge _bg">⚔ '+s.exc_eth_wins+'x ETH</span>');
  if(s.exc_at_wins)bg.push('<span class="_badge _bp">🗡 '+s.exc_at_wins+'x AT</span>');
  if(s.elo)bg.push('<span class="_badge _bb">ELO '+s.elo+'</span>');
  if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank']))bg.push('<span class="_badge _bt">🏝 Islander</span>');
  if(s.staker_rank)bg.push('<span class="_badge _bm">#'+s.staker_rank+' Staker</span>');
  $('_content').innerHTML='<div class="_pf">'+
    '<div class="_cd"><div class="_cs _csg"></div><div class="_cb"><div class="_ph">'+
      '<div class="_pav">'+av+'</div>'+
      '<div style="flex:1;min-width:0"><div class="_pn">'+p.name+'</div><div class="_pw">'+ws+'</div><div class="_pb">'+bg.join('')+'</div></div>'+
      '<div style="text-align:right;flex-shrink:0"><div style="font-size:8px;color:#555568">First seen</div><div style="font-size:10px;color:#9090A0;margin-top:2px">'+since+'</div></div>'+
    '</div></div></div>'+
    '<div class="_tabs">'+
      '<div class="_tab on" data-tab="overview" onclick="window._ctSetTab(\'overview\')">Overview</div>'+
      '<div class="_tab" data-tab="excalibur" onclick="window._ctSetTab(\'excalibur\')">⚔ Excalibur</div>'+
      '<div class="_tab" data-tab="duels" onclick="window._ctSetTab(\'duels\')">Duels</div>'+
      '<div class="_tab" data-tab="islands" onclick="window._ctSetTab(\'islands\')">Islands</div>'+
    '</div>'+
    '<div id="_tabContent"></div>'+
  '</div>';
  window._ctRenderTab(p);
};

window._ctRenderTab=function(p){
  const el=$('_tabContent');if(!el)return;
  const s=p.sources;
  if(curTab==='overview'){
    const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
    let h='<div style="padding:9px">';
    if(s.elo||s.duel_wins!==undefined){
      h+='<div class="_sh">Duel Arena</div><div class="_kg">'+
        (s.elo?'<div class="_k"><div class="_kl">ELO</div><div class="_kv b">'+s.elo+'</div>'+(s.elo_high?'<div class="_ks">Peak '+s.elo_high+'</div>':'')+'</div>':'')+
        (s.duel_wins!==undefined?'<div class="_k"><div class="_kl">W / L</div><div class="_kv">'+s.duel_wins+' <span style="color:#555568;font-size:12px">/ '+s.duel_losses+'</span></div></div>':'')+
        (wr!==null?'<div class="_k"><div class="_kl">Win rate</div><div class="_kv t">'+wr+'%</div>'+(s.duel_games?'<div class="_ks">'+s.duel_games+' games</div>':'')+'</div>':'')+
        (s.duel_streak!==undefined?'<div class="_k"><div class="_kl">Streak</div><div class="_kv '+(s.duel_streak>0?'t':s.duel_streak<0?'r':'')+'">'+(s.duel_streak>0?'+':'')+s.duel_streak+'</div></div>':'')+
      '</div>';
    }
    if(s.exc_eth_wins||s.exc_at_wins){
      h+='<div class="_sh">Excalibur</div><div class="_kg _kg2">'+
        (s.exc_eth_wins?'<div class="_k"><div class="_kl">ETH Jackpot</div><div class="_kv g">'+s.exc_eth_wins+'×</div><div class="_ks">'+fmtETH(s.exc_eth_amt)+'</div></div>':'')+
        (s.exc_at_wins?'<div class="_k"><div class="_kl">AT Jackpot</div><div class="_kv g">'+s.exc_at_wins+'×</div><div class="_ks">'+fmtAT(s.exc_at_amt)+'</div></div>':'')+
      '</div>';
    }
    const top3=[
      s.staker_rank&&['💎','Staker','#'+s.staker_rank,fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)],
      s.cook_rank&&['🍳','Cooking','#'+s.cook_rank,fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)],
      s.craft_rank&&['🪡','Crafting','#'+s.craft_rank,fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)],
    ].filter(Boolean);
    if(top3.length)h+='<div class="_sh">Top Ranks</div>'+top3.map(([ic,nm,rk,vl,pt])=>'<div class="_li"><div class="_lic">'+ic+'</div><div class="_ln">'+nm+'</div><div class="_lbw"><div class="_lbf" style="width:'+pt+'%"></div></div><div class="_lv">'+vl+'</div><div class="_lr">'+rk+'</div></div>').join('');
    h+='</div>';el.innerHTML=h;
  }
  else if(curTab==='excalibur'){
    let h='<div style="padding:9px">';
    if(!s.exc_eth_wins&&!s.exc_at_wins){
      h+='<div class="_em"><div style="font-size:20px;margin-bottom:8px">⚔</div><div style="color:#9090A0;font-size:11px">No Excalibur wins recorded</div></div>';
    } else {
      if(s.exc_eth_wins)h+='<div class="_sh">ETH Jackpot — Staked Duels</div><div class="_kg _kg2"><div class="_k"><div class="_kl">Wins</div><div class="_kv g">'+s.exc_eth_wins+'×</div></div><div class="_k"><div class="_kl">Total won</div><div class="_kv g">'+fmtETH(s.exc_eth_amt)+'</div></div></div>';
      if(s.exc_at_wins)h+='<div class="_sh" style="margin-top:6px">AT Jackpot — Sword in the Stone</div><div class="_kg _kg2"><div class="_k"><div class="_kl">Wins</div><div class="_kv g">'+s.exc_at_wins+'×</div><div class="_ks">100k AT per pull</div></div><div class="_k"><div class="_kl">Total won</div><div class="_kv g">'+fmtAT(s.exc_at_amt)+'</div></div></div>';
    }
    h+='<div style="margin-top:8px"><div class="_sh">All-time Top-5</div>';
    h+='<div style="font-size:9px;color:#555568;margin-bottom:5px">ETH Jackpot</div>';
    const eTop=Object.values(db).filter(p=>p.name&&p.sources.exc_eth_wins).sort((a,b)=>b.sources.exc_eth_amt-a.sources.exc_eth_amt).slice(0,5);
    h+=eTop.length?eTop.map((p,i)=>'<div class="_ex"><span style="font-size:7px;font-weight:700;color:#555568;min-width:14px">#'+(i+1)+'</span><span class="_exn">'+p.name+'</span><span style="font-size:9px;color:#555568">'+p.sources.exc_eth_wins+'×</span><span class="_exa">'+fmtETH(p.sources.exc_eth_amt)+'</span></div>').join(''):'<div style="font-size:10px;color:#555568">Sync to load</div>';
    h+='<div style="font-size:9px;color:#555568;margin:6px 0 5px">AT Jackpot (Sword in the Stone)</div>';
    const aTop=Object.values(db).filter(p=>p.name&&p.sources.exc_at_wins).sort((a,b)=>b.sources.exc_at_amt-a.sources.exc_at_amt).slice(0,5);
    h+=aTop.length?aTop.map((p,i)=>'<div class="_ex"><span style="font-size:7px;font-weight:700;color:#555568;min-width:14px">#'+(i+1)+'</span><span class="_exn">'+p.name+'</span><span style="font-size:9px;color:#555568">'+p.sources.exc_at_wins+'×</span><span class="_exa">'+fmtAT(p.sources.exc_at_amt)+'</span></div>').join(''):'<div style="font-size:10px;color:#555568">No AT wins yet</div>';
    h+='</div></div>';el.innerHTML=h;
  }
  else if(curTab==='duels'){
    el.innerHTML='<div style="padding:9px"><div class="_sh">Duel History</div><div id="_duelContent"><div style="text-align:center;padding:16px;color:#555568;font-size:11px">Loading...</div></div></div>';
    window._ctLoadDuels(p.wallet);
  }
  else if(curTab==='islands'){
    const all=[['🍳','Cooking','cook'],['🪡','Crafting','craft'],['🔨','Smelting','smelt'],['🌱','Farming','farm'],['🎣','Fishing','fish'],['⛏','Mining','mine'],['🌿','Gathering','gather']];
    const ranked=all.filter(([,,k])=>s[k+'_rank']);
    let h='<div style="padding:9px">';
    if(!ranked.length){h+='<div class="_em"><div style="font-size:20px;margin-bottom:8px">🏝</div><div style="color:#9090A0;font-size:11px">Not in any Islands top-100</div></div>';}
    else{h+='<div class="_sh">Leaderboard positions</div>'+ranked.map(([ic,nm,k])=>'<div class="_li"><div class="_lic">'+ic+'</div><div class="_ln">'+nm+'</div><div class="_lbw"><div class="_lbf" style="width:'+Math.max(5,100-s[k+'_rank'])+'%"></div></div><div class="_lv">'+fmt(s[k+'_pts'])+' pts</div><div class="_lr">#'+s[k+'_rank']+'</div></div>').join('');}
    h+='</div>';el.innerHTML=h;
  }
};

window._ctLoadDuels=async function(wallet){
  const el=$('_duelContent');if(!el)return;
  try{
    const data=await fetch(BASE+'/user/matchhistory',{credentials:'include'}).then(r=>r.json());
    const lw=wallet?.toLowerCase();
    const mine=lw?data.filter(d=>d.source_id?.toLowerCase()===lw||d.opponent_id?.toLowerCase()===lw):data;
    if(!mine.length){el.innerHTML='<div style="font-size:10px;color:#555568;padding:8px 0">No duels found in history</div>';return;}
    const wins=mine.filter(d=>d.winner_id?.toLowerCase()===lw).length;
    const total=mine.length;
    const wr=total?Math.round(wins/total*100):0;
    const rows=mine.slice(0,30).map(d=>{
      const isSrc=d.source_id?.toLowerCase()===lw;
      const opp=isSrc?d.opponent_name:d.source_name;
      const won=d.winner_id?.toLowerCase()===lw;
      const type=(d.duel_type||'').replace(/_/g,' ');
      const stk=d.rules?.stakeType==='crypto_ethereum'?'ETH':d.rules?.stakeType==='game_item'?'Item':'';
      return '<div class="_dr"><div class="_drc '+(won?'_drw':'_drl')+'">'+(won?'W':'L')+'</div><div class="_dro">'+(opp||'?')+'</div><div class="_drt">'+type+'</div>'+(stk?'<div class="_drs">'+stk+'</div>':'')+'<div class="_drd">'+fmtDate(d.created_at)+'</div></div>';
    }).join('');
    el.innerHTML='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px"><div class="_k"><div class="_kl">Matches</div><div class="_kv" style="font-size:14px">'+total+'</div></div><div class="_k"><div class="_kl">Wins</div><div class="_kv t" style="font-size:14px">'+wins+'</div></div><div class="_k"><div class="_kl">Win rate</div><div class="_kv t" style="font-size:14px">'+wr+'%</div></div></div><div style="font-size:9px;color:#555568;margin-bottom:5px">Last '+Math.min(30,total)+' duels</div>'+rows;
  }catch(e){if(el)el.innerHTML='<div style="font-size:10px;color:#EF4444">'+e.message+'</div>';}
};

$('_si').addEventListener('input',e=>showDD(e.target.value));
$('_si').addEventListener('keydown',e=>{if(e.key==='Enter')window._ctSearch();});
document.addEventListener('click',e=>{if(!e.target.closest('#_ct ._sw'))$('_dw').innerHTML='';});
lDB();const cc=Object.keys(db).length;
if(cc>0){upS();setSt('amber',cc.toLocaleString()+' cached · syncing...');}
window._ctSync();
})();
