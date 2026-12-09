'use strict';
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const auth = require('../api/_lib/school-auth.cjs');
const { validateReplacement } = require('../deploy/school-accounts-import.cjs');
const vercelBlob = require('@vercel/blob');
const NOW = Date.parse('2026-09-20T00:00:00Z');
let accounts;
before(async () => {
  accounts = await Promise.all(['student', 'student', 'teacher'].map(async (role, i) => ({
    id: (role === 'student' ? 's_' : 't_') + String(i + 1).repeat(24), researchId: 'r_' + String(i + 1).repeat(24),
    role, login: 'test' + i, displayName: 'Test ' + i, active: true,
    grade: role === 'student' ? 2 : null, cls: role === 'student' ? 'A' : null, classNo: role === 'student' ? i + 1 : null,
    authVersion: String(i + 1).repeat(32), password: await auth.hashPassword('test-password-' + i)
  })));
});
function fixture() {
  const records = new Map(); let version = 0, time = NOW;
  const snapshot = { format: auth.FORMAT, generatedAt: new Date(NOW).toISOString(), accounts: structuredClone(accounts), sha256: auth.directoryHash(accounts) };
  records.set('directory/current', { value: snapshot, version: String(++version) });
  const store = {
    async get(key) { return structuredClone(records.get(key) || null); },
    async cas(key, value, expected) {
      if (records.get(key)?.version !== expected) throw new auth.Conflict();
      records.set(key, { value: structuredClone(value), version: String(++version) });
    }
  };
  const env = { SCHOOL_AUTH_ENABLED: '1', SCHOOL_AUTH_SECRET: 'test-only-secret-'.repeat(4), SCHOOL_AUTH_ORIGIN: 'https://school.test' };
  const service = auth.createAuth({ env, store, now: () => time });
  return { service, store, records, env, advance: ms => { time += ms; } };
}
function request({ method = 'POST', login = 'test0', password = 'test-password-0', cookie, csrf, origin = 'https://school.test',
  termsAccepted = true, termsVersion = auth.TERMS_VERSION } = {}) {
  return { method, headers: { origin, ...(cookie ? { cookie } : {}), ...(csrf ? { 'x-csrf-token': csrf } : {}) },
    body: { action: 'login', login, password, termsAccepted, termsVersion }, socket: { remoteAddress: '127.0.0.1' } };
}
function response() {
  const headers = {};
  return { headers, setHeader: (key, value) => { headers[key] = value; }, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return body; } };
}
async function login(f, options = {}) {
  const res = response(), state = await f.service.login(request(options), res);
  return { state, cookie: res.headers['Set-Cookie'].split(';')[0], res };
}

test('new login requires an explicit boolean acceptance before credential checks or new session storage', async () => {
  for (const accepted of [undefined, false, null, 'true', 1, [], {}]) {
    const f = fixture(), req = request(), res = response();
    if (accepted === undefined) delete req.body.termsAccepted;
    else req.body.termsAccepted = accepted;
    await assert.rejects(f.service.login(req, res), error => {
      assert.equal(error.status, 400); assert.equal(error.code, 'TERMS_REQUIRED');
      auth.sendError(res, error);
      assert.match(res.body.error, /閱讀並同意/); return true;
    });
    assert.equal(f.records.size, 1);
    assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
    assert.equal(res.statusCode, 400);
  }
});

test('only the current (or the previous, still-open page) terms version can create a new session', async () => {
  assert.equal(auth.TERMS_VERSION, '2026-09-30-v3');
  for (const version of [undefined, null, '', '2026-09-19-v1', '2026-09-20-v1 ', 1, { version: auth.TERMS_VERSION }]) {
    const f = fixture(), req = request(), res = response();
    if (version === undefined) delete req.body.termsVersion;
    else req.body.termsVersion = version;
    await assert.rejects(f.service.login(req, res), error => {
      assert.equal(error.status, 400); assert.equal(error.code, 'TERMS_VERSION_CHANGED');
      auth.sendError(res, error); assert.match(res.body.error, /已更新/); return true;
    });
    assert.equal(f.records.size, 1);
    assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
  }
});

test('a login page loaded before v3 still works and its v2 acceptance is recorded as v2', async () => {
  const f = fixture(), req = request({ termsVersion: '2026-09-21-v2' });
  await f.service.login(req, response());
  const sessions = [...f.records].filter(([key]) => key.startsWith('session/')).map(([, row]) => row.value);
  assert.equal(sessions.length, 1); assert.equal(sessions[0].termsAcceptance.version, '2026-09-21-v2');
});

test('terms receipt uses server time in the existing session write and does not grant research consent', async () => {
  for (const person of [0, 2]) {
    const f = fixture(), originalCas = f.store.cas; let sessionWrites = 0;
    f.store.cas = async (key, ...args) => { if (key.startsWith('session/')) sessionWrites++; return originalCas(key, ...args); };
    f.advance(1234);
    const req = request({ login: 'test' + person, password: 'test-password-' + person });
    Object.assign(req.body, { acceptedAt: 1, termsAcceptedAt: '1900-01-01', researchConsent: true,
      termsAcceptance: { acceptedAt: 1, kind: 'guardian_consent', version: 'forged' } });
    const state = await f.service.login(req, response());
    const sessions = [...f.records].filter(([key]) => key.startsWith('session/')).map(([, row]) => row.value);
    assert.equal(sessionWrites, 1); assert.equal(sessions.length, 1);
    assert.deepEqual(sessions[0].termsAcceptance, { version: auth.TERMS_VERSION, acceptedAt: NOW + 1234, kind: 'platform_terms' });
    assert.equal(sessions[0].issuedAt, sessions[0].termsAcceptance.acceptedAt);
    assert.equal(sessions[0].expiresAt - sessions[0].issuedAt, auth.SESSION_MS);
    assert.equal('researchConsent' in sessions[0], false);
    assert.equal(state.user.researchEnabled, person === 0);
    assert.equal('termsAcceptance' in state.user, false);
  }
});

