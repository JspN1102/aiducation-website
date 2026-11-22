'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const http = require('node:http');
const {gzipSync} = require('node:zlib');
const handwriting = require('../api/handwriting.js');
const ink = [[[10, 20], [30, 40], [0, 50]]];
const relay = 'https://aiducation.asia/api/handwriting/';

async function invoke(body = { ink }, headers = {}, method = 'POST') {
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(value) { this.value = value; return this; } };
  await handwriting({ method, body, headers: { host: 'mandarin.aiducation.asia', ...headers } }, res);
  return res;
}

test('handwriting chooses the relay directly and only forwards ink/context', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls++;
    assert.equal(url, relay);
    assert.equal(options.redirect, 'error');
    assert.deepEqual(options.headers, { 'Content-Type': 'application/json', 'x-maanshan-handwriting-relay': '1' });
    assert.deepEqual(JSON.parse(options.body), { ink, pre_context: '春' });
    return Response.json({ candidates: ['雨', '兩'] });
  });
  const result = await invoke({ ink, pre_context: '春', url: 'http://localhost/', secret: 'must-not-forward' }, { authorization: 'must-not-forward', cookie: 'must-not-forward' });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.value, { candidates: ['雨', '兩'] });
  assert.equal(calls, 1);
});

test('parts written far apart get a second reading with the gap closed; normal or relayed ink does not', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  const spread = [[[200, 360], [40, 40], [0, 50]], [[200, 360], [80, 80], [60, 110]], [[200, 360], [480, 480], [120, 170]]];
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = JSON.parse(options.body);
    sent.push(body.ink);
    return Response.json({ candidates: sent.length === 1 ? ['二'] : ['三'] });
  });
  const result = await invoke({ ink: spread });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.value, { candidates: ['二'], closedCandidates: ['三'] });
  assert.deepEqual(sent[0], spread);
  const ys = sent[1].map(stroke => stroke[1][0]);
  assert.ok(ys[2] - ys[1] < ys[1] - ys[0], 'the wide empty band is closed');
  assert.deepEqual(sent[1].map(stroke => stroke[2]), spread.map(stroke => stroke[2]));
  sent.length = 0;
  assert.deepEqual((await invoke({ ink })).value, { candidates: ['二'] });
  assert.equal(sent.length, 1);
});

test('a slow or failed second reading never holds back or replaces the first', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  delete process.env.HANDWRITING_RELAY_URL;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  const spread = [[[200, 360], [40, 40], [0, 50]], [[200, 360], [480, 480], [60, 110]]];
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => (++calls === 1 ? Response.json(['SUCCESS', [['', ['二']]]]) : Response.json({}, { status: 500 })));
  assert.deepEqual((await invoke({ ink: spread })).value, { candidates: ['二'] });
  calls = 0;
  const relayed = await invoke({ ink: spread }, { 'x-maanshan-handwriting-relay': '1' });
  assert.deepEqual(relayed.value, { candidates: ['二'] });
  assert.equal(calls, 1);
});

test('unset relay retains direct Google recognition including incoming relay marker', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  delete process.env.HANDWRITING_RELAY_URL;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(new URL(url).hostname, 'inputtools.google.com');
    assert.deepEqual(options.headers, { 'Content-Type': 'application/json' });
    assert.deepEqual(JSON.parse(options.body).requests[0].ink, ink);
    return Response.json(['SUCCESS', [['', ['雨']]]]);
  });
  const result = await invoke({ ink }, { 'x-maanshan-handwriting-relay': '1' });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.value, { candidates: ['雨'] });
});

test('compressed tablet drawing reaches recognition unchanged and ambiguous or oversized encodings are rejected', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls++;
    assert.deepEqual(JSON.parse(options.body), {ink, pre_context:''});
    return Response.json({candidates:['\u4e00']});
  });
  const inkGzip = gzipSync(JSON.stringify(ink)).toString('base64');
  assert.equal((await invoke({inkGzip})).statusCode, 200);
  assert.equal(calls, 1);
  for (const body of [
    {ink, inkGzip}, {inkGzip:''}, {inkGzip:42}, {inkGzip:'not-gzip'},
    {inkGzip:Buffer.from('not gzip').toString('base64')},
    {inkGzip:gzipSync('x'.repeat(512 * 1024 + 1)).toString('base64')},
    {inkGzip:gzipSync(JSON.stringify({ink})).toString('base64')}
  ]) assert.equal((await invoke(body)).statusCode, 400);
  assert.equal(calls, 1, 'malformed compressed payloads never reach the provider');
});

