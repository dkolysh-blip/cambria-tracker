// Cambria Tracker — paste into lobby.cambria.gg console
// Run again to close
(function(){
  if(document.getElementById('_ct_overlay')){document.getElementById('_ct_overlay').remove();return;}
  const BASE='https://lobby-api.cambria.gg:443';
  const DB_KEY='cambria_db_v5',SYNC_KEY='cambria_sync_v5';
  let db={},newCount=0;
  function loadDB(){try{db=JSON.parse(localStorage.getItem(DB_KEY)||'{}')}catch(e){db={}}}
  function saveDB(){try{localStorage.setItem(DB_KEY,JSON.stringify(db));localStorage.setItem(SYNC_KEY,new Date().toISOString())}catch(e){}}
  function upsert(name,wallet,data){
    if(!name&&!wallet)return;
    const key=(wallet||name).toLowerCase();
    if(!db[key]){db[key]={name,wallet,sources:{},firstSeen:new Date().toISOString()};newCount++;}
    if(name)db[key].name=name;if(wallet)db[key].wallet=wallet;
    db[key].lastSeen=new Date().toISOString();Object.assign(db[key].sources,data);
  }
  const ov=document.createElement('div');
  ov.id='_ct_overlay';
  ov.style.cssText='position:fixed;top:0;right:0;width:420px;height:100vh;background:#0C0C0F;border-left:1px solid rgba(240,165,0,0.25);z-index:99999;display:flex;flex-direction:column;font-family:system-ui,sans-serif;font-size:14px;color:#F4F4F6;overflow:hidden;box-shadow:-8px 0 32px rgba(0,0,0,0.8)';
  ov.innerHTML=`
<div style="height:3px;background:linear-gradient(90deg,#F0A500,transparent)"></div>
<div style="padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:10px;background:#111116;flex-shrink:0">
  <span style="font-size:18px">⚔</span>
  <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#F0A500;letter-spacing:2px">CAMBRIA TRACKER</div><div style="font-size:10px;color:#555568;margin-top:2px">First Landing · Player Intel</div></div>
  <button id="_ct_sync" style="background:rgba(240,165,0,0.1);border:1px solid rgba(240,165,0,0.3);border-radius:6px;color:#F0A500;padding:5px 12px;font-size:11px;cursor:pointer;font-weight:600">Sync</button>
  <button id="_ct_close" style="background:none;border:none;color:#555568;cursor:pointer;font-size:22px;line-height:1;padding:0 2px">×</button>
</div>
<div id="_ct_status" style="padding:6px 16px;background:#111116;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11px;color:#9090A0;display:flex;align-items:center;gap:7px;flex-shrink:0">
  <div id="_ct_dot" style="width:7px;height:7px;border-radius:50%;background:#F0A500;flex-shrink:0"></div>
  <span id="_ct_stxt">Loading...</span>
</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0">
  <div style="background:#17171E;border-radius:8px;padding:9px 10px;text-align:center"><div id="_ct_total" style="font-size:20px;font-weight:700">0</div><div style="font-size:10px;color:#555568;margin-top:2px">Indexed</div></div>
  <div style="background:#17171E;border-radius:8px;padding:9px 10px;text-align:center"><div id="_ct_new" style="font-size:20px;font-weight:700;color:#F0A500">0</div><div style="font-size:10px;color:#555568;margin-top:2px">New</div></div>
  <div style="background:#17171E;border-radius:8px;padding:9px 10px;text-align:center"><div id="_ct_time" style="font-size:12px;font-weight:600">—</div><div style="font-size:10px;color:#555568;margin-top:2px">Synced</div></div>
</div>
<div style="padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0">
  <div style="display:flex;background:#17171E;border:1px solid rgba(240,165,0,0.2);border-radius:10px;overflow:hidden">
    <input id="_ct_sin" placeholder="Search player..." style="flex:1;height:38px;background:transparent;border:none;outline:none;padding:0 12px;color:#F4F4F6;font-size:13px">
    <button id="_ct_go" style="height:38px;padding:0 16px;background:#F0A500;border:none;color:#1a0e00;font-weight:700;font-size:12px;cursor:pointer">Go</button>
  </div>
  <div id="_ct_drop"></div>
</div>
<div id="_ct_result" style="flex:1;overflow-y:auto;padding:12px">
  <div style="text-align:center;padding:40px 12px;color:#555568">
    <div style="font-size:30px;margin-bottom:12px">🗡️</div>
    <div style="font-size:13px;color:#9090A0;margin-bottom:6px;font-weight:600">Search for a player</div>
    <div style="font-size:11px;line-height:1.9">ELO · Excalibur wins<br>Islands leaderboards</div>
  </div>
</div>`;
  document.body.appendChild(ov);
  document.getElementById('_ct_close').onclick=()=>ov.remove();
  function setSt(c,t){const m={green:'#0FA870',amber:'#F0A500',red:'#EF4444',gray:'#555568'};document.getElementById('_ct_dot').style.background=m[c];document.getElementById('_ct_stxt').textContent=t;}
  function upStats(){
    document.getElementById('_ct_total').textContent=Object.keys(db).length.toLocaleString();
    document.getElementById('_ct_new').textContent=newCount;
    const s=localStorage.getItem(SYNC_KEY);
    if(s){const d=new Date(s);document.getElementById('_ct_time').textContent=d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});}
  }
  window._ctSync=async function(){
    const btn=document.getElementById('_ct_sync');
    btn.textContent='...';btn.disabled=true;newCount=0;setSt('amber','Syncing...');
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
    setSt(tot>0?'green':'red',tot>0?`${tot.toLocaleString()} players · ${newCount} new`:'No data');
    btn.textContent='Sync';btn.disabled=false;
  };
  window._ctP=function(n){document.getElementById('_ct_sin').value=n;document.getElementById('_ct_drop').innerHTML='';window._ctSearch();};
  function fmt(n){return n?Number(n).toLocaleString():'0';}
  function named(){return Object.values(db).filter(p=>p.name);}
  function showDrop(q){
    const w=document.getElementById('_ct_drop');
    if(!q||q.length<2){w.innerHTML='';return;}
    const m=named().filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).slice(0,6);
    if(!m.length){w.innerHTML='';return;}
    w.innerHTML='<div style="background:#17171E;border:1px solid rgba(240,165,0,0.2);border-top:none;border-radius:0 0 10px 10px;overflow:hidden">'+
      m.map(p=>{
        const s=p.sources,mt=[];
        if(s.exc_wins)mt.push(s.exc_wins+'x⚔');if(s.elo)mt.push('ELO '+s.elo);if(s.staker_rank)mt.push('#'+s.staker_rank);
        return `<div onclick="window._ctP('${p.name.replace(/'/g,"\\'")}')" style="display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.04)" onmouseenter="this.style.background='#1E1E28'" onmouseleave="this.style.background='transparent'">
          <div style="width:26px;height:26px;border-radius:50%;background:rgba(240,165,0,0.1);border:1px solid rgba(240,165,0,0.2);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#F0A500;flex-shrink:0">${p.name.slice(0,2).toUpperCase()}</div>
          <div><div style="font-size:12px;font-weight:500;color:#F4F4F6">${p.name}</div><div style="font-size:10px;color:#555568">${mt.join(' · ')||'indexed'}</div></div>
        </div>`;
      }).join('')+'</div>';
  }
  window._ctSearch=function(){
    const q=document.getElementById('_ct_sin').value.trim();if(!q)return;
    document.getElementById('_ct_drop').innerHTML='';
    const f=named().find(p=>p.name.toLowerCase()===q.toLowerCase())||named().find(p=>p.name.toLowerCase().includes(q.toLowerCase()));
    const res=document.getElementById('_ct_result');
    if(!f){res.innerHTML=`<div style="text-align:center;padding:32px 12px;color:#555568"><div style="font-size:24px;margin-bottom:8px">🔍</div><div style="font-size:13px;color:#9090A0">"${q}" not found</div><div style="font-size:11px;margin-top:4px;line-height:1.8">Not in any top-100 yet.<br>Database grows with each Sync.</div></div>`;return;}
    const s=f.sources,av=(f.name||'??').slice(0,2).toUpperCase(),ws=f.wallet?f.wallet.slice(0,10)+'…'+f.wallet.slice(-6):'—';
    const wr=(s.duel_wins&&s.duel_games)?Math.round(s.duel_wins/s.duel_games*100):null;
    const kpi=(l,v,c)=>`<div style="background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:9px 10px"><div style="font-size:10px;color:#555568;margin-bottom:3px">${l}</div><div style="font-size:18px;font-weight:700;color:${c||'#F4F4F6'}">${v}</div></div>`;
    const lr=(ic,nm,rk,vl,pt)=>`<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:#17171E;border:1px solid rgba(255,255,255,0.06);border-radius:8px;margin-bottom:4px">
      <span style="font-size:15px;width:20px;text-align:center;flex-shrink:0">${ic}</span>
      <span style="flex:1;font-size:12px;font-weight:500;color:#9090A0">${nm}</span>
      <div style="width:50px;height:3px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;flex-shrink:0"><div style="height:100%;border-radius:2px;background:#F0A500;width:${pt}%"></div></div>
      <span style="font-size:11px;color:#555568;min-width:80px;text-align:right">${vl}</span>
      ${rk?`<span style="font-size:10px;color:#F0A500;flex-shrink:0;margin-left:4px;font-weight:700">${rk}</span>`:''}
    </div>`;
    const bg=[];
    if(s.exc_wins)bg.push(`<span style="background:rgba(240,165,0,0.12);color:#F0A500;border:1px solid rgba(240,165,0,0.3);font-size:10px;padding:2px 7px;border-radius:20px;font-weight:600">⚔ ${s.exc_wins}x Excalibur</span>`);
    if(s.elo)bg.push(`<span style="background:rgba(59,130,246,0.1);color:#3B82F6;border:1px solid rgba(59,130,246,0.3);font-size:10px;padding:2px 7px;border-radius:20px;font-weight:600">ELO ${s.elo}</span>`);
    if(['craft','smelt','cook','farm','mine','fish','gather'].some(k=>s[k+'_rank']))bg.push(`<span style="background:rgba(15,168,112,0.1);color:#0FA870;border:1px solid rgba(15,168,112,0.3);font-size:10px;padding:2px 7px;border-radius:20px;font-weight:600">🏝 Islander</span>`);
    if(s.staker_rank)bg.push(`<span style="background:rgba(255,255,255,0.04);color:#9090A0;border:1px solid rgba(255,255,255,0.08);font-size:10px;padding:2px 7px;border-radius:20px;font-weight:600">#${s.staker_rank} Staker</span>`);
    const duel=(s.elo||s.duel_wins!==undefined)?`<div style="font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#555568;margin:12px 0 8px;display:flex;align-items:center;gap:6px">DUEL<div style="flex:1;height:1px;background:rgba(255,255,255,0.06)"></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">${s.elo?kpi('ELO',s.elo,'#3B82F6'):''}${s.duel_wins!==undefined?kpi('W / L',s.duel_wins+' / '+s.duel_losses):''}${wr!==null?kpi('Win rate',wr+'%','#0FA870'):''}${s.duel_streak!==undefined?kpi('Streak',(s.duel_streak>0?'+':'')+s.duel_streak,s.duel_streak>0?'#0FA870':s.duel_streak<0?'#EF4444':'#F4F4F6'):''}</div>`:'';
    const lbs=[
      s.exc_wins&&lr('⚔','Excalibur',null,s.exc_wins+' wins · '+(s.exc_eth||0).toFixed(3)+' ETH',Math.min(100,s.exc_wins*12.5)),
      s.staker_rank&&lr('💎','Top staker','#'+s.staker_rank,fmt(s.staker_pts)+' pts',Math.max(8,100-s.staker_rank*4)),
      s.cook_rank&&lr('🍳','Cooking','#'+s.cook_rank,fmt(s.cook_pts)+' pts',Math.max(5,100-s.cook_rank)),
      s.craft_rank&&lr('🪡','Crafting','#'+s.craft_rank,fmt(s.craft_pts)+' pts',Math.max(5,100-s.craft_rank)),
      s.smelt_rank&&lr('🔨','Smelting','#'+s.smelt_rank,fmt(s.smelt_pts)+' pts',Math.max(5,100-s.smelt_rank)),
      s.farm_rank&&lr('🌱','Farming','#'+s.farm_rank,fmt(s.farm_pts)+' pts',Math.max(5,100-s.farm_rank)),
      s.fish_rank&&lr('🎣','Fishing','#'+s.fish_rank,fmt(s.fish_pts)+' pts',Math.max(5,100-s.fish_rank)),
      s.mine_rank&&lr('⛏','Mining','#'+s.mine_rank,fmt(s.mine_pts)+' pts',Math.max(5,100-s.mine_rank)),
      s.gather_rank&&lr('🌿','Gathering','#'+s.gather_rank,fmt(s.gather_pts)+' pts',Math.max(5,100-s.gather_rank)),
    ].filter(Boolean).join('');
    res.innerHTML=`<div style="background:#111116;border:1px solid rgba(240,165,0,0.2);border-radius:14px;overflow:hidden;margin-bottom:10px"><div style="height:2px;background:linear-gradient(90deg,#F0A500,transparent)"></div><div style="display:flex;align-items:flex-start;gap:12px;padding:14px"><div style="width:46px;height:46px;border-radius:50%;background:rgba(240,165,0,0.08);border:2px solid rgba(240,165,0,0.25);display:flex;align-items:center;justify-content:center;font-size:13px;color:#F0A500;flex-shrink:0;font-weight:700">${av}</div><div style="flex:1;min-width:0"><div style="font-weight:700;font-size:15px;color:#F4F4F6">${f.name}</div><div style="font-size:10px;color:#555568;margin-top:4px;font-family:monospace">${ws}</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">${bg.join('')}</div></div></div></div>${duel}<div style="font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#555568;margin:10px 0 8px;display:flex;align-items:center;gap:6px">LEADERBOARDS<div style="flex:1;height:1px;background:rgba(255,255,255,0.06)"></div></div>${lbs||'<div style="font-size:12px;color:#555568">Not in any top-100</div>'}`;
  };
  document.getElementById('_ct_sync').onclick=window._ctSync;
  document.getElementById('_ct_sin').addEventListener('input',e=>showDrop(e.target.value));
  document.getElementById('_ct_sin').addEventListener('keydown',e=>{if(e.key==='Enter')window._ctSearch();});
  document.getElementById('_ct_go').onclick=window._ctSearch;
  loadDB();
  const c=Object.keys(db).length;
  if(c>0){upStats();setSt('amber',c.toLocaleString()+' cached · syncing...');}
  window._ctSync();
})();