test('sessions created before terms acknowledgement remain authenticated without fabricated receipts', async () => {
  const f = fixture(), signedIn = await login(f);
  const row = [...f.records].find(([key]) => key.startsWith('session/'))[1];
  delete row.value.termsAcceptance;
  const readOnly = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
  assert.equal((await readOnly.state(request({ method: 'GET', cookie: signedIn.cookie }))).authenticated, true);
  assert.equal((await readOnly.requireActor(request({ cookie: signedIn.cookie, csrf: signedIn.state.csrfToken }))).id, accounts[0].id);
  assert.equal('termsAcceptance' in row.value, false);
});

test('rejected terms on shared-device login still revoke the prior identity before returning an error', async () => {
  for (const mismatch of [{ termsAccepted: false }, { termsVersion: 'old' }]) {
    const f = fixture(), previous = await login(f), req = request({ cookie: previous.cookie, ...mismatch }), res = response();
    await assert.rejects(f.service.login(req, res), error => error.status === 400 && error.code.startsWith('TERMS_'));
    assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
    assert.equal((await f.service.state(request({ method: 'GET', cookie: previous.cookie }))).authenticated, false);
    assert.equal([...f.records.keys()].filter(key => key.startsWith('session/')).length, 1);
  }
});

test('failure to persist the session and its terms receipt cannot issue a signed-in cookie', async () => {
  const f = fixture(), originalCas = f.store.cas;
  f.store.cas = async (key, ...args) => { if (key.startsWith('session/')) throw new Error('synthetic session storage failure'); return originalCas(key, ...args); };
  const res = response();
  await assert.rejects(f.service.login(request(), res), /synthetic session storage failure/);
  assert.match(res.headers['Set-Cookie'], /Max-Age=0/);
  assert.equal([...f.records.keys()].some(key => key.startsWith('session/')), false);
});

test('scrypt uses independent salts, verifies exact secrets and never returns credential fields', async () => {
  const a = await auth.hashPassword('same'), b = await auth.hashPassword('same');
  assert.notEqual(a.salt, b.salt); assert.notEqual(a.hash, b.hash);
  assert.equal(await auth.verifyPassword('same', { password: a }), true);
  assert.equal(await auth.verifyPassword('other', { password: a }), false);
  const f = fixture(), result = await login(f);
  assert.equal(result.state.user.role, 'student');
  assert.equal(JSON.stringify(result.state).includes('password'), false);
  assert.match(result.res.headers['Set-Cookie'], /HttpOnly; Secure; SameSite=Lax/);
  assert.match(result.res.headers['Set-Cookie'], /Path=\/.*Max-Age=43200/);
});

test('learning capability comes only from stored identity, with teacher/test access separated from research and roster',async()=>{
 const f=fixture(),directory=f.records.get('directory/current').value;
 Object.assign(directory.accounts[1],{isTest:true,learningScope:'all-grades'});directory.sha256=auth.directoryHash(directory.accounts);
 const forged=request();Object.assign(forged.body,{isTest:true,learningScope:'all-grades',researchEnabled:false,grade:6});
 const pupil=await f.service.login(forged,response());assert.equal(pupil.user.learningScope,'own-grade');assert.equal(pupil.user.isTest,false);assert.equal(pupil.user.researchEnabled,true);
 assert.deepEqual(auth.allowedPoemIds(pupil.user),[2,8,14,20]);assert.throws(()=>auth.assertPoemAccess(pupil.user,6),e=>e.status===422&&e.code==='POEM_GRADE_FORBIDDEN');
 const demo=await login(f,{login:'test1',password:'test-password-1'});assert.equal(demo.state.user.learningScope,'all-grades');assert.equal(demo.state.user.researchEnabled,false);assert.deepEqual(auth.allowedPoemIds(demo.state.user),Array.from({length:24},(_,i)=>i+1));
 assert.equal((await f.service.state(request({method:'GET',cookie:demo.cookie}))).user.isTest,true);
 const teacher=await login(f,{login:'test2',password:'test-password-2'});assert.equal(teacher.state.user.learningScope,'all-grades');assert.equal(teacher.state.user.researchEnabled,false);assert.equal(auth.assertPoemAccess(teacher.state.user,6).grade,6);
 const roster=await f.service.roster(request({method:'GET',cookie:teacher.cookie}));assert.deepEqual(roster.students.map(p=>p.id),[accounts[0].id]);assert.equal(roster.teachers.length,1);
 assert.equal(auth.validAccount({...accounts[0],learningScope:'all-grades'}),false);assert.equal(auth.validAccount({...accounts[0],isTest:'true'}),false);
 assert.equal(auth.publicActor({...accounts[0],researchEnabled:false}).researchEnabled,true);
});

