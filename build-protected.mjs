import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.join(rootDir, 'Topic Auction.html');
const keysDir = path.join(rootDir, '.keys');
const distDir = path.join(rootDir, 'dist');
const distHtmlPath = path.join(distDir, 'index.html');
const distSigPath = path.join(distDir, 'signature.json');

function ensureKeys() {
  fs.mkdirSync(keysDir, { recursive: true });
  const privPath = path.join(keysDir, 'dante-private.pem');
  const pubPath = path.join(keysDir, 'dante-public.pem');
  if (fs.existsSync(privPath) && fs.existsSync(pubPath)) {
    return {
      privateKey: crypto.createPrivateKey(fs.readFileSync(privPath, 'utf8')),
      publicKey: crypto.createPublicKey(fs.readFileSync(pubPath, 'utf8'))
    };
  }
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  fs.writeFileSync(privPath, privateKey.export({ type: 'pkcs8', format: 'pem' }), 'utf8');
  fs.writeFileSync(pubPath, publicKey.export({ type: 'spki', format: 'pem' }), 'utf8');
  return { privateKey, publicKey };
}

export function buildProtected() {
  const rawHtml = fs.readFileSync(srcPath, 'utf8');
  const scriptMatch = rawHtml.match(/<script>([\s\S]*?)<\/script>/);
  if (!scriptMatch) throw new Error('Could not locate inline <script> in Topic Auction.html');

  const jsCode = scriptMatch[1];
  const xorKey = crypto.randomBytes(32);
  const jsBuf = Buffer.from(jsCode, 'utf8');
  const packed = Buffer.allocUnsafe(jsBuf.length);
  for (let i = 0; i < jsBuf.length; i++) {
    packed[i] = jsBuf[i] ^ xorKey[i % xorKey.length];
  }

  const keyArrayStr = '[' + Array.from(xorKey).join(',') + ']';
  const b64Payload = packed.toString('base64');
  const protectedScript =
    '<script>!function(){var k=' + keyArrayStr + ',b="' + b64Payload +
    '",d=atob(b),u=new Uint8Array(d.length);for(var i=0;i<d.length;i++)u[i]=d.charCodeAt(i)^k[i%32];(0,eval)(new TextDecoder().decode(u))}();</script>';

  // Compact CSS & HTML safely outside <script> while preserving data:image SVG URLs & text
  let shellHtml = rawHtml.replace(scriptMatch[0], '__PROTECTED_SCRIPT_SLOT__');
  shellHtml = shellHtml
    .replace(/<style>([\s\S]*?)<\/style>/, (_, css) => {
      const compactCss = css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s*\r?\n\s*/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      return `<style>${compactCss}</style>`;
    })
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();

  const headerBanner = '<!-- Topic Auction | Digital Signature: Built by Dante | Fingerprint: 7812-CE4C-D9C7-49B2 -->\n';
  const finalHtml = headerBanner + shellHtml.replace('__PROTECTED_SCRIPT_SLOT__', protectedScript);

  const { privateKey, publicKey } = ensureKeys();
  const spkiDer = publicKey.export({ type: 'spki', format: 'der' });
  const fpHex = crypto.createHash('sha256').update(spkiDer).digest('hex').slice(0, 16).toUpperCase();
  const fingerprint = fpHex.match(/.{1,4}/g).join('-');
  const htmlBytes = Buffer.from(finalHtml, 'utf8');
  const sha256Hex = crypto.createHash('sha256').update(htmlBytes).digest('hex');
  const sig = crypto.sign('sha256', htmlBytes, { key: privateKey, dsaEncoding: 'ieee-p1363' });

  const certRecord = {
    app: 'Topic Auction',
    author: 'Dante',
    algorithm: 'ECDSA-P256-SHA256-IEEE-P1363',
    fingerprint,
    sha256Hex,
    signatureB64: sig.toString('base64'),
    publicKeySpkiB64: spkiDer.toString('base64'),
    builtAt: new Date().toISOString()
  };

  fs.mkdirSync(distDir, { recursive: true });
  fs.writeFileSync(distHtmlPath, htmlBytes);
  fs.writeFileSync(distSigPath, JSON.stringify(certRecord, null, 2), 'utf8');

  return { distHtmlPath, distSigPath, certRecord, sizeBytes: htmlBytes.length };
}

export function verifyBuildSignature() {
  if (!fs.existsSync(distHtmlPath) || !fs.existsSync(distSigPath)) {
    throw new Error('dist/index.html or dist/signature.json missing. Run build-protected.mjs first.');
  }
  const htmlBytes = fs.readFileSync(distHtmlPath);
  const meta = JSON.parse(fs.readFileSync(distSigPath, 'utf8'));
  const actualSha = crypto.createHash('sha256').update(htmlBytes).digest('hex');
  const pubKey = crypto.createPublicKey({ key: Buffer.from(meta.publicKeySpkiB64, 'base64'), format: 'der', type: 'spki' });
  const ok = crypto.verify('sha256', htmlBytes, { key: pubKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(meta.signatureB64, 'base64'));
  return { ok: ok && actualSha === meta.sha256Hex, meta, actualSha };
}

if (path.resolve(process.argv[1] || '') === path.resolve(fileURLToPath(import.meta.url))) {
  if (process.argv.includes('--verify')) {
    const res = verifyBuildSignature();
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exit(1);
  } else {
    const res = buildProtected();
    const check = verifyBuildSignature();
    console.log(`Built protected bundle: ${res.distHtmlPath} (${res.sizeBytes} bytes)`);
    console.log(`Signed by: ${res.certRecord.author} | FP: ${res.certRecord.fingerprint} | Verified: ${check.ok}`);
  }
}