test('relay refuses invalid destinations, self-host routing, loops and bad ink before network use', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  t.mock.method(globalThis, 'fetch', () => assert.fail('Invalid request reached the network'));
  for (const url of ['http://aiducation.asia/api/handwriting/', 'https://example.com/api/handwriting/', 'https://aiducation.asia/other', relay + '?target=http://localhost/', 'https://user:password@aiducation.asia/api/handwriting/']) {
    process.env.HANDWRITING_RELAY_URL = url;
    assert.equal((await invoke()).statusCode, 503);
  }
  process.env.HANDWRITING_RELAY_URL = relay;
  assert.equal((await invoke({ ink }, { host: 'aiducation.asia' })).statusCode, 503);
  assert.equal((await invoke({ ink }, { 'x-forwarded-host': 'aiducation.asia' })).statusCode, 503);
  assert.equal((await invoke({ ink }, { 'x-maanshan-handwriting-relay': '1' })).statusCode, 503);
  for (const body of [null, {}, { ink: [] }, { ink: [[[1], [2, 3], [0]]] }, { ink: [[['1'], [2], [0]]] }, { ink, pre_context: {} }]) assert.equal((await invoke(body)).statusCode, 400);
  assert.equal((await invoke({ ink, ignored: 'x'.repeat(512 * 1024) })).statusCode, 413);
});

test('relay validates candidate shape and caps upstream response size', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  let response;
  t.mock.method(globalThis, 'fetch', async () => response);
  for (const candidates of [null, {}, '雨']) {
    response = Response.json({ candidates });
    assert.equal((await invoke()).statusCode, 502);
  }
  // Odd candidates are dropped and the rest still marked (school73).
  for (const [candidates, kept] of [[['雨', {}], ['雨']], [[''], []], [['a'.repeat(33), '兩'], ['兩']], [['雨\u0000', '雨'], ['雨']], [Array(11).fill('雨'), Array(10).fill('雨')]]) {
    response = Response.json({ candidates });
    const result = await invoke();
    assert.equal(result.statusCode, 200);
    assert.deepEqual(result.value.candidates, kept);
  }
  response = Response.json({ candidates: [] });
  assert.equal((await invoke()).statusCode, 200);
  response = new Response('x'.repeat(65537));
  assert.equal((await invoke()).statusCode, 502);
});

test('relay network failures and deadlines return bounded errors without leaked details', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  let failure = 'network';
  t.mock.method(globalThis, 'fetch', async () => {
    if (failure === 'network') throw new Error('private upstream details');
    if (failure === 'timeout') throw new DOMException('private request details', 'TimeoutError');
    return new Response('', { status: failure });
  });
  assert.deepEqual((await invoke()).value, { error: 'Recognition service unavailable' });
  failure = 'timeout';
  const timeout = await invoke();
  assert.equal(timeout.statusCode, 504);
  assert.deepEqual(timeout.value, { error: 'Recognition timed out' });
  failure = 500;
  assert.equal((await invoke()).statusCode, 502);
  failure = 504;
  assert.equal((await invoke()).statusCode, 504);
});

test('relay abort signal enforces its deadline while the provider is still pending', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  const timeout = AbortSignal.timeout;
  t.mock.method(AbortSignal, 'timeout', milliseconds => {
    assert.equal(milliseconds, 8500);
    return timeout(15);
  });
  t.mock.method(globalThis, 'fetch', async (url, { signal }) => new Promise((resolve, reject) => {
    const unexpectedWait = setTimeout(() => reject(new Error('Abort signal was ignored')), 500);
    signal.addEventListener('abort', () => { clearTimeout(unexpectedWait); reject(signal.reason); }, { once: true });
  }));
  const result = await invoke();
  assert.equal(result.statusCode, 504);
  assert.deepEqual(result.value, { error: 'Recognition timed out' });
});

test('successive checks reuse a connection after writing time but each drawing is recognised afresh', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  process.env.HANDWRITING_RELAY_URL = relay;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  const sockets = new Set(), drawings = [];
  let interruptResponse = false;
  const server = http.createServer(async (req, res) => {
    sockets.add(req.socket);
    let body = '';
    for await (const chunk of req) body += chunk;
    drawings.push(JSON.parse(body));
    if (interruptResponse) {res.destroy(); return;}
    res.setHeader('Content-Type', 'application/json');
    // No advertised timeout: exercise our provider-specific idle lifetime.
    res.sendDate = false;
    res.writeHead(200, {Connection: 'keep-alive'});
    res.end(JSON.stringify({candidates: [drawings.length === 1 ? '\u4e00' : '\u4e8c']}));
  });
  server.keepAliveTimeout = 65000;
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {server.closeAllConnections(); server.close();});
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', (url, options) => {
    assert.equal(url, relay);
    return realFetch(`http://127.0.0.1:${server.address().port}/`, options);
  });
  assert.deepEqual((await invoke({ink})).value.candidates, ['\u4e00']);
  // More than the default fetch idle timeout, less than a new character takes.
  await new Promise(resolve => setTimeout(resolve, 5500));
  assert.deepEqual((await invoke({ink})).value.candidates, ['\u4e8c']);
  assert.equal(sockets.size, 1, 'the second check must not repeat the handshake');
  assert.deepEqual(drawings, [{ink, pre_context: ''}, {ink, pre_context: ''}], 'identical ink still reaches the recognizer for each assessment');
  // A provider may close an idle socket before our own idle lifetime expires.
  server.closeIdleConnections();
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.equal((await invoke({ink})).statusCode, 200);
  assert.equal(sockets.size, 2, 'a remotely closed idle socket is replaced');
  interruptResponse = true;
  assert.equal((await invoke({ink})).statusCode, 502);
  assert.equal(drawings.length, 5, 'a broken relay answer is asked once more, never twice');
});