test('poems 7-12 (2026-10-13) and 13-24 (2026-11-16) are offered to every teacher and to pupils of their grade', async () => {
  const f = fixture(), directory = f.records.get('directory/current').value;
  // test0 grade-2 pupil, test1 all-grades test pupil (login jasper, but a pupil), test2 teacher molly; teacher2 is any other teacher.
  Object.assign(directory.accounts[1], { login: 'jasper', isTest: true, learningScope: 'all-grades' });
  directory.accounts[2].login = 'molly'; directory.sha256 = auth.directoryHash(directory.accounts); f.service.clearCache();
  const two = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], three = Array.from({ length: 12 }, (_, i) => i + 13);
  const open = three, preview = [];
  const molly = await login(f, { login: 'MOLLY ', password: 'test-password-2' });
  const sessionActor = await f.service.requireActor(request({ method: 'GET', cookie: molly.cookie }));
  const testPupil = await login(f, { login: 'jasper', password: 'test-password-1' });
  const otherTeacher = auth.publicActor({ ...directory.accounts[2], login: 'teacher2' });
  const jasperTeacher = auth.publicActor({ ...directory.accounts[2], login: 'jasper' });
  for (const actor of [molly.state.user, sessionActor, jasperTeacher]) {
    assert.equal(actor.previewPoems, true); assert.equal(actor.round3Poems, true); assert.deepEqual(actor.round3PoemIds, three);
    assert.deepEqual(auth.allowedPoemIds(actor), [...two, ...three]);
    for (const id of [...two, ...three]) assert.equal(auth.assertPoemAccess(actor, id).id, id);
  }
  for (const actor of [testPupil.state.user, otherTeacher]) {
    assert.equal(actor.previewPoems, true); assert.equal(actor.round3Poems, false); assert.deepEqual(actor.round3PoemIds, open);
    assert.deepEqual(auth.allowedPoemIds(actor), [...two, ...open]);
    for (const id of [...two, ...open]) assert.equal(auth.assertPoemAccess(actor, id).id, id);
    for (const id of preview) assert.throws(() => auth.assertPoemAccess(actor, id), e => e.status === 422 && e.code === 'POEM_GRADE_FORBIDDEN');
  }
  const pupil = (await login(f)).state.user;
  // Every pupil hears of 13-24 (round3PoemIds), but opens only their own grade's poems among them.
  assert.equal(pupil.previewPoems, true); assert.equal(pupil.round3Poems, false); assert.deepEqual(pupil.round3PoemIds, open);
  assert.deepEqual(auth.allowedPoemIds(pupil), [2, 8, 14, 20]);
  for (const id of [2, 8, 14, 20]) assert.equal(auth.assertPoemAccess(pupil, id).id, id);
  for (const id of [7, 9, 10, 11, 12, 13, 15, 18, 19, 21, 24]) assert.throws(() => auth.assertPoemAccess(pupil, id), e => e.status === 422 && e.code === 'POEM_GRADE_FORBIDDEN');
  assert.throws(() => auth.assertPoemAccess(sessionActor, 25), e => e.status === 400);
});

test('unknown and wrong passwords fail identically, including disabled accounts', async () => {
  const f = fixture();
  for (const options of [{ login: 'absent' }, { password: 'wrong' }]) {
    await assert.rejects(login(f, options), e => e.status === 401 && e.code === 'INVALID_CREDENTIALS');
  }
  const directory = f.records.get('directory/current').value;
  directory.accounts[0].active = false; directory.sha256 = auth.directoryHash(directory.accounts); f.service.clearCache();
  await assert.rejects(login(f), e => e.status === 401);
});

test('roles and CSRF enforce student/teacher boundary, across changed shared-device cookies', async () => {
  const f = fixture(), first = await login(f), second = await login(f, { login: 'test1', password: 'test-password-1', cookie: first.cookie });
  assert.equal((await f.service.state(request({ method: 'GET', cookie: first.cookie }))).authenticated, false);
  await assert.rejects(f.service.requireActor(request({ cookie: second.cookie, csrf: first.state.csrfToken })), e => e.code === 'CSRF_REJECTED');
  await assert.rejects(f.service.requireActor(request({ method: 'GET', cookie: second.cookie }), { roles: ['teacher'] }), e => e.status === 403);
  assert.equal((await f.service.requireActor(request({ cookie: second.cookie, csrf: second.state.csrfToken }), { roles: ['student'] })).id, accounts[1].id);
});

test('failed shared-device login revokes previous identity; logout requires CSRF and revokes on server', async () => {
  const f = fixture(), first = await login(f);
  await assert.rejects(login(f, { login: 'test1', password: 'wrong', cookie: first.cookie }));
  assert.equal((await f.service.state(request({ method: 'GET', cookie: first.cookie }))).authenticated, false);
  const second = await login(f);
  await assert.rejects(f.service.logout(request({ cookie: second.cookie, csrf: 'wrong' }), response()), e => e.code === 'CSRF_REJECTED');
  assert.equal((await f.service.state(request({ method: 'GET', cookie: second.cookie }))).authenticated, true);
  await f.service.logout(request({ cookie: second.cookie, csrf: second.state.csrfToken }), response());
  assert.equal((await f.service.state(request({ method: 'GET', cookie: second.cookie }))).authenticated, false);
});

