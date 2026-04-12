// Cambria Tracker v4 — run on lobby.cambria.gg
// Opens tracker as sidebar. Re-run to close.
(function(){
  const EXISTING = document.getElementById('_ct_root');
  if(EXISTING){ EXISTING.remove(); return; }

  const BASE = 'https://lobby-api.cambria.gg:443';
  const DB_KEY = 'cambria_db_v9';
  const SYNC_KEY = 'cambria_sync_v9';
  let db = {}, newCount = 0;

  // ── DB helpers ──
  function loadDB(){ try{ db=JSON.parse(localStorage.getItem(DB_KEY)||'{}') }catch(e){ db={} } }
  function saveDB(){ try{ localStorage.setItem(DB_KEY,JSON.stringify(db)); localStorage.setItem(SYNC_KEY,new Date().toISOString()) }catch(e){} }
  function upsert(name,wallet,data){
    if(!name&&!wallet) return;
    const k=(wallet||name).toLowerCase();
    if(!db[k]){ db[k]={name,wallet,sources:{},firstSeen:new Date().toISOString()}; newCount++; }
    if(name) db[k].name=name;
    if(wallet) db[k].wallet=wallet;
    db[k].lastSeen=new Date().toISOString();
    Object.assign(db[k].sources,data);
  }
  function named(){ return Object.values(db).filter(p=>p.name) }
  function fmt(n){ if(!n&&n!==0) return '—'; n=Number(n); if(n>=1e9) return (n/1e9).toFixed(2)+'B'; if(n>=1e6) return (n/1e6).toFixed(2)+'M'; if(n>=1e3) return (n/1e3).toFixed(0)+'K'; return n.toLocaleString() }
  function fmtETH(n){ return n?(+n).toFixed(4)+' ETH':'—' }
  function fmtDate(s){ if(!s) return '—'; const d=new Date(s); return d.toLocaleDateString('en',{day:'2-digit',month:'short'}) }
  function fmtTime(s){ if(!s) return '—'; const d=new Date(s); return d.toLocaleDateString('en',{day:'2-digit',month:'short'})+' '+d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'}) }

  // ── API ──
  async function api(path){
    const r = await fetch(BASE+path,{credentials:'include'});
    if(!r.ok) throw new Error('HTTP '+r.status);
    return r.json();
  }

  // ── Inject fonts if needed ──
  if(!document.getElementById('_ct_fonts')){
    const l=document.createElement('link');
    l.id='_ct_fonts'; l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap';
    document.head.appendChild(l);
  }

  // ── Inject styles ──
  if(!document.getElementById('_ct_style')){
    const s=document.createElement('style');
    s.id='_ct_style';
    s.textContent=`
#_ct_root{position:fixed;top:0;right:0;width:420px;height:100vh;z-index:99999;display:flex;flex-direction:column;font-family:'Outfit',system-ui,sans-serif;font-size:13px;color:#F4F4F6;background:#0C0C0F;border-left:1px solid rgba(240,165,0,0.22);box-shadow:-6px 0 28px rgba(0,0,0,0.7)}
#_ct_root *{box-sizing:border-box;margin:0;padding:0}
#_ct_root::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(240,165,0,.015) 1px,transparent 1px),linear-gradient(90deg,rgba(240,165,0,.015) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;z-index:0}
#_ct_root>*{position:relative;z-index:1}
._ct_hdr{padding:10px 13px;border-bottom:1px solid rgba(255,255,255,.06);display:flex;align-items:center;gap:9px;background:#0d0d11;flex-shrink:0}
._ct_hdr::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,#F0A500,transparent 60%)}
._ct_ttl{font-family:'Press Start 2P',monospace;font-size:7px;color:#F0A500;letter-spacing:2px}
._ct_sub{font-size:9px;color:#555568;margin-top:2px}
._ct_btn{display:flex;align-items:center;gap:5px;padding:6px 10px;background:rgba(240,165,0,.08);border:1px solid rgba(240,165,0,.2);border-radius:6px;color:#F0A500;font-size:10px;font-weight:700;font-family:'Outfit',sans-serif;cursor:pointer;transition:all .15s}
._ct_btn:hover{background:rgba(240,165,0,.16);border-color:rgba(240,165,0,.5)}
._ct_btn:disabled{opacity:.4;cursor:not-allowed}
._ct_btn svg{flex-shrink:0}
._ct_btn._spin svg{animation:_ct_spin .7s linear infinite}
@keyframes _ct_spin{to{transform:rotate(360deg)}}
._ct_close{background:none;border:none;color:#555568;cursor:pointer;font-size:20px;line-height:1;padding:0 2px;font-family:inherit}
._ct_close:hover{color:#9090A0}
._ct_status{padding:5px 13px;background:#111116;border-bottom:1px solid rgba(255,255,255,.06);font-size:10px;color:#9090A0;display:flex;align-items:center;gap:6px;flex-shrink:0}
._ct_dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
._ct_dg{background:#0FA870;box-shadow:0 0 5px rgba(15,168,112,.5)}
._ct_da{background:#F0A500}
._ct_dr{background:#EF4444}
._ct_dx{background:#555568}
._ct_stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px 10px;background:#111116;border-bottom:1px solid rgba(255,255,255,.06);flex-shrink:0}
._ct_sc{background:#17171E;border-radius:7px;padding:7px 8px;text-align:center}
._ct_sn{font-size:16px;font-weight:700;color:#F4F4F6;line-height:1}
._ct_sn._a{color:#F0A500}
._ct_sl{font-size:9px;color:#555568;margin-top:2px}
._ct_sw{padding:8px 10px;background:#111116;border-bottom:1px solid rgba(255,255,255,.06);flex-shrink:0;position:relative;z-index:100}
._ct_sb{display:flex;background:#17171E;border:1px solid rgba(240,165,0,.18);border-radius:9px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
._ct_sb:focus-within{border-color:#F0A500;box-shadow:0 0 0 2px rgba(240,165,0,.1)}
._ct_si{flex:1;height:34px;background:transparent;border:none;outline:none;font-size:12px;font-family:'Outfit',sans-serif;color:#F4F4F6;padding:0 11px}
._ct_si::placeholder{color:#555568}
._ct_sg{height:34px;padding:0 14px;background:#F0A500;border:none;color:#1a0e00;font-size:11px;font-weight:700;font-family:'Outfit',sans-serif;cursor:pointer}
._ct_sg:hover{background:#FFD166}
._ct_dd{position:absolute;left:10px;right:10px;top:calc(100% - 0px);background:#17171E;border:1px solid rgba(240,165,0,.2);border-top:none;border-radius:0 0 9px 9px;overflow:hidden;z-index:200}
._ct_di{display:flex;align-items:center;gap:8px;padding:7px 11px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.06)}
._ct_di:last-child{border-bottom:none}
._ct_di:hover{background:#1E1E28}
._ct_dav{width:24px;height:24px;border-radius:50%;background:rgba(240,165,0,.08);border:1px solid rgba(240,165,0,.2);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:#F0A500;flex-shrink:0}
._ct_ct{flex:1;overflow-y:auto;padding:10px}
._ct_ct::-webkit-scrollbar{width:4px}
._ct_ct::-webkit-scrollbar-track{background:#0C0C0F}
._ct_ct::-webkit-scrollbar-thumb{background:rgba(240,165,0,.18);border-radius:2px}
._ct_tabs{display:flex;background:#111116;border-bottom:1px solid rgba(255,255,255,.06);flex-shrink:0}
._ct_tab{flex:1;padding:7px 3px;font-size:8px;font-weight:700;text-align:center;cursor:pointer;color:#555568;border-bottom:2px solid transparent;transition:all .15s;letter-spacing:.3px;background:none;border-top:none;border-left:none;border-right:none;font-family:'Outfit',sans-serif}
._ct_tab:hover{color:#9090A0}
._ct_tab._on{color:#F0A500;border-bottom-color:#F0A500}
._ct_card{background:#111116;border:1px solid rgba(240,165,0,.18);border-radius:11px;overflow:hidden;margin-bottom:7px;animation:_ct_fu .18s ease}
@keyframes _ct_fu{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
._ct_stripe{height:2px;background:linear-gradient(90deg,#F0A500 0%,transparent 100%)}
._ct_stripe._t{background:linear-gradient(90deg,#0FA870 0%,transparent 100%)}
._ct_stripe._b{background:linear-gradient(90deg,#3B82F6 0%,transparent 100%)}
._ct_stripe._r{background:linear-gradient(90deg,#EF4444 0%,transparent 100%)}
._ct_cb{padding:11px 13px}
._ct_sh{display:flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#555568;margin-bottom:8px}
._ct_sh::after{content:'';flex:1;height:1px;background:rgba(255,255,255,.06)}
._ct_kg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:6px}
._ct_kg2{grid-template-columns:repeat(2,1fr)}
._ct_k{background:#17171E;border:1px solid rgba(255,255,255,.06);border-radius:7px;padding:8px 9px}
._ct_kl{font-size:8px;color:#555568;margin-bottom:3px}
._ct_kv{font-size:15px;font-weight:700;color:#F4F4F6;line-height:1}
._ct_kv._g{color:#F0A500}._ct_kv._t{color:#0FA870}._ct_kv._b{color:#3B82F6}._ct_kv._r{color:#EF4444}
._ct_ks{font-size:9px;color:#555568;margin-top:2px}
._ct_badge{display:inline-flex;align-items:center;gap:2px;font-size:8px;font-weight:700;padding:2px 6px;border-radius:20px;border:1px solid}
._ct_bg{background:rgba(240,165,0,.12);color:#F0A500;border-color:rgba(240,165,0,.3)}
._ct_bt{background:rgba(15,168,112,.1);color:#0FA870;border-color:rgba(15,168,112,.3)}
._ct_bb{background:rgba(59,130,246,.1);color:#3B82F6;border-color:rgba(59,130,246,.3)}
._ct_bm{background:rgba(255,255,255,.04);color:#9090A0;border-color:rgba(255,255,255,.06)}
._ct_bp{background:rgba(139,92,246,.12);color:#8B5CF6;border-color:rgba(139,92,246,.3)}
._ct_lbrow{display:flex;align-items:center;gap:7px;padding:5px 8px;background:#17171E;border:1px solid rgba(255,255,255,.06);border-radius:7px;margin-bottom:3px}
._ct_lbrow:hover{border-color:rgba(240,165,0,.18)}
._ct_lbic{font-size:13px;width:16px;text-align:center;flex-shrink:0}
._ct_lbnm{flex:1;font-size:11px;font-weight:500;color:#9090A0}
._ct_lbbw{width:40px;height:3px;background:rgba(255,255,255,.06);border-radius:2px;overflow:hidden;flex-shrink:0}
._ct_lbbf{height:100%;border-radius:2px;background:#F0A500}
._ct_lbvl{font-size:10px;color:#555568;min-width:70px;text-align:right}
._ct_lbrk{font-family:'Press Start 2P',monospace;font-size:7px;color:#F0A500;flex-shrink:0;margin-left:5px}
._ct_drow{display:flex;align-items:center;gap:6px;padding:5px 8px;background:#17171E;border:1px solid rgba(255,255,255,.06);border-radius:7px;margin-bottom:3px}
._ct_drow:hover{border-color:rgba(240,165,0,.18)}
._ct_dresult{width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;flex-shrink:0}
._ct_won{background:rgba(15,168,112,.15);color:#0FA870}
._ct_lost{background:rgba(239,68,68,.15);color:#EF4444}
._ct_dopp{flex:1;font-size:10px;font-weight:500;color:#F4F4F6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
._ct_dtype{font-size:9px;color:#555568;flex-shrink:0}
._ct_dstake{font-size:9px;color:#F0A500;flex-shrink:0}
._ct_ddate{font-size:9px;color:#555568;flex-shrink:0;min-width:48px;text-align:right}
._ct_erow{display:flex;align-items:center;gap:7px;padding:6px 9px;background:#17171E;border:1px solid rgba(255,255,255,.06);border-radius:7px;margin-bottom:3px}
._ct_erow:hover{border-color:rgba(240,165,0,.18)}
._ct_em{text-align:center;padding:28px 12px;color:#555568}
._ct_nf{background:#111116;border:1px solid rgba(255,255,255,.06);border-radius:11px;padding:26px 13px;text-align:center}
._ct_loader{text-align:center;padding:20px;color:#555568;font-size:10px}
    `;
    document.head.appendChild(s);
  }

  // ── Build DOM ──
  const root = document.createElement('div');
  root.id = '_ct_root';
  root.innerHTML = `
    <div class="_ct_hdr" style="position:relative">
      <span style="font-size:16px">⚔</span>
      <div style="flex:1">
        <div class="_ct_ttl">CAMBRIA TRACKER</div>
        <div class="_ct_sub">First Landing · Player Intel</div>
      </div>
      <button class="_ct_btn" id="_ctsync">
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync
      </button>
      <button class="_ct_close" onclick="document.getElementById('_ct_root').remove()">×</button>
    </div>
    <div class="_ct_status">
      <div class="_ct_dot _ct_da" id="_ctdot"></div>
      <span id="_ctst">Loading...</span>
    </div>
    <div class="_ct_stats">
      <div class="_ct_sc"><div class="_ct_sn" id="_ctdbtot">0</div><div class="_ct_sl">Indexed</div></div>
      <div class="_ct_sc"><div class="_ct_sn _a" id="_ctdbnew">0</div><div class="_ct_sl">New</div></div>
      <div class="_ct_sc"><div class="_ct_sn" id="_ctdbtime" style="font-size:11px">—</div><div class="_ct_sl">Synced</div></div>
    </div>
    <div class="_ct_sw" style="position:relative">
      <div class="_ct_sb">
        <input class="_ct_si" id="_ctsi" placeholder="Search player..." autocomplete="off" spellcheck="false"/>
        <button class="_ct_sg" id="_ctgo">Go</button>
      </div>
      <div id="_ctdd"></div>
    </div>
    <div class="_ct_ct" id="_ctct">
      <div class="_ct_em">
        <div style="font-size:26px;margin-bottom:8px">🗡️</div>
        <div style="font-size:12px;font-weight:600;color:#9090A0;margin-bottom:4px">Search a player</div>
        <div style="font-size:10px;line-height:1.9;color:#555568">Last 10 staked duels · Excalibur ETH & AT<br>Leaderboard ranks · Trinkets · Inventory</div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  // ── Status helpers ──
  function setSt(c,t){
    const cls={green:'_ct_dg',amber:'_ct_da',red:'_ct_dr',gray:'_ct_dx'};
    document.getElementById('_ctdot').className='_ct_dot '+(cls[c]||'_ct_dx');
    document.getElementById('_ctst').textContent=t;
  }
  function upStats(){
    document.getElementById('_ctdbtot').textContent=Object.keys(db).length.toLocaleString();
    document.getElementById('_ctdbnew').textContent=newCount;
    const s=localStorage.getItem(SYNC_KEY);
    if(s){ const d=new Date(s); document.getElementById('_ctdbtime').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'}); }
  }

  // ── SYNC ──
  async function doSync(){
    const btn=document.getElementById('_ctsync');
    btn.classList.add('_spin'); btn.disabled=true; newCount=0;
    setSt('amber','Syncing leaderboards...');

    const eps=[
      ['/leaderboard/top-crypto-stakers','stakers'],
      ['/leaderboard/excalibur','excalibur'],
      ['/duels/ranked-stats','duel'],
      ['/islands/cash-in/leaderboard?itemCategory=crafting','craft'],
      ['/islands/cash-in/leaderboard?itemCategory=smelting','smelt'],
      ['/islands/cash-in/leaderboard?itemCategory=cooking','cook'],
      ['/islands/cash-in/leaderboard?itemCategory=farming','farm'],
      ['/islands/energy/leaderboard?subType=mining','mine'],
      ['/islands/energy/leaderboard?subType=fishing','fish'],
      ['/islands/energy/leaderboard?subType=gathering','gather'],
    ];

    const res = await Promise.allSettled(eps.map(([ep])=>api(ep).catch(()=>null)));

    res.forEach((r,i)=>{
      if(r.status!=='fulfilled'||!r.value) return;
      const d=r.value, tp=eps[i][1];
      if(tp==='stakers'){
        (d.leaderboard||[]).forEach(p=>upsert(p.name,p.wallet_address,{staker_rank:p.rank,staker_pts:p.points}));
      } else if(tp==='excalibur'){
        const items=Array.isArray(d)?d:[];
        const ethW={},ethA={},atW={},atA={};
        items.forEach(x=>{
          const w=x.wallet_address;
          if(x.amount<100){ ethW[w]=(ethW[w]||0)+1; ethA[w]=(ethA[w]||0)+x.amount; }
          else { atW[w]=(atW[w]||0)+1; atA[w]=(atA[w]||0)+x.amount; }
        });
        // Store full excalibur records per player for history
        const byWallet={};
        items.forEach(x=>{ if(!byWallet[x.wallet_address]) byWallet[x.wallet_address]=[]; byWallet[x.wallet_address].push(x); });
        items.forEach(x=>upsert(x.name,x.wallet_address,{
          exc_eth_wins:ethW[x.wallet_address]||0, exc_eth_amt:ethA[x.wallet_address]||0,
          exc_at_wins:atW[x.wallet_address]||0,  exc_at_amt:atA[x.wallet_address]||0,
        }));
      } else if(tp==='duel'){
        (d.arena_nh||[]).forEach(p=>upsert(null,p.wallet_address,{
          elo:Math.round(p.currentElo), elo_high:Math.round(p.highestElo),
          duel_wins:p.wins, duel_losses:p.losses,
          duel_streak:p.currentStreak, duel_games:p.gamesPlayed,
        }));
      } else {
        (d.leaderboard||[]).forEach(p=>upsert(p.name,p.wallet_address,{[tp+'_rank']:p.rank,[tp+'_pts']:p.points}));
      }
    });

    saveDB(); upStats();
    const tot=Object.keys(db).length;
    setSt(tot>0?'green':'red', tot>0?`${tot.toLocaleString()} players · ${newCount} new`:'No data');
    btn.classList.remove('_spin'); btn.disabled=false;
    btn.innerHTML='<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5A6.5 6.5 0 1 1 2 8"/><path d="M2 4V8H6"/></svg>Sync';
  }

  // ── SEARCH ──
  const sIn = root.querySelector('#_ctsi');
  const ddEl = root.querySelector('#_ctdd');
  const ctEl = root.querySelector('#_ctct');

  function showDD(q){
    if(!q||q.length<2){ ddEl.innerHTML=''; return; }
    const m=named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,7);
    if(!m.length){ ddEl.innerHTML=''; return; }
    ddEl.innerHTML='<div class="_ct_dd">'+m.map(p=>{
      const s=p.sources, mt=[];
      if(s.exc_eth_wins) mt.push(s.exc_eth_wins+'x⚔ETH');
      if(s.exc_at_wins) mt.push(s.exc_at_wins+'x🗡AT');
      if(s.elo) mt.push('ELO '+s.elo);
      if(s.staker_rank) mt.push('#'+s.staker_rank+' stake');
      return `<div class="_ct_di" onclick="window._ctPick('${p.name.replace(/'/g,"\\'")}')">
        <div class="_ct_dav">${p.name.slice(0,2).toUpperCase()}</div>
        <div>
          <div style="font-size:11px;font-weight:500;color:#F4F4F6">${p.name}</div>
          <div style="font-size:9px;color:#555568">${mt.join(' · ')||'indexed'}</div>
        </div>
      </div>`;
    }).join('')+'</div>';
  }

  window._ctPick = function(n){ sIn.value=n; ddEl.innerHTML=''; doSearch(); };

  function doSearch(){
    const q=sIn.value.trim(); if(!q) return;
    ddEl.innerHTML='';
    const f=named().find(p=>p.name.toLowerCase()===q.toLowerCase())||named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
    if(f) renderProfile(f);
    else ctEl.innerHTML=`<div class="_ct_nf"><div style="font-size:20px;margin-bottom:7px">🔍</div><div style="font-size:12px;font-weight:600;color:#F4F4F6;margin-bottom:4px">"${q}" not found</div><div style="font-size:10px;color:#555568;line-height:1.8">Not in any top-100 yet.<br>Database grows with each Sync.</div></div>`;
  }

  // ── PROFILE ──
  let curPlayer=null, curTab='overview';

  function renderProfile(p){
    curPlayer=p; curTab='overview';
    const s=p.sources;
    const av=(p.name||'??').slice(0,2).toUpperCase();
    const ws=p.wallet?p.wallet.slice(0,10)+'…'+p.wallet.slice(-6):'—';
    const since=p.firstSeen?fmtDate(p.firstSeen):'—';
    const bg=[];
    if(s.exc_eth_wins) bg.push(`<span class="_ct_badge _ct_bg">⚔ ${s.exc_eth_wins}x ETH</span>`);
    if(s.exc_at_wins)  bg.push(`<span class="_ct_badge _ct_bp">🗡 ${s.exc_at_wins}x AT</span>`);
    if(s.elo)          bg.push(`<span class="_ct_badge _ct_bb">ELO ${s.elo}</span>`);
    if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank'])) bg.push(`<span class="_ct_badge _ct_bt">🏝 Islander</span>`);
    if(s.staker_rank)  bg.push(`<span class="_ct_badge _ct_bm">#${s.staker_rank} Staker</span>`);

    ctEl.innerHTML=`
      <div class="_ct_card">
        <div class="_ct_stripe"></div>
        <div class="_ct_cb">
          <div style="display:flex;align-items:flex-start;gap:10px">
            <div style="width:42px;height:42px;border-radius:50%;background:rgba(240,165,0,.08);border:2px solid rgba(240,165,0,.2);display:flex;align-items:center;justify-content:center;font-family:'Press Start 2P',monospace;font-size:10px;color:#F0A500;flex-shrink:0">${av}</div>
            <div style="flex:1;min-width:0">
              <div style="font-family:'Press Start 2P',monospace;font-size:8px;color:#F4F4F6;letter-spacing:1px;line-height:1.5">${p.name}</div>
              <div style="font-family:'JetBrains Mono',monospace;font-size:9px;color:#555568;margin-top:3px">${ws}</div>
              <div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:6px">${bg.join('')}</div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <div style="font-size:8px;color:#555568">First seen</div>
              <div style="font-size:10px;color:#9090A0;margin-top:2px">${since}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="_ct_tabs" id="_cttabs">
        <button class="_ct_tab _on" data-tab="overview" onclick="window._ctTab('overview')">Overview</button>
        <button class="_ct_tab" data-tab="duels" onclick="window._ctTab('duels')">⚔ Duels</button>
        <button class="_ct_tab" data-tab="excalibur" onclick="window._ctTab('excalibur')">🗡 Excalibur</button>
        <button class="_ct_tab" data-tab="islands" onclick="window._ctTab('islands')">🏝 Islands</button>
      </div>
      <div id="_cttabcontent"></div>
    `;
    renderTab(p, 'overview');
  }

  window._ctTab = function(tab){
    curTab=tab;
    root.querySelectorAll('._ct_tab').forEach(t=>t.classList.toggle('_on',t.dataset.tab===tab));
    if(curPlayer) renderTab(curPlayer, tab);
  };

  function renderTab(p, tab){
    const el=document.getElementById('_cttabcontent');
    if(!el) return;
    const s=p.sources;

    if(tab==='overview'){
      const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
      let h='<div style="padding:8px 2px">';

      // ELO block
      if(s.elo||s.duel_wins!==undefined){
        h+=`<div class="_ct_card"><div class="_ct_stripe _ct_stripe _b"></div><div class="_ct_cb">
          <div class="_ct_sh">Duel Arena</div>
          <div class="_ct_kg">
            ${s.elo?`<div class="_ct_k"><div class="_ct_kl">ELO</div><div class="_ct_kv _b">${s.elo}</div>${s.elo_high?`<div class="_ct_ks">Peak ${s.elo_high}</div>`:''}</div>`:''}
            ${s.duel_wins!==undefined?`<div class="_ct_k"><div class="_ct_kl">W / L</div><div class="_ct_kv">${s.duel_wins} <span style="color:#555568;font-size:12px">/ ${s.duel_losses}</span></div></div>`:''}
            ${wr!==null?`<div class="_ct_k"><div class="_ct_kl">Win rate</div><div class="_ct_kv _t">${wr}%</div>${s.duel_games?`<div class="_ct_ks">${s.duel_games} games</div>`:''}</div>`:''}
            ${s.duel_streak!==undefined?`<div class="_ct_k"><div class="_ct_kl">Streak</div><div class="_ct_kv ${s.duel_streak>0?'_t':s.duel_streak<0?'_r':''}">${s.duel_streak>0?'+':''}${s.duel_streak}</div></div>`:''}
          </div>
        </div></div>`;
      }

      // Excalibur summary
      if(s.exc_eth_wins||s.exc_at_wins){
        h+=`<div class="_ct_card"><div class="_ct_stripe"></div><div class="_ct_cb">
          <div class="_ct_sh">Excalibur Jackpots</div>
          <div class="_ct_kg _ct_kg2">
            ${s.exc_eth_wins?`<div class="_ct_k"><div class="_ct_kl">ETH Jackpot</div><div class="_ct_kv _g">${s.exc_eth_wins}x</div><div class="_ct_ks">${fmtETH(s.exc_eth_amt)}</div></div>`:''}
            ${s.exc_at_wins?`<div class="_ct_k"><div class="_ct_kl">AT Jackpot</div><div class="_ct_kv _g">${s.exc_at_wins}x</div><div class="_ct_ks">${fmt(s.exc_at_amt)} AT</div></div>`:''}
          </div>
        </div></div>`;
      }

      // Top leaderboard positions
      const topLB=[
        s.staker_rank&&['💎','Top staker','#'+s.staker_rank,fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)],
        s.cook_rank&&['🍳','Cooking','#'+s.cook_rank,fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)],
        s.craft_rank&&['🪡','Crafting','#'+s.craft_rank,fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)],
        s.fish_rank&&['🎣','Fishing','#'+s.fish_rank,fmt(s.fish_pts)+' pts',Math.max(5,100-s.fish_rank)],
        s.mine_rank&&['⛏','Mining','#'+s.mine_rank,fmt(s.mine_pts)+' pts',Math.max(5,100-s.mine_rank)],
      ].filter(Boolean).slice(0,3);
      if(topLB.length){
        h+=`<div class="_ct_card"><div class="_ct_stripe _ct_stripe _t"></div><div class="_ct_cb">
          <div class="_ct_sh">Top Ranks</div>
          ${topLB.map(([ic,nm,rk,vl,pt])=>`<div class="_ct_lbrow"><div class="_ct_lbic">${ic}</div><div class="_ct_lbnm">${nm}</div><div class="_ct_lbbw"><div class="_ct_lbbf" style="width:${pt}%"></div></div><div class="_ct_lbvl">${vl}</div><div class="_ct_lbrk">${rk}</div></div>`).join('')}
        </div></div>`;
      }

      // Weekly data — загружаем асинхронно только для текущего пользователя
      h+=`<div id="_ct_weekly_block"></div>`;
      h+='</div>';
      el.innerHTML=h;

      // Async load weekly stats
      loadWeeklyStats(p.wallet);
    }

    else if(tab==='duels'){
      el.innerHTML=`<div style="padding:8px 2px"><div class="_ct_card"><div class="_ct_stripe _b"></div><div class="_ct_cb"><div class="_ct_sh">Last 10 Staked Duels</div><div id="_ct_duel_list"><div class="_ct_loader">Loading...</div></div></div></div></div>`;
      loadDuelHistory(p.wallet);
    }

    else if(tab==='excalibur'){
      el.innerHTML=`<div style="padding:8px 2px">
        ${renderExcSection(s)}
        <div class="_ct_card"><div class="_ct_stripe"></div><div class="_ct_cb">
          <div class="_ct_sh">Global Top 5 — ETH Jackpot</div>
          ${renderExcTop('eth')}
          <div class="_ct_sh" style="margin-top:8px">Global Top 5 — AT Jackpot</div>
          ${renderExcTop('at')}
        </div></div>
      </div>`;
    }

    else if(tab==='islands'){
      const all=[
        ['🍳','Cooking','cook'],['🪡','Crafting','craft'],['🔨','Smelting','smelt'],
        ['🌱','Farming','farm'],['🎣','Fishing','fish'],['⛏','Mining','mine'],['🌿','Gathering','gather'],
      ];
      const ranked=all.filter(([,,k])=>s[k+'_rank']);
      el.innerHTML=`<div style="padding:8px 2px"><div class="_ct_card"><div class="_ct_stripe _t"></div><div class="_ct_cb">
        <div class="_ct_sh">Islands Leaderboards</div>
        ${ranked.length?ranked.map(([ic,nm,k])=>{
          const rk=s[k+'_rank'], pts=s[k+'_pts'], pct=Math.max(5,100-rk);
          return `<div class="_ct_lbrow"><div class="_ct_lbic">${ic}</div><div class="_ct_lbnm">${nm}</div><div class="_ct_lbbw"><div class="_ct_lbbf" style="width:${pct}%"></div></div><div class="_ct_lbvl">${fmt(pts)} pts</div><div class="_ct_lbrk">#${rk}</div></div>`;
        }).join(''):`<div style="font-size:10px;color:#555568">Not ranked in any Islands leaderboard</div>`}
      </div></div></div>`;
    }
  }

  function renderExcSection(s){
    if(!s.exc_eth_wins&&!s.exc_at_wins) return `<div class="_ct_card"><div class="_ct_stripe"></div><div class="_ct_cb"><div class="_ct_em"><div style="font-size:18px;margin-bottom:6px">⚔</div><div style="font-size:10px;color:#9090A0">No Excalibur wins recorded</div></div></div></div>`;
    return `<div class="_ct_card"><div class="_ct_stripe"></div><div class="_ct_cb">
      <div class="_ct_sh">This Player's Excalibur</div>
      <div class="_ct_kg _ct_kg2">
        ${s.exc_eth_wins?`<div class="_ct_k"><div class="_ct_kl">⚔ ETH Jackpot wins</div><div class="_ct_kv _g">${s.exc_eth_wins}x</div><div class="_ct_ks">${fmtETH(s.exc_eth_amt)} total</div></div>`:''}
        ${s.exc_at_wins?`<div class="_ct_k"><div class="_ct_kl">🗡 AT Jackpot wins</div><div class="_ct_kv _g">${s.exc_at_wins}x</div><div class="_ct_ks">${fmt(s.exc_at_amt)} AT total</div></div>`:''}
      </div>
    </div></div>`;
  }

  function renderExcTop(type){
    const wk=type==='eth'?'exc_eth_wins':'exc_at_wins';
    const ak=type==='eth'?'exc_eth_amt':'exc_at_amt';
    const top=named().filter(p=>p.sources[wk]).sort((a,b)=>b.sources[ak]-a.sources[ak]).slice(0,5);
    if(!top.length) return `<div style="font-size:10px;color:#555568">No data yet</div>`;
    return top.map((p,i)=>`<div class="_ct_erow">
      <span style="font-family:'Press Start 2P',monospace;font-size:7px;color:#555568;min-width:14px">#${i+1}</span>
      <span style="flex:1;font-size:11px;font-weight:600;color:#F4F4F6">${p.name}</span>
      <span style="font-size:9px;color:#555568">${p.sources[wk]}x</span>
      <span style="font-size:11px;font-weight:700;color:#F0A500">${type==='eth'?fmtETH(p.sources[ak]):fmt(p.sources[ak])+' AT'}</span>
    </div>`).join('');
  }

  async function loadWeeklyStats(wallet){
    const el=document.getElementById('_ct_weekly_block');
    if(!el) return;
    try {
      // Пробуем получить данные за последние недели
      const weeks=await Promise.all(
        [1,2,3].map(n=>api(`/weekly-rewards/week${n}`).catch(()=>null))
      );
      const latest=weeks.find(w=>w&&w.trinkets>0)||weeks[0];
      if(!latest) return;
      el.innerHTML=`<div class="_ct_card"><div class="_ct_stripe _ct_stripe" style="background:linear-gradient(90deg,#8B5CF6,transparent)"></div><div class="_ct_cb">
        <div class="_ct_sh">Season Stats</div>
        <div class="_ct_kg">
          <div class="_ct_k"><div class="_ct_kl">Trinkets</div><div class="_ct_kv _g">${fmt(latest.trinkets)}</div></div>
          <div class="_ct_k"><div class="_ct_kl">Favor</div><div class="_ct_kv">${fmt(latest.mandos_favor)}</div></div>
          <div class="_ct_k"><div class="_ct_kl">ETH staked</div><div class="_ct_kv _t">${fmtETH(latest.eth_stake)}</div></div>
        </div>
      </div></div>`;
    } catch(e){}
  }

  async function loadDuelHistory(wallet){
    const el=document.getElementById('_ct_duel_list');
    if(!el) return;
    try {
      const data=await api('/user/matchhistory');
      const myWallet=data[0]?.source_id?.toLowerCase()||data[0]?.opponent_id?.toLowerCase()||wallet?.toLowerCase();
      const lw=wallet?.toLowerCase()||myWallet;

      // Фильтруем только staked duels (crypto_ethereum или game_item) этого игрока
      const staked=data.filter(d=>{
        const isPlayer=d.source_id?.toLowerCase()===lw||d.opponent_id?.toLowerCase()===lw;
        const isStaked=d.rules?.stakeType==='crypto_ethereum'||d.rules?.stakeType==='game_item';
        const isDone=d.winner_id;
        return isPlayer&&isStaked&&isDone;
      }).slice(0,10);

      if(!staked.length){
        el.innerHTML=`<div style="font-size:10px;color:#555568;padding:8px 0">No staked duels found in history.<br>Only your own history is accessible via API.</div>`;
        return;
      }

      const wins=staked.filter(d=>d.winner_id?.toLowerCase()===lw).length;
      const totalStakedETH=staked
        .filter(d=>d.rules?.stakeType==='crypto_ethereum')
        .reduce((acc,d)=>{
          const stake=[...((d.source_id?.toLowerCase()===lw?d.source_stake:d.opponent_stake)||[])];
          return acc+stake.reduce((s,x)=>s+(parseFloat(x.amount)||0),0);
        },0);

      el.innerHTML=`
        <div class="_ct_kg" style="margin-bottom:8px">
          <div class="_ct_k"><div class="_ct_kl">Matches</div><div class="_ct_kv">${staked.length}</div></div>
          <div class="_ct_k"><div class="_ct_kl">Wins</div><div class="_ct_kv _t">${wins}</div></div>
          <div class="_ct_k"><div class="_ct_kl">Win %</div><div class="_ct_kv _t">${staked.length?Math.round(wins/staked.length*100):0}%</div></div>
        </div>
        ${staked.map(d=>{
          const isSource=d.source_id?.toLowerCase()===lw;
          const won=d.winner_id?.toLowerCase()===lw;
          const opp=isSource?d.opponent_name:d.source_name;
          const myStake=(isSource?d.source_stake:d.opponent_stake)||[];
          const stakeLabel=d.rules?.stakeType==='crypto_ethereum'?
            (myStake[0]?.amount?fmtETH(myStake[0].amount):'ETH'):
            'Item';
          const typeLabel=(d.duel_type||'').replace(/_/g,' ');
          return `<div class="_ct_drow">
            <div class="_ct_dresult ${won?'_ct_won':'_ct_lost'}">${won?'W':'L'}</div>
            <div class="_ct_dopp">${opp||'Unknown'}</div>
            <div class="_ct_dtype">${typeLabel}</div>
            <div class="_ct_dstake">${stakeLabel}</div>
            <div class="_ct_ddate">${fmtDate(d.created_at)}</div>
          </div>`;
        }).join('')}
      `;
    } catch(e){
      el.innerHTML=`<div style="font-size:10px;color:#EF4444">Error: ${e.message}</div>`;
    }
  }

  // ── Events ──
  sIn.addEventListener('input',()=>showDD(sIn.value));
  sIn.addEventListener('keydown',e=>{if(e.key==='Enter') doSearch();});
  root.querySelector('#_ctgo').addEventListener('click',doSearch);
  root.querySelector('#_ctsync').addEventListener('click',doSync);
  document.addEventListener('click',e=>{if(!e.target.closest('._ct_sw')) ddEl.innerHTML='';});

  // ── Init ──
  loadDB();
  const cached=Object.keys(db).length;
  if(cached>0){ upStats(); setSt('amber',`${cached.toLocaleString()} cached · syncing...`); }
  doSync();
})();
