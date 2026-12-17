export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const numeric = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
export const scoreLabel = score => score >= 90 ? '非常出色' : score >= 75 ? '表現良好' : score >= 60 ? '繼續進步' : '再練習一次';
export const verseCharacters = text => Array.from(text || '').filter(char => /\p{Script=Han}/u.test(char));

export function mapAssessment(raw, line) {
  const accuracy = numeric(raw.PronAccuracy);
  const total = numeric(raw.SuggestedScore) ?? accuracy;
  if (total === null) throw new Error('評測沒有返回分數，請重新錄音。');
  const characters = verseCharacters(line.text);
  const simple = verseCharacters(line.simplified);
  // MatchTag 1 is a word the learner added that is not in the verse; 2 is a
  // verse word the assessment did not hear. Older servers send neither.
  const words = (Array.isArray(raw.Words) ? raw.Words : []).filter(w => /[\u3400-\u9fff]/.test(w.Word || '') && w.MatchTag !== 1).map((w, index) => {
    const source = w.Word || '';
    const position = simple[index] === source || characters[index] === source ? index : Math.max(simple.indexOf(source), characters.indexOf(source));
    const score = numeric(w.PronAccuracy);
    return {c: position >= 0 ? characters[position] : source, p:position >= 0 ? line.pinyin[position] : '', ...(position >= 0 ? {i:position} : {}), ...(w.MatchTag === 2 ? {missing:true} : {}), score:score === null ? null : Math.round(clamp(score)), status:score === null ? 'unknown' : score < 60 ? 'error' : score < 80 ? 'warn' : 'ok', error:score !== null && score < 80 ? '這個字可以再練習' : '', phones:(w.PhoneInfos || []).map(p => ({phone:p.Phone || '',score:numeric(p.PronAccuracy)})).filter(p => p.score !== null)};
  });
  return {total_score:Math.round(clamp(total)),grade:scoreLabel(total),dimensions:{phone_score:accuracy === null ? null : Math.round(clamp(accuracy)),fluency_score:numeric(raw.PronFluency) === null ? null : Math.round(clamp(raw.PronFluency * 100)),integrity_score:numeric(raw.PronCompletion) === null ? null : Math.round(clamp(raw.PronCompletion * 100))},words};
}

export function mergeAssessments(results) {
  const valid = results.filter(r => r && Number.isFinite(r.total_score));
  if (!valid.length) return null;
  const mean = values => values.length ? Math.round(values.reduce((a,b) => a+b,0)/values.length) : null;
  const total = mean(valid.map(r => r.total_score));
  return {total_score:total,grade:scoreLabel(total),dimensions:Object.fromEntries(['phone_score','fluency_score','integrity_score'].map(key => [key,mean(valid.map(r => r.dimensions[key]).filter(Number.isFinite))])),words:valid.flatMap(r => r.words)};
}