test('expiry, password change, malformed cookies and session fixation are refused', async () => {
  const f = fixture(), first = await login(f);
  f.advance(auth.SESSION_MS + 1);
  assert.equal((await f.service.state(request({ method: 'GET', cookie: first.cookie }))).authenticated, false);
  const second = await login(f);
  const directory = f.records.get('directory/current').value;
  directory.accounts[0].authVersion = 'a'.repeat(32); directory.sha256 = auth.directoryHash(directory.accounts); f.service.clearCache();
  f.records.get('account/' + accounts[0].id).value.authVersion = 'a'.repeat(32);
  assert.equal((await f.service.state(request({ method: 'GET', cookie: second.cookie }))).authenticated, false);
  for (const cookie of [auth.COOKIE + '=injected', second.cookie + '; ' + second.cookie]) {
    assert.equal((await f.service.state(request({ method: 'GET', cookie }))).authenticated, false);
  }
});

test('login origin checking precedes mutation, and durable limits span independent server instances', async () => {
  const f = fixture();
  await assert.rejects(login(f, { origin: 'https://attacker.test' }), e => e.code === 'ORIGIN_REJECTED');
  assert.equal(f.records.size, 1);
  const limit = { attempts: 12, until: NOW + 900000 };
  const key = 'limit/' + crypto.createHmac('sha256', f.env.SCHOOL_AUTH_SECRET).update('account:test0').digest('hex');
  f.records.set(key, { value: limit, version: 'existing-limit' });
  const other = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
  await assert.rejects(other.login(request(), response()), e => e.status === 429);
  f.advance(825000);
  await assert.rejects(login(f), error => {
    const res = response(); auth.sendError(res, error);
    assert.equal(res.statusCode, 429); assert.equal(res.headers['Retry-After'], '75');
    assert.equal(res.body.retryAfter, 75); return true;
  });
  f.advance(75001); assert.equal((await login(f)).state.authenticated, true);
});

