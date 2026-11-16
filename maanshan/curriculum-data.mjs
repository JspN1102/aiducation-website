// Public, account-independent curriculum. Boot and app share the same requests;
// a failed file can retry without downloading the already successful one again.
const resources = new Map();
function loadJSON(relative) {
  const url = new URL(relative, import.meta.url).href;
  if (resources.has(url)) return resources.get(url);
  let pending;
  pending = fetch(url, {signal: AbortSignal.timeout(15000)}).then(async response => {
    if (!response.ok) throw new Error('Curriculum resource unavailable');
    return response.json();
  }).catch(error => {if (resources.get(url) === pending) resources.delete(url);throw error;});
  resources.set(url, pending);
  return pending;
}

export function loadCurriculum() {
  return Promise.all([loadJSON('./poems.json?v=20261016-school69d'), loadJSON('./pronunciation.json?v=20261016-school69d')]);
}
// Poems still under review. Only accounts the server marks with previewPoems
// request them; the server refuses every learning request for anyone else.
export function loadPreviewCurriculum() {
  return Promise.all([loadJSON('./poems-preview.json?v=20261016-school69d'), loadJSON('./scene-previews-preview.json?v=20261005-school40')])
    .then(([data, scenePreviews]) => ({...data, scenePreviews}));
}
// Round 3 (poems 13-24) loads on the test entrance (aiducation.asia/school/) and on
// mandarin.aiducation.asia, not on the hk.cn showcase, and only the poems the server
// lets the account open: round3PoemIds since 2026-11-16 (13-18 for every teacher and
// pupil, all twelve for the preview teachers); an older server sends only round3Poems.
export function round3PoemIds(user) {
  if (Array.isArray(user?.round3PoemIds)) return user.round3PoemIds.filter(id => Number.isInteger(id) && id >= 13 && id <= 24);
  return user?.round3Poems === true ? Array.from({length: 12}, (_, index) => 13 + index) : [];
}
export function round3Site(host = location.hostname) {
  return ['aiducation.asia', 'www.aiducation.asia', 'mandarin.aiducation.asia', 'localhost', '127.0.0.1'].includes(host) || /^aiducation-(?:website|mandarin-temporary)(?:-[a-z0-9-]+)?\.vercel\.app$/.test(host);
}
export function loadRound3Curriculum(ids) {
  const open = new Set(ids);
  return Promise.all([loadJSON('./poems-round3.json?v=20261111-r3i'), loadJSON('./scene-previews-round3.json?v=20261111-r3i')])
    .then(([data, scenePreviews]) => ({...data, poems: data.poems.filter(poem => open.has(poem.id)), scenePreviews}));
}