test('one lost, refused or timed-out relay call is tried once more inside the budget; Google directly is not', async t => {
  const previous = process.env.HANDWRITING_RELAY_URL;
  t.after(() => previous === undefined ? delete process.env.HANDWRITING_RELAY_URL : process.env.HANDWRITING_RELAY_URL = previous);
  process.env.HANDWRITING_RELAY_URL = relay;
  const plan = [];let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;const step = plan.shift();
    if (step === 'network') throw new TypeError('fetch failed');
    if (step === 'timeout') throw new DOMException('deadline', 'TimeoutError');
    if (typeof step === 'number') return new Response('', { status: step });
    return Response.json({ candidates: ['雨'] });
  });
  for (const first of ['network', 'timeout', 502, 503, 504]) {
    plan.push(first, 'ok');calls = 0;
    const result = await invoke();
    assert.equal(result.statusCode, 200, String(first));assert.deepEqual(result.value, { candidates: ['雨'] });assert.equal(calls, 2);
  }
  plan.push('network', 'network');calls = 0;
  assert.equal((await invoke()).statusCode, 502);assert.equal(calls, 2, 'at most two relay calls');
  for (const refused of [400, 429]) {plan.push(refused, 'ok');calls = 0;assert.equal((await invoke()).statusCode, 502);assert.equal(calls, 1);plan.length = 0;}
  // Not enough time left for a useful second call.
  const now = performance.now.bind(performance);let shift = 0;
  t.mock.method(performance, 'now', () => now() + shift);
  // A call that runs to its own deadline (and a little past it) is still asked once more.
  const timeout = AbortSignal.timeout;let deadline;
  t.mock.method(AbortSignal, 'timeout', milliseconds => {deadline ??= milliseconds;return timeout(milliseconds);});
  t.mock.method(globalThis, 'fetch', async () => {calls++;if (calls === 1) {shift += deadline + 10;throw new DOMException('deadline', 'TimeoutError');}return Response.json({ candidates: ['雨'] });});
  calls = 0;assert.equal((await invoke()).statusCode, 200);assert.equal(calls, 2, 'a full deadline is tried again');shift = 0;
  t.mock.method(globalThis, 'fetch', async () => {calls++;shift += 9500;throw new DOMException('deadline', 'TimeoutError');});
  calls = 0;assert.equal((await invoke()).statusCode, 504);assert.equal(calls, 1);
  delete process.env.HANDWRITING_RELAY_URL;shift = 0;
  t.mock.method(globalThis, 'fetch', async () => {calls++;throw new TypeError('fetch failed');});
  calls = 0;assert.equal((await invoke({ ink }, { 'x-maanshan-handwriting-relay': '1' })).statusCode, 502);assert.equal(calls, 1);
});
test('the browser resends a drawing once when its answer was lost, within the same overall wait',async()=>{
 globalThis.location??=new URL('https://mandarin.aiducation.asia/school/');
 const {requestJSON}=await import('../maanshan/network.mjs');
 const body={ink:[[[1,2],[3,4],[0,9]]],poemId:1,requestId:'7d0c2f7e-1b1a-4c55-8f3e-2b9a0d6c1e55'};
 const script=steps=>{const sent=[];return {sent,fetchImpl:async(url,options)=>{sent.push(options.body);const step=steps[sent.length-1];if(step instanceof Error)throw step;if(step==='hang')return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))));if(step==='cut')return {ok:true,status:200,json:async()=>{throw new SyntaxError('Unexpected end');}};return {ok:step===200,status:step,json:async()=>step===200?{candidates:['鵝']}:{error:'x'}};}};};
 for(const first of [new TypeError('Load failed'),502,503,504,'cut']){
  const s=script([first,200]);assert.deepEqual(await requestJSON('/api/handwriting',body,{retry:'transport',fetchImpl:s.fetchImpl}),{candidates:['鵝']},String(first));
  assert.equal(s.sent.length,2);assert.equal(s.sent[0],s.sent[1],'the same drawing and requestId');
 }
 for(const status of [400,413,422,429,500]){const s=script([status,200]);await assert.rejects(requestJSON('/api/handwriting',body,{retry:'transport',fetchImpl:s.fetchImpl}));assert.equal(s.sent.length,1,String(status));}
 const twice=script([502,502,200]);await assert.rejects(requestJSON('/api/handwriting',body,{retry:'transport',fetchImpl:twice.fetchImpl}),/服務暫時未能完成/);assert.equal(twice.sent.length,2,'never a third time');
 const started=Date.now(),slow=script(['hang','hang']);await assert.rejects(requestJSON('/api/handwriting',body,{retry:'transport',timeout:120,fetchImpl:slow.fetchImpl}),/等得有點久/);
 assert.equal(slow.sent.length,1,'the overall wait is never extended');assert.ok(Date.now()-started<1000);
 const legacy=script([502,200]);await assert.rejects(requestJSON('/api/handwriting',body,{retry:true,fetchImpl:legacy.fetchImpl}));assert.equal(legacy.sent.length,1,'retry:true keeps its old meaning');
});