test('additional HTTPS origins are opt-in and canonical origin remains enabled', async () => {
  for (const empty of [undefined, '', '[]']) {
    const f = fixture();
    if (empty !== undefined) f.env.SCHOOL_AUTH_ADDITIONAL_ORIGINS = empty;
    await assert.rejects(login(f, { origin: 'https://aiducation.asia' }), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
    assert.equal(f.records.size, 1);
    assert.equal((await login(f)).state.authenticated, true);
  }
  const f = fixture();
  f.env.SCHOOL_AUTH_ADDITIONAL_ORIGINS = '["https://aiducation.asia"]';
  assert.equal((await login(f)).state.authenticated, true);
  const signedIn = await login(f, { origin: 'https://aiducation.asia', login: 'test2', password: 'test-password-2' });
  assert.equal(signedIn.state.user.role, 'teacher');
  assert.match(signedIn.res.headers['Set-Cookie'], /^__Host-maanshan_session=.*Path=\/; HttpOnly; Secure; SameSite=Lax/);
  assert(!signedIn.res.headers['Set-Cookie'].includes('Domain='), 'extra origins must not turn the host-only cookie into a shared domain cookie');
  const actor = await f.service.requireActor(request({ origin: 'https://aiducation.asia', cookie: signedIn.cookie, csrf: signedIn.state.csrfToken }));
  assert.equal(actor.id, accounts[2].id);
  await assert.rejects(f.service.requireActor(request({ origin: 'https://aiducation.asia', cookie: signedIn.cookie, csrf: 'wrong' })), e => e.code === 'CSRF_REJECTED');
  await f.service.logout(request({ origin: 'https://aiducation.asia', cookie: signedIn.cookie, csrf: signedIn.state.csrfToken }), response());
  assert.equal((await f.service.state(request({ method: 'GET', cookie: signedIn.cookie }))).authenticated, false);
});

test('additional origins never accept missing, similar, wildcard or automatic deployment origins', async () => {
  const f = fixture(); f.env.SCHOOL_AUTH_ADDITIONAL_ORIGINS = '["https://aiducation.asia"]';
  const signedIn = await login(f), before = structuredClone([...f.records]);
  for (const origin of [undefined, null, '', 'null', 'http://aiducation.asia', 'https://aiducation.asia.evil.test',
    'https://www.aiducation.asia', 'https://aiducation.asia:8443', 'https://aiducation.asia/', 'https://aiducation.asia/school/',
    'https://evil.test@aiducation.asia', 'https://aiducation.asia@evil.test', 'https://*.aiducation.asia',
    'https://aiducation-mandarin-temporary-fresh.vercel.app', ['https://aiducation.asia']]) {
    const denied = request({ cookie: signedIn.cookie, csrf: signedIn.state.csrfToken });
    if (origin === undefined) delete denied.headers.origin; else denied.headers.origin = origin;
    const res = response();
    await assert.rejects(f.service.login(denied, res), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
    assert.equal(res.headers['Set-Cookie'], undefined, 'rejected origin cannot revoke the current identity');
    await assert.rejects(f.service.requireActor(denied), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
  }
  assert.deepEqual([...f.records], before);
});

test('cross-site requests remain forbidden even when the origin is explicitly allowed', async () => {
  const f = fixture(); f.env.SCHOOL_AUTH_ADDITIONAL_ORIGINS = '["https://aiducation.asia"]';
  const signedIn = await login(f), before = structuredClone([...f.records]);
  for (const origin of [f.env.SCHOOL_AUTH_ORIGIN, 'https://aiducation.asia']) {
    const denied = request({ origin, cookie: signedIn.cookie, csrf: signedIn.state.csrfToken });
    denied.headers['sec-fetch-site'] = 'cross-site';
    await assert.rejects(f.service.login(denied, response()), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
    await assert.rejects(f.service.requireActor(denied), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
    await assert.rejects(f.service.logout(denied, response()), e => e.status === 403 && e.code === 'ORIGIN_REJECTED');
  }
  assert.deepEqual([...f.records], before);
});

test('invalid additional-origin configuration fails closed without account or session writes', async () => {
  const invalid = [null, 1, [], '{}', 'null', '"https://aiducation.asia"', 'https://aiducation.asia',
    'https://aiducation.asia,https://other.test', '[', ' '.repeat(2049), JSON.stringify(Array(9).fill('https://aiducation.asia')),
    ...[null, 1, {}, [], '', '*', 'https://*.aiducation.asia', 'http://aiducation.asia',
      'https://aiducation.asia/', 'https://aiducation.asia/school', 'https://aiducation.asia?query', 'https://aiducation.asia#fragment',
      'https://name:secret@aiducation.asia', 'https://aiducation.asia:443', ' https://aiducation.asia'].map(value => JSON.stringify(['https://allowed.test', value]))];
  for (const value of invalid) {
    const f = fixture(); f.env.SCHOOL_AUTH_ADDITIONAL_ORIGINS = value;
    const res = response();
    await assert.rejects(f.service.login(request(), res), e => e.status === 503 && e.code === 'AUTH_UNAVAILABLE');
    await assert.rejects(f.service.state(request({ method: 'GET' })), e => e.status === 503 && e.code === 'AUTH_UNAVAILABLE');
    assert.equal(f.records.size, 1); assert.equal(res.headers['Set-Cookie'], undefined);
  }
});

test('teacher roster is whole-school and individually audited without hashes or passwords', async () => {
  const f = fixture(), student = await login(f);
  await assert.rejects(f.service.roster(request({ method: 'GET', cookie: student.cookie })), e => e.status === 403);
  const teacher = await login(f, { login: 'test2', password: 'test-password-2' });
  const roster = await f.service.roster(request({ method: 'GET', cookie: teacher.cookie }));
  assert.equal(roster.students.length, 2); assert.equal(roster.teachers.length, 1);
  assert.equal(JSON.stringify(roster).includes('password'), false);
  const logs = [...f.records].filter(([key]) => key.startsWith('audit/')).map(([, row]) => row.value);
  assert.ok(logs.some(log => log.action === 'roster_read' && log.actorId === accounts[2].id));
  assert.ok(logs.every(log => !('login' in log) && !('displayName' in log) && !('ip' in log)));
});

test('directory checksum survives PostgreSQL JSONB key ordering and import prevents reassigned IDs', () => {
  const f = fixture(), directory = f.records.get('directory/current').value;
  const reordered = { ...directory, accounts: directory.accounts.map(a => Object.fromEntries(Object.entries(a).reverse())) };
  assert.equal(auth.validateDirectory(reordered).accounts.length, 3);
  const changed = structuredClone(directory); changed.accounts[0].id = 's_' + 'a'.repeat(24); changed.sha256 = auth.directoryHash(changed.accounts);
  assert.throws(() => validateReplacement(directory, changed));
});

test('disabled auth preserves legacy, missing config and storage outages fail closed', async () => {
  const f = fixture(); f.env.SCHOOL_AUTH_ENABLED = '0';
  assert.equal(await f.service.requireActor(request()), null);
  assert.deepEqual(await f.service.state(request()), { enabled: false, authenticated: false });
  f.env.SCHOOL_AUTH_ENABLED = '1'; delete f.env.SCHOOL_AUTH_SECRET;
  await assert.rejects(f.service.requireActor(request()), e => e.status === 503);
  f.env.SCHOOL_AUTH_SECRET = 'test-only-secret-'.repeat(4);
  f.store.get = async () => { throw new Error('sensitive upstream message'); };
  await assert.rejects(f.service.requireActor(request({ cookie: auth.COOKIE + '=' + 'a'.repeat(43) })), e => e.status === 503 && !e.message.includes('sensitive'));
});

test('self password change invalidates all sessions across independent instances and requires current password', async () => {
  const f = fixture(), first = await login(f), second = await login(f);
  const other = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
  const req = request({ cookie: first.cookie, csrf: first.state.csrfToken });
  req.body = { action: 'change_password', currentPassword: 'wrong', newPassword: 'new-password-value' };
  await assert.rejects(f.service.changePassword(req, response()), error => {
    const res = response(); auth.sendError(res, error);
    assert.equal(res.statusCode, 400); assert.equal(res.body.code, 'CURRENT_PASSWORD_INVALID');
    assert.match(res.body.error, /目前密碼不正確/); return true;
  });
  assert.equal((await other.state(request({ method: 'GET', cookie: first.cookie }))).authenticated, true);
  assert.equal((await other.state(request({ method: 'GET', cookie: second.cookie }))).authenticated, true);
  req.body.currentPassword = 'test-password-0';
  assert.equal((await f.service.changePassword(req, response())).passwordChanged, true);
  assert.equal((await other.state(request({ method: 'GET', cookie: second.cookie }))).authenticated, false);
  await assert.rejects(login(f), e => e.status === 401);
  assert.equal((await login(f, { password: 'new-password-value' })).state.authenticated, true);
});

test('only teachers reset a student, generated password is unique and audit never stores it', async () => {
  const f = fixture(), student = await login(f), teacher = await login(f, { login: 'test2', password: 'test-password-2' });
  const bad = request({ cookie: student.cookie, csrf: student.state.csrfToken }); bad.body = { studentId: accounts[1].id };
  await assert.rejects(f.service.resetStudentPassword(bad), e => e.status === 403);
  const req = request({ cookie: teacher.cookie, csrf: teacher.state.csrfToken }); req.body = { studentId: accounts[0].id };
  const reset = await f.service.resetStudentPassword(req);
  assert.equal(reset.reset, true); assert.ok(reset.initialPassword.length >= 18);
  assert.equal((await f.service.state(request({ method: 'GET', cookie: student.cookie }))).authenticated, false);
  assert.equal((await login(f, { password: reset.initialPassword })).state.authenticated, true);
  const logs = [...f.records].filter(([key]) => key.startsWith('audit/')).map(([, row]) => row.value);
  assert.ok(logs.some(log => log.action === 'student_password_reset' && log.actorId === accounts[2].id && log.targetResearchId === accounts[0].researchId));
  assert.equal(JSON.stringify(logs).includes(reset.initialPassword), false);
  req.body.studentId = accounts[2].id;
  await assert.rejects(f.service.resetStudentPassword(req), e => e.status === 404);
});

test('private Blob adapter enforces CAS and never publishes sessions or account snapshots', async () => {
  const objects = new Map(), calls = []; let version = 0;
  const client = {
    async get(key, options) {
      calls.push({ operation: 'get', key, options }); const found = objects.get(key); if (!found) return null;
      return { statusCode: 200, blob: { size: found.bytes.length, etag: found.etag },
        stream: new ReadableStream({ start(controller) { controller.enqueue(found.bytes); controller.close(); } }) };
    },
    async put(key, text, options) {
      calls.push({ operation: 'put', key, options }); const old = objects.get(key);
      if (old && (!options.allowOverwrite || old.etag !== options.ifMatch)) throw new vercelBlob.BlobPreconditionFailedError();
      objects.set(key, { bytes: Buffer.from(text), etag: String(++version) });
    }
  };
  const store = auth.createBlobStore(client);
  await store.cas('session/' + 'a'.repeat(64), { revoked: false });
  const initial = await store.get('session/' + 'a'.repeat(64));
  await store.cas('session/' + 'a'.repeat(64), { revoked: true }, initial.version);
  await assert.rejects(store.cas('session/' + 'a'.repeat(64), { revoked: false }, initial.version), e => e instanceof auth.Conflict);
  assert.equal((await store.get('session/' + 'a'.repeat(64))).value.revoked, true);
  assert.ok(calls.every(c => c.options.access === 'private'));
  assert.ok(calls.filter(c => c.operation === 'get').every(c => c.options.useCache === false));
  assert.ok(calls.every(c => c.key.startsWith(auth.NAMESPACE + '/')));
  await assert.rejects(store.get('../public/other'));
});

test('private Blob compressed GET tags allow account updates while stale revisions still conflict', async () => {
  for (const weak of [false, true]) {
    let current, revision = 0;
    const writes = [], client = {
      async get() {
        if (!current) return null;
        return { statusCode: 200, blob: { size: current.bytes.length, etag: (weak ? 'W/' : '') + current.tag },
          stream: new ReadableStream({ start(controller) { controller.enqueue(current.bytes); controller.close(); } }) };
      },
      async put(key, value, options) {
        writes.push(options);
        if (current && (!options.allowOverwrite || options.ifMatch !== current.tag)) throw new vercelBlob.BlobPreconditionFailedError();
        current = { bytes: Buffer.from(value), tag: `"revision-${++revision}"` };
      }
    };
    const store = auth.createBlobStore(client), key = 'account/s_' + 'a'.repeat(24);
    await store.cas(key, { generation: 1, authVersion: 'old' });
    const original = await store.get(key);
    assert.equal(original.version, '"revision-1"');
    await store.cas(key, { generation: 2, authVersion: 'new' }, original.version);
    assert.equal(writes[1].ifMatch, '"revision-1"');
    await assert.rejects(store.cas(key, { generation: 1, authVersion: 'stale' }, original.version), error => error instanceof auth.Conflict);
    assert.deepEqual((await store.get(key)).value, { generation: 2, authVersion: 'new' });
  }
});

test('successful logins hand their reserved slot back; only wrong passwords fill the window', async () => {
  const f = fixture();
  const key = 'limit/' + crypto.createHmac('sha256', f.env.SCHOOL_AUTH_SECRET).update('account:test0').digest('hex');
  f.records.set(key, { value: { attempts: 11, until: NOW + 900000 }, version: 'existing-limit' });
  // Twenty correct logins in one window (a shared demo account, a pupil switching devices).
  for (let i = 0; i < 20; i++) {
    const service = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
    await service.login(request(), response());
  }
  assert.equal(f.records.get(key).value.attempts, 11);
  // One wrong password uses the last slot; afterwards even the right password waits.
  await assert.rejects(f.service.login(request({ password: 'incorrect' }), response()), e => e.status === 401);
  assert.equal(f.records.get(key).value.attempts, 12);
  await assert.rejects(f.service.login(request(), response()), e => e.status === 429);
});

function delayedStore(store, milliseconds = 4) {
  const wait = () => new Promise(resolve => setTimeout(resolve, milliseconds));
  const get = store.get, cas = store.cas;
  store.get = async key => { const snapshot = await get(key); await wait(); return snapshot; };
  store.cas = async (...args) => { await wait(); return cas(...args); };
}

test('thirty distinct students sharing one NAT can log in across independent delayed CAS instances', async () => {
  const f = fixture();
  const pupils = Array.from({ length: 30 }, (_, index) => ({ ...structuredClone(accounts[0]),
    id: 's_' + (index + 100).toString(16).padStart(24, '0'), researchId: 'r_' + (index + 100).toString(16).padStart(24, '0'),
    login: 'pupil' + index, classNo: index + 1 }));
  f.records.set('directory/current', { version: 'directory-30', value: { format: auth.FORMAT,
    generatedAt: new Date(NOW).toISOString(), accounts: pupils, sha256: auth.directoryHash(pupils) } });
  delayedStore(f.store, 8);
  const results = await Promise.allSettled(pupils.map(pupil => {
    const service = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
    return service.login(request({ login: pupil.login, password: 'test-password-0' }), response());
  }));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 30);
  assert.equal([...f.records.keys()].filter(key => key.startsWith('session/')).length, 30);
});

test('IP bucket is fixed after username normalization and its 32-attempt ceiling spans instances', async () => {
  const f = fixture(), hmac = value => crypto.createHmac('sha256', f.env.SCHOOL_AUTH_SECRET).update(value).digest('hex');
  const bucket = parseInt(hmac('ip-bucket:test0').slice(0, 2), 16) % 64;
  const key = 'limit/' + hmac('ip:127.0.0.1:bucket:' + bucket);
  f.records.set(key, { value: { attempts: 32, until: NOW + 900000 }, version: 'full-bucket' });
  const other = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
  await assert.rejects(f.service.login(request(), response()), error => error.status === 429);
  await assert.rejects(other.login(request({ login: ' ＴＥＳＴ０ ' }), response()), error => error.status === 429);
  assert.equal(f.records.get(key).value.attempts, 32);
  assert.equal([...f.records.keys()].some(name => name.startsWith('session/')), false);
});

test('thirty wrong passwords cannot race past the last remaining account attempt', async () => {
  const f = fixture(), key = 'limit/' + crypto.createHmac('sha256', f.env.SCHOOL_AUTH_SECRET).update('account:test0').digest('hex');
  f.records.set(key, { value: { attempts: 11, until: NOW + 900000 }, version: 'last-attempt' });
  delayedStore(f.store);
  const results = await Promise.allSettled(Array.from({ length: 30 }, () => {
    const service = auth.createAuth({ env: f.env, store: f.store, now: () => NOW });
    return service.login(request({ password: 'incorrect' }), response());
  }));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 0);
  assert.equal(results.filter(result => result.reason?.code === 'INVALID_CREDENTIALS').length, 1);
  assert.equal(f.records.get(key).value.attempts, 12);
  assert.ok(results.every(result => ['INVALID_CREDENTIALS', 'LOGIN_THROTTLED', 'AUTH_UNAVAILABLE'].includes(result.reason?.code)));
  assert.equal([...f.records.keys()].some(name => name.startsWith('session/')), false);
});

test('unchanged account login skips its write but concurrent revocation still invalidates the session', async () => {
  const f = fixture(); await login(f);
  const originalGet = f.store.get, originalCas = f.store.cas;
  let accountWrites = 0;
  f.store.cas = async (key, ...args) => { if (key.startsWith('account/')) accountWrites++; return originalCas(key, ...args); };
  await login(f);
  assert.equal(accountWrites, 0);
  let changed = false;
  f.store.get = async key => {
    const snapshot = await originalGet(key);
    if (key === 'account/' + accounts[0].id && !changed) {
      changed = true;
      await originalCas(key, { ...snapshot.value, authVersion: 'f'.repeat(32), generation: 1 }, snapshot.version);
    }
    return snapshot;
  };
  const result = await login(f);
  assert.equal(accountWrites, 0);
  await assert.rejects(f.service.requireActor(request({ method: 'GET', cookie: result.cookie })), error => error.code === 'AUTH_REQUIRED');
});

test('a fresh directory failure during parallel preflight cannot issue a session or restore the old identity', async () => {
  const f = fixture(), previous = await login(f), originalGet = f.store.get;
  const sessionCount = [...f.records.keys()].filter(key => key.startsWith('session/')).length;
  f.store.get = async key => { if (key === 'directory/current') throw new Error('synthetic storage failure'); return originalGet(key); };
  const res = response();
  await assert.rejects(f.service.login(request({ cookie: previous.cookie }), res));
  assert.ok(res.headers['Set-Cookie'].includes('Max-Age=0'));
  assert.equal([...f.records.keys()].filter(key => key.startsWith('session/')).length, sessionCount);
  await assert.rejects(f.service.requireActor(request({ method: 'GET', cookie: previous.cookie })), error => error.code === 'AUTH_REQUIRED');
});

test('one request reuses storage verification but always checks role and CSRF again', async () => {
  const f = fixture(), result = await login(f), original = f.store.get;
  let reads = 0, cohortReads = 0; f.store.get = async key => { if(key==='learning/student-cohort')cohortReads++;else reads++; return original(key); };
  const req = request({ cookie: result.cookie, csrf: result.state.csrfToken });
  await f.service.requireActor(req, { roles: ['student'] });
  await f.service.requireActor(req, { roles: ['student'] });
  assert.equal(reads, 2);
  assert.equal(cohortReads,2,'each write rechecks the cohort, including a provider outcome on the same incoming request');
  await assert.rejects(f.service.requireActor(req, { roles: ['teacher'] }), e => e.status === 403);
  req.headers['x-csrf-token'] = 'changed';
  await assert.rejects(f.service.requireActor(req), e => e.code === 'CSRF_REJECTED');
  assert.equal(reads, 2);
  await f.service.requireActor(request({ method: 'GET', cookie: result.cookie }));
  assert.equal(reads, 4);
});

test('a cohort reset rejects stale in-flight student writes without changing credentials or teacher access',async()=>{
  const f=fixture(),result=await login(f),req=request({cookie:result.cookie,csrf:result.state.csrfToken});
  await f.service.requireActor(req,{roles:['student']});
  const epoch='e'.repeat(32);
  await f.store.cas('learning/student-cohort',{version:1,role:'student',epoch,previousEpoch:null,resetAt:new Date().toISOString()});
  await assert.rejects(f.service.requireActor(req,{roles:['student']}),error=>error.status===409&&error.code==='LEARNING_RESET');
  req.headers['x-learning-epoch']=epoch;
  assert.equal((await f.service.requireActor(req,{roles:['student']})).id,result.state.user.id);
  assert.equal((await f.service.state(request({method:'GET',cookie:result.cookie}))).authenticated,true,'existing credentials and session remain valid');
  const teacher=await login(f,{login:'test2',password:'test-password-2'});
  assert.equal((await f.service.requireActor(request({cookie:teacher.cookie,csrf:teacher.state.csrfToken}),{roles:['teacher']})).role,'teacher');
});

test('delayed older reset cannot overwrite a newer account revocation generation', async () => {
  const f = fixture(); await login(f);
  const teacher = await login(f, { login: 'test2', password: 'test-password-2' });
  const original = f.store.cas; let release, reached;
  const gate = new Promise(resolve => { release = resolve; });
  const waiting = new Promise(resolve => { reached = resolve; });
  let held = false;
  f.store.cas = async (key, value, version) => {
    if (key === 'account/' + accounts[0].id && value.generation === 1 && !held) {
      held = true; reached(); await gate;
    }
    return original(key, value, version);
  };
  const req = () => ({ ...request({ cookie: teacher.cookie, csrf: teacher.state.csrfToken }), body: { studentId: accounts[0].id } });
  const first = f.service.resetStudentPassword(req());
  await waiting;
  const newer = await f.service.resetStudentPassword(req());
  release(); await first;
  assert.equal(f.records.get('account/' + accounts[0].id).value.generation, 2);
  assert.equal((await login(f, { password: newer.initialPassword })).state.authenticated, true);
});

test('session terms version is internal research provenance only and leaves state, actor and login outputs unchanged', async () => {
  const f = fixture(), originalGet = f.store.get; let reads = 0;
  f.store.get = async key => { reads++; return originalGet(key); };
  assert.equal(await f.service.sessionTermsVersion(request({ method: 'GET' })), null, 'no session');
  const signedIn = await login(f);
  assert.deepEqual(Object.keys(signedIn.state).sort(), ['authenticated', 'csrfToken', 'enabled', 'user']);
  assert.equal(JSON.stringify(signedIn.state).includes(auth.TERMS_VERSION), false);
  assert.equal(await f.service.sessionTermsVersion(request({ method: 'GET', cookie: signedIn.cookie })), '2026-09-30-v3');
  const state = await f.service.state(request({ method: 'GET', cookie: signedIn.cookie }));
  assert.deepEqual(Object.keys(state).sort(), ['authenticated', 'csrfToken', 'enabled', 'user']);
  assert.equal('termsVersion' in state.user, false); assert.equal(JSON.stringify(state).includes(auth.TERMS_VERSION), false);
  // One request: the provider wrapper, the outcome recorder and provenance share one storage verification.
  const req = request({ cookie: signedIn.cookie, csrf: signedIn.state.csrfToken });
  const actor = await f.service.requireActor(req); reads = 0;
  assert.equal('termsVersion' in actor, false); assert.equal(Object.isFrozen(actor), true);
  assert.equal(await f.service.sessionTermsVersion(req), auth.TERMS_VERSION); assert.equal(reads, 0, 'no extra storage reads');
  const row = [...f.records].find(([key]) => key.startsWith('session/'))[1];
  for (const [version, expected] of [['2026-09-21-v2', '2026-09-21-v2'], ['forged', null], [7, null], [undefined, null]]) {
    if (version === undefined) delete row.value.termsAcceptance; else row.value.termsAcceptance = { ...row.value.termsAcceptance, version };
    assert.equal(await f.service.sessionTermsVersion(request({ method: 'GET', cookie: signedIn.cookie })), expected, String(version));
    assert.equal((await f.service.state(request({ method: 'GET', cookie: signedIn.cookie }))).authenticated, true);
  }
  f.store.get = async () => { throw new Error('synthetic storage outage'); };
  assert.equal(await f.service.sessionTermsVersion(request({ method: 'GET', cookie: signedIn.cookie })), null, 'storage failure never throws');
  const disabled = auth.createAuth({ env: { ...f.env, SCHOOL_AUTH_ENABLED: '0' }, store: f.store, now: () => NOW });
  assert.equal(await disabled.sessionTermsVersion(request({ method: 'GET', cookie: signedIn.cookie })), null);
  assert.equal(typeof auth.sessionTermsVersion, 'function');
});
