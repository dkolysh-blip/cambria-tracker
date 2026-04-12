const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const MOTZ = 'www.markofthezeal.com';
const CAMBRIA_API = 'lobby-api.cambria.gg';

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

function corsHeaders(ct) {
  return {
    'Content-Type': ct,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function httpsGet(hostname, reqPath) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname,
      port: 443,
      path: reqPath,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 CambriaTracker/2.0',
        'Accept': 'application/json',
        'Referer': 'https://www.markofthezeal.com/',
        'Origin': 'https://www.markofthezeal.com',
      }
    };
    const req = https.request(opts, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('timeout')); });
    req.end();
  });
}

function cached(key, ttl, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < ttl) return Promise.resolve(hit.data);
  return fn().then(data => { cache.set(key, { data, time: Date.now() }); return data; });
}

async function getLeaderboard() {
  return cached('lb', CACHE_TTL, async () => {
    const r = await httpsGet(MOTZ, '/data/cambria_leaderboard.json');
    return r.body;
  });
}

async function getPlayers() {
  return cached('players', CACHE_TTL, async () => {
    const r = await httpsGet(MOTZ, '/data/cambria-players.json');
    return r.body;
  });
}

async function getPlayerItems(wallet) {
  const p = encodeURIComponent(`players/${wallet}/items`);
  return cached(`items_${wallet}`, CACHE_TTL, async () => {
    const r = await httpsGet(MOTZ, `/api/cambria?path=${p}`);
    return r.body;
  });
}

async function getCambriaLeaderboard(endpoint) {
  return cached(`cambria_${endpoint}`, CACHE_TTL, async () => {
    const r = await httpsGet(CAMBRIA_API, endpoint);
    return r.body;
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders('text/plain'));
    return res.end();
  }

  if (pathname === '/health') {
    res.writeHead(200, corsHeaders('application/json'));
    return res.end(JSON.stringify({ ok: true, cache: cache.size, uptime: Math.round(process.uptime()) }));
  }

  if (pathname === '/' || pathname === '/index.html') {
    try {
      const html = fs.readFileSync(path.join(__dirname, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    } catch(e) { res.writeHead(500); return res.end('index.html not found'); }
  }

  // /api/leaderboard — данные markofthezeal (200 игроков с именами)
  if (pathname === '/api/leaderboard') {
    try {
      const data = await getLeaderboard();
      res.writeHead(200, corsHeaders('application/json'));
      return res.end(data);
    } catch(e) {
      res.writeHead(502, corsHeaders('application/json'));
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  // /api/players — 200 игроков с items count
  if (pathname === '/api/players') {
    try {
      const data = await getPlayers();
      res.writeHead(200, corsHeaders('application/json'));
      return res.end(data);
    } catch(e) {
      res.writeHead(502, corsHeaders('application/json'));
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  // /api/player-items/:wallet
  if (pathname.startsWith('/api/player-items/')) {
    const wallet = pathname.replace('/api/player-items/', '');
    try {
      const data = await getPlayerItems(wallet);
      res.writeHead(200, corsHeaders('application/json'));
      return res.end(data);
    } catch(e) {
      res.writeHead(502, corsHeaders('application/json'));
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  // /api/cambria/* — проксируем к lobby-api.cambria.gg (работает если есть сессия)
  if (pathname.startsWith('/api/cambria/')) {
    const apiPath = pathname.replace('/api/cambria', '') + (parsed.search || '');
    try {
      const data = await getCambriaLeaderboard(apiPath);
      res.writeHead(200, corsHeaders('application/json'));
      return res.end(data);
    } catch(e) {
      res.writeHead(502, corsHeaders('application/json'));
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  res.writeHead(404, corsHeaders('text/plain'));
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`⚔  Cambria Tracker → http://localhost:${PORT}`);
  console.log(`   Data: markofthezeal.com (200 players, no auth needed)`);
});

process.on('SIGTERM', () => { server.close(); process.exit(0); });
process.on('SIGINT', () => { server.close(); process.exit(0); });
