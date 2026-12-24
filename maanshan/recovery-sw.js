'use strict';

// Only public media explicitly downloaded to this device is served from the pack.
// Login, teacher data, learning requests and every page always use the network.
const APP_ROOT = new URL('./', self.location.href).pathname;
const COS_ORIGIN = 'https://aiducation-mandarin-media-1427410149.cos.ap-guangzhou.myqcloud.com';
const PACK_CACHE = 'maanshan-pack-v1';
const PACKED = /^(?:media\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:mp4|glb|webp|mp3|m4a)|vendor\/fonts\/[a-z0-9_-]+\.woff2)$/;
const PUBLISHED = /^(?:\/published\/(g-)?([a-f0-9]{20}))?\/maanshan\/(.+)$/;
const VERSION_KEY = self.location.origin + APP_ROOT + '__pack-version';
const MANIFEST_KEY = self.location.origin + APP_ROOT + 'pack-manifest.json';
let pageVersion = null, manifest = null;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

// --- resource pack -------------------------------------------------------

// The pack cache exists only once a pupil asked for the pack; the worker
// never creates it, so a browser that never downloaded holds nothing.
async function packCache() {
  try { return (await caches.has(PACK_CACHE)) ? await caches.open(PACK_CACHE) : null; } catch { return null; }
}

// The pack version the page expects: announced by the page and stored across restarts.
async function rememberVersion(version) {
  if (!/^[a-f0-9]{20}$/.test(version) || version === pageVersion) return;
  pageVersion = version;
  manifest = null;
  try {
    const cache = await packCache();
    if (cache) await cache.put(VERSION_KEY, new Response(version, {headers: {'Content-Type': 'text/plain'}}));
  } catch { /* cache unavailable */ }
}

async function currentVersion() {
  if (pageVersion) return pageVersion;
  try {
    const cache = await packCache();
    const stored = cache ? await cache.match(VERSION_KEY) : null;
    const version = stored ? (await stored.text()).trim() : '';
    if (/^[a-f0-9]{20}$/.test(version)) pageVersion = version;
  } catch { /* cache unavailable */ }
  return pageVersion;
}

self.addEventListener('message', event => {
  const data = event.data;
  if (data && data.type === 'pack-version' && typeof data.version === 'string') event.waitUntil(rememberVersion(data.version));
  // The page stored a new manifest: drop the parsed one so the next lookup reads it afresh.
  if (data && data.type === 'pack-manifest') manifest = null;
});

// The stored pack manifest, parsed once per worker life: path -> digest.
async function currentManifest() {
  // A parsed manifest from an older deployment is stale once the page moved on;
  // read the stored one again until the new pack has written its manifest.
  if (manifest && manifest.version === await currentVersion()) return manifest;
  manifest = null;
  try {
    const cache = await packCache();
    const stored = cache ? await cache.match(MANIFEST_KEY) : null;
    if (!stored) return null;
    const data = await stored.json();
    if (data?.schemaVersion !== 1 || !/^[a-f0-9]{20}$/.test(data.version) || !Array.isArray(data.assets)) return null;
    const byPath = new Map();
    for (const asset of data.assets) if (typeof asset?.path === 'string' && /^[a-f0-9]{64}$/.test(asset.sha256)) byPath.set(asset.path, asset.sha256);
    manifest = {version: data.version, byPath};
  } catch { manifest = null; }
  return manifest;
}

// Which packed file a request is for: same-origin deployed copies and the
// COS copies map to one cache entry each. A content-addressed COS URL names
// the exact bytes it wants; the rest rely on the manifest.
function packTarget(url) {
  if (url.origin === self.location.origin) {
    if (!url.pathname.startsWith(APP_ROOT)) return null;
    const path = url.pathname.slice(APP_ROOT.length);
    return PACKED.test(path) ? {path, digest: null} : null;
  }
  if (url.origin === COS_ORIGIN) {
    const match = PUBLISHED.exec(url.pathname);
    if (!match || !PACKED.test(match[3])) return null;
    return {path: match[3], digest: !match[1] && match[2] ? match[2] : null};
  }
  return null;
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header || '');
  if (!match || (!match[1] && !match[2])) return null;
  let start = match[1] ? Number(match[1]) : size - Number(match[2]);
  let end = match[2] && match[1] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isFinite(start) || start < 0) start = 0;
  if (start >= size || end < start) return {invalid: true};
  return {start, end};
}

async function fromPack(request, target) {
  const cache = await packCache();
  const entry = cache ? await cache.match(new URL(target.path, self.location.origin + APP_ROOT).href) : null;
  if (!entry) return null;
  const digest = entry.headers.get('X-Pack-Sha256') || '';
  // A content-addressed URL names exact bytes; every other URL means the bytes
  // the current deployment's manifest lists for that path.
  let usable;
  if (target.digest) usable = digest.startsWith(target.digest);
  else {
    const [version, current] = [await currentVersion(), await currentManifest()];
    usable = !!version && !!current && current.version === version && current.byPath.get(target.path) === digest;
  }
  if (!usable) return null;
  const type = entry.headers.get('Content-Type') || 'application/octet-stream';
  const blob = await entry.blob();
  const headers = {'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'X-Pack': 'hit'};
  const range = request.headers.get('range');
  if (!range) return new Response(blob, {status: 200, headers: {...headers, 'Content-Length': String(blob.size)}});
  const span = parseRange(range, blob.size);
  if (!span || span.invalid) return new Response(null, {status: 416, headers: {...headers, 'Content-Range': 'bytes */' + blob.size}});
  const part = blob.slice(span.start, span.end + 1, type);
  return new Response(part, {status: 206, headers: {...headers, 'Content-Length': String(part.size), 'Content-Range': 'bytes ' + span.start + '-' + span.end + '/' + blob.size}});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') return;
  const target = packTarget(url);
  if (!target) return;
  event.respondWith(fromPack(request, target).catch(() => null).then(response => response || fetch(request)));
});