export function migrateReadingState(state, poem) {
  let changed = false;
  if (poem.readingVersion === 'four-couplets-v1' && state.readingVersion !== poem.readingVersion) {
    if (Array.isArray(state.reading) && state.reading.length === 8) {
      const previous = state.reading;
      state.readingArchive = { version: 'eight-short-lines', reading: previous, report: state.report || '', reportVersion: state.reportVersion, reportStudentGrade: state.reportStudentGrade };
      state.reading = poem.lines.map((_, index) => {
        const pair = previous.slice(index * 2, index * 2 + 2);
        if (!pair.every(result => result && Number.isFinite(result.total_score))) return null;
        const merged = mergeAssessments(pair);
        return { ...merged, words: merged.words.map(word => ({ ...word, lineIndex: index })) };
      });
      state.report = '';
      delete state.reportVersion;
      delete state.reportStudentGrade;
    }
    state.readingVersion = poem.readingVersion;
    changed = true;
  }
  if (poem.id === 5 && poem.pronunciationVersion === 'chang2-20260919' && state.pronunciationVersion !== poem.pronunciationVersion) {
    for (const result of Array.isArray(state.reading) ? state.reading : []) {
      for (const word of Array.isArray(result?.words) ? result.words : []) {
        if (['長', '长'].includes(word.c)) word.p = 'cháng';
      }
    }
    // Keep the historical report and all scores; regenerate advice against
    // the corrected course pronunciation instead of showing stale guidance.
    if (state.report) state.pronunciationReportArchive = {report:state.report,reportVersion:state.reportVersion,reportStudentGrade:state.reportStudentGrade};
    state.report = '';
    delete state.reportVersion;
    delete state.reportStudentGrade;
    state.pronunciationVersion = poem.pronunciationVersion;
    changed = true;
  }
  // school69e: 一/不 now carry their spoken tone (一行 yì, 不見 bú); results saved
  // earlier keep the old yī/bù, so bring them and their advice up to date.
  let sandhi = false;
  (Array.isArray(state.reading) ? state.reading : []).forEach((result, lineIndex) => {
    const line = poem.lines[lineIndex];
    if (!line || !Array.isArray(result?.words)) return;
    const chars = verseCharacters(line.text);
    for (const word of result.words) {
      if (!['一', '不'].includes(word.c)) continue;
      const at = Number.isInteger(word.i) && chars[word.i] === word.c ? word.i
        : chars.indexOf(word.c) === chars.lastIndexOf(word.c) ? chars.indexOf(word.c) : -1;
      if (at >= 0 && line.pinyin?.[at] && word.p !== line.pinyin[at]) { word.p = line.pinyin[at]; sandhi = true; }
    }
  });
  if (sandhi) {
    if (state.report) state.sandhiReportArchive = {report:state.report,reportVersion:state.reportVersion,reportStudentGrade:state.reportStudentGrade};
    state.report = '';
    delete state.reportVersion;
    delete state.reportStudentGrade;
    changed = true;
  }
  return changed;
}

// Server-issued history credit completes the poem milestone without creating
// an assessment result for the line that was previously rejected.
export function readingProgress(state, poem) {
  const scored = Array.isArray(state?.reading) ? state.reading.filter(Boolean).length : 0;
  const total = Array.isArray(poem?.lines) ? poem.lines.length : 0;
  const credited = poem?.id === 24 && state?.readingCredit === true && !state.reading?.[6];
  return {completed:credited ? total : Math.min(total,scored),total,credited};
}

export function handwritingMatch(candidates, target, simplified) {
  const values = candidates.filter(c => typeof c === 'string').map(c => c.trim());
  if (simplified && simplified !== target && values[0] === simplified) return 'simplified';
  if (values.slice(0,5).includes(target)) return 'correct';
  return 'incorrect';
}

export function createSyncQueue({read,write,send}) {
  let active = null;
  function flush() {
    if (active) return active;
    let drained = false;
    active=(async()=>{
      while (true) {
        try {
          const item=read()[0];
          if (!item) {drained=true;return;}
          const response=await send(item);
          if (!response.ok && response.status !== 422) return;
          const result=await response.json();
          // Old off-grade work can no longer be accepted by the school API.
          // Only its exact permanent rejection may unblock later valid work.
          const excluded = response.status === 422 && result.code === 'POEM_GRADE_FORBIDDEN' && result.retryable === false;
          if (!excluded && (!response.ok || result.ok !== true || !['db', 'blob'].includes(result.stored))) return;
          // Re-read after acknowledgement/rejection to retain new enqueues;
          // a failed durable removal leaves the original item for next time.
          if (write(read().filter(p => p.syncId !== item.syncId)) === false) return;
        } catch { return; }
      }
    })().finally(()=>{
      active=null;
      // An enqueue can run between the last empty read and this promise cleanup.
      if (drained && read().length) return flush();
    });
    return active;
  }
  return {add(item) {const pending=read();pending.push(item);write(pending);},flush};
}
