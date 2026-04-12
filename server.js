const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

// In-memory cache + cookie store
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;
let sessionCookie = process.env.CAMBRIA_SESSION || '';

function corsHeaders(ct) {
  return {
    'Content-Type': ct,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function proxyToCambria(apiPath, res) {
  const cacheKey = apiPath;
  const now = Date.now();
  const hit = cache.get(cacheKey);
  if (hit && now - hit.time < CACHE_TTL) {
    res.writeHead(200, corsHeaders('application/json'));
    return res.end(hit.data);
  }

  const reqHeaders = {
    'Accept': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0',
    'Origin': 'https://lobby.cambria.gg',
    'Referer': 'https://lobby.cambria.gg/',
  };
  if (sessionCookie) reqHeaders['Cookie'] = sessionCookie;

  const options = {
    hostname: 'lobby-api.cambria.gg',
    port: 443,
    path: apiPath,
    method: 'GET',
    headers: reqHeaders,
  };

  const req = https.request(options, (apiRes) => {
    let body = '';
    apiRes.on('data', c => body += c);
    apiRes.on('end', () => {
      // Сохраняем Set-Cookie если есть
      const sc = apiRes.headers['set-cookie'];
      if (sc) {
        sessionCookie = sc.map(c => c.split(';')[0]).join('; ');
        console.log('[cookie updated]', sessionCookie.slice(0, 60) + '...');
      }
      cache.set(cacheKey, { data: body, time: Date.now() });
      res.writeHead(200, corsHeaders('application/json'));
      res.end(body);
    });
  });

  req.on('error', err => {
    console.error('[proxy error]', apiPath, err.message);
    res.writeHead(502, corsHeaders('application/json'));
    res.end(JSON.stringify({ error: err.message, code: err.code }));
  });

  req.setTimeout(10000, () => {
    req.destroy();
    res.writeHead(504, corsHeaders('application/json'));
    res.end(JSON.stringify({ error: 'timeout' }));
  });

  req.end();
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders('text/plain'));
    return res.end();
  }

  // Health
  if (pathname === '/health') {
    res.writeHead(200, corsHeaders('application/json'));
    return res.end(JSON.stringify({
      ok: true,
      cached: cache.size,
      uptime: Math.round(process.uptime()),
      hasCookie: !!sessionCookie,
    }));
  }

  // Static
  if (pathname === '/' || pathname === '/index.html') {
    try {
      const html = fs.readFileSync(path.join(__dirname, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    } catch(e) {
      res.writeHead(500); return res.end('index.html not found');
    }
  }

  // POST /session — принимает cookie от браузера пользователя
  if (pathname === '/session' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const { cookie } = JSON.parse(body);
        if (cookie) {
          sessionCookie = cookie;
          cache.clear(); // сбрасываем кэш при новой сессии
          console.log('[session updated] cookie set');
          res.writeHead(200, corsHeaders('application/json'));
          res.end(JSON.stringify({ ok: true }));
        } else {
          res.writeHead(400, corsHeaders('application/json'));
          res.end(JSON.stringify({ error: 'no cookie provided' }));
        }
      } catch(e) {
        res.writeHead(400, corsHeaders('application/json'));
        res.end(JSON.stringify({ error: 'invalid json' }));
      }
    });
    return;
  }

  // Proxy /api/* → lobby-api.cambria.gg/*
  if (pathname.startsWith('/api/')) {
    const apiPath = pathname.slice(4) + (parsed.search || '');
    return proxyToCambria(apiPath, res);
  }

  res.writeHead(404, corsHeaders('text/plain'));
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n⚔  Cambria Tracker → http://localhost:${PORT}`);
  if (sessionCookie) {
    console.log(`   Session cookie: SET (${sessionCookie.length} chars)`);
  } else {
    console.log(`   Session cookie: NOT SET`);
    console.log(`   → Open http://localhost:${PORT} and click "Connect Wallet" to set session`);
  }
  console.log();
});

process.on('SIGTERM', () => { server.close(); process.exit(0); });
process.on('SIGINT',  () => { server.close(); process.exit(0); });
