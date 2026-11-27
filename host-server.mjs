import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildProtected, verifyBuildSignature } from './build-protected.mjs';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const distHtmlPath = path.join(rootDir, 'dist', 'index.html');
const distSigPath = path.join(rootDir, 'dist', 'signature.json');

const args = process.argv.slice(2);
const forceRebuild = args.includes('--rebuild') || process.env.REBUILD === '1';
const localOnly = args.includes('--local-only');
const port = Number(process.env.PORT) || 8080;
const bindHost = localOnly ? '127.0.0.1' : '0.0.0.0';

if (forceRebuild || !fs.existsSync(distHtmlPath) || !fs.existsSync(distSigPath)) {
  buildProtected();
}
const sigCheck = verifyBuildSignature();
if (!sigCheck.ok) {
  throw new Error('Refusing to host: protected bundle signature check failed.');
}

const htmlPayload = fs.readFileSync(distHtmlPath);
const sigPayload = Buffer.from(fs.readFileSync(distSigPath, 'utf8'), 'utf8');
const fp = sigCheck.meta.fingerprint;

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  // Strictly serve ONLY the compiled dist bundle & public signature metadata;
  // never expose source HTML, build script, server script, or .keys/
  if (reqPath === '/' || reqPath === '/index.html') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': htmlPayload.length,
      'X-Built-By': 'Dante',
      'X-Signature-Fingerprint': fp,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : htmlPayload);
    return;
  }

  if (reqPath === '/verify-signature' || reqPath === '/signature.json') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': sigPayload.length,
      'X-Built-By': 'Dante',
      'X-Signature-Fingerprint': fp,
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : sigPayload);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

function lanUrls(p) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) urls.push(`http://${net.address}:${p}`);
    }
  }
  return urls;
}

server.listen(port, bindHost, () => {
  console.log(`\n=== TOPIC AUCTION · PRIVATE HOST SERVER (Built by Dante | FP: ${fp}) ===`);
  console.log(`Source code stays local only; serving protected dist/index.html`);
  console.log(`Local URL:  http://localhost:${port}`);
  if (!localOnly) {
    const lans = lanUrls(port);
    if (lans.length) console.log(`Room/LAN:   ${lans.join(' | ')}`);
    console.log(`Remote HTTPS without Vercel/GitHub: cloudflared tunnel --url http://localhost:${port}`);
  }
  console.log(`Press Ctrl+C to stop.\n`);
});
