const crypto = require('crypto');
const WebSocket = require('ws');
const {gunzipSync} = require('node:zlib');
const { assessmentReference, evaluationMode } = require('./_lib/soe-reference');
const {withSchoolLearning} = require('./_lib/school-learning.cjs');
const {FORMATS: AUDIO_FORMATS, MAX_INPUT_BYTES: MAX_COMPACT_BYTES, transcodeToWav} = require('./_lib/audio-transcode.cjs');

function sign(signStr, secretKey) {
  return crypto.createHmac('sha1', secretKey).update(signStr).digest('base64');
}

function encodeParam(v) {
  return encodeURIComponent(String(v));
}

function buildWsUrl(params, secretKey) {
  const appid = params.appid;
  const sortedKeys = Object.keys(params).filter(k => k !== 'appid').sort();

  const signStr = 'soe.cloud.tencent.com/soe/api/' + appid + '?' +
    sortedKeys.map(k => k + '=' + String(params[k])).join('&');
  const signature = sign(signStr, secretKey);

  const urlQuery = sortedKeys.map(k => k + '=' + encodeParam(params[k])).join('&');

  return {
    url: 'wss://soe.cloud.tencent.com/soe/api/' + appid + '?' + urlQuery + '&signature=' + encodeParam(signature),
    voiceId: params.voice_id
  };
}

module.exports = withSchoolLearning('reading', async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { audio, refText, audioFormat, audioCompression } = req.body || {};
  if (!audio || typeof refText !== 'string' || !refText) return res.status(400).json({ error: 'Missing audio or refText' });
  const evalMode = evaluationMode(refText);
  if (evalMode === null) return res.status(422).json({ error: 'Reference exceeds 120 Han characters', code: 'SOE_REJECTED', reason: 'text' });
  res.providerMetadata = {evalMode};
  const started = performance.now();
  let audioBuf;
  try {
    if (typeof audio !== 'string' || audio.length > 4 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) throw new Error('Invalid audio');
    audioBuf = Buffer.from(audio, 'base64');
    if (audioFormat != null) {
      // The browser's own compact recording; decoded below to the same PCM WAV.
      if (typeof audioFormat !== 'string' || !AUDIO_FORMATS[audioFormat] || audioCompression != null || audioBuf.length > MAX_COMPACT_BYTES) throw new Error('Invalid audio');
    } else if (audioCompression === 'gzip') audioBuf = gunzipSync(audioBuf, {maxOutputLength: 3 * 1024 * 1024});
    else if (audioCompression != null) throw new Error('Unsupported audio compression');
    if (!audioBuf.length || audioBuf.length > 3 * 1024 * 1024) throw new Error('Invalid audio');
  } catch { return res.status(400).json({error: 'Invalid audio encoding'}); }
  if (audioFormat != null) {
    try { audioBuf = await transcodeToWav(audioBuf, audioFormat); }
    catch (error) {
      // Nothing has been scored yet. The browser keeps the recording and sends
      // it again as plain PCM, so this is not a learning outcome and is written
      // directly instead of through the research wrapper.
      res.status(422);res.setHeader('Content-Type', 'application/json; charset=utf-8');res.setHeader('Cache-Control', 'private, no-store');
      return res.end(JSON.stringify({error: 'Audio transcode failed', code: 'AUDIO_TRANSCODE_FAILED', reason: error?.code || 'TRANSCODE_FAILED'}));
    }
  }
  const prepared = performance.now();
  // Server-only research detail for the learning wrapper (res.researchExtras is never serialised).
  const audioPath = audioFormat != null ? audioFormat : audioCompression === 'gzip' ? 'pcm-gzip' : 'pcm';
  let audioMs = null;
  try { if (audioBuf.length > 44 && audioBuf.toString('ascii', 0, 4) === 'RIFF' && audioBuf.toString('ascii', 8, 12) === 'WAVE') { const channels = audioBuf.readUInt16LE(22), rate = audioBuf.readUInt32LE(24), bits = audioBuf.readUInt16LE(34); if (channels > 0 && rate > 0 && bits > 0) audioMs = Math.min(600000, Math.round((audioBuf.length - 44) / (rate * channels * bits / 8) * 1000)); } } catch (_) { audioMs = null; }

  const secretId = process.env.TENCENT_SECRET_ID;
  const secretKey = process.env.TENCENT_SECRET_KEY;
  const appId = process.env.TENCENT_APP_ID;
  if (!secretId || !secretKey || !appId) {
    return res.status(500).json({ error: 'API credentials not configured' });
  }

  const now = Math.floor(Date.now() / 1000);
  const voiceId = crypto.randomUUID();
  const ref = assessmentReference(refText);
  const setExtras = (service, rawWords) => { try { res.researchExtras = {service: {audioPath, textMode: ref.text_mode, ...(audioMs != null ? {audioMs} : {}), ...service}, ...(rawWords ? {rawWords} : {})}; } catch (_) {} };

  const params = {
    appid: appId,
    eval_mode: evalMode,
    expired: now + 86400,
    nonce: String(now),
    rec_mode: 1,
    ...ref,
    score_coeff: 1.5,
    secretid: secretId,
    sentence_info_enabled: 0,
    server_engine_type: '16k_zh',
    timestamp: String(now),
    voice_format: 1,
    voice_id: voiceId
  };

  const { url } = buildWsUrl(params, secretKey);

  return new Promise((resolve) => {
    let result = null, connected = null;
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { ws.terminate(); } catch (_) {}
        setExtras({prepareMs: Math.round(prepared - started)});
        res.status(504).json({ error: 'Evaluation timeout' });
        resolve();
      }
    }, 20000);

    const ws = new WebSocket(url, {handshakeTimeout: 8000, perMessageDeflate: false});

    function finishResult() {
      if (settled) return;
      settled = true;clearTimeout(timeout);
      const completed = performance.now();
      res.setHeader('Server-Timing', `audio_prepare;dur=${(prepared-started).toFixed(1)}, soe_connect;dur=${((connected||completed)-prepared).toFixed(1)}, soe_score;dur=${(completed-(connected||prepared)).toFixed(1)}, soe_total;dur=${(completed-started).toFixed(1)}`);
      setExtras({prepareMs: Math.round(prepared - started), connectMs: Math.round((connected || completed) - prepared), scoreMs: Math.round(completed - (connected || prepared))}, result?.result ? (result.result.words || result.result.Words) : null);
      if (result?.result) res.status(200).json(mapResult(result.result));
      else res.status(502).json({error: 'No final result received'});
      // The final scores are already complete. A slow peer close must not keep
      // the learner waiting or make the final response time out.
      ws.close();
      const closing = setTimeout(() => { try { ws.terminate(); } catch (_) {} }, 1000);
      closing.unref?.();ws.once('close', () => clearTimeout(closing));
      resolve();
    }

    ws.on('open', () => {
      connected = performance.now();
      ws.send(audioBuf);
      ws.send(JSON.stringify({ type: 'end' }));
    });

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.code !== 0) {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            setExtras({prepareMs: Math.round(prepared - started), ...(Number.isInteger(msg.code) ? {providerCode: msg.code} : {})});
            const reason = rejection(msg.code);
            // A refusal of this line or audio: 422 is not resent and an older page still shows its retry text.
            if (reason) res.status(422).json({ error: msg.message, code: 'SOE_REJECTED', reason, providerCode: msg.code });
            else res.status(502).json({ error: msg.message, code: msg.code });
            ws.close();
            resolve();
          }
          return;
        }
        if (msg.final === 1) {
          if (msg.result) result = msg;
          finishResult();
        } else if (msg.result) {
          result = msg;
        }
      } catch (_) {}
    });

    ws.on('close', () => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        setExtras({prepareMs: Math.round(prepared - started)});
        res.status(502).json({ error: 'No final result received' });
        resolve();
      }
    });

    ws.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        setExtras({prepareMs: Math.round(prepared - started)});
        res.status(502).json({ error: err.message || 'WebSocket error' });
        resolve();
      }
    });
  });
});

// Tencent SOE refusals that no resend of the same line and audio can change:
// 4103 RefTextOOV, 4104 reference text too long, 4007 audio decode failed,
// other 41xx evaluation errors. Account, concurrency, upload-timeout and server
// codes (4001-4006, 4008+, 5xxx) stay 502 and are resent as before.
function rejection(code) {
  if (code === 4103 || code === 4104) return 'text';
  if (code === 4007) return 'audio';
  return Number.isInteger(code) && code >= 4100 && code < 4200 ? 'other' : null;
}

function mapResult(r) {
  return {
    PronAccuracy: r.pron_accuracy ?? r.PronAccuracy ?? null,
    PronFluency: r.pron_fluency ?? r.PronFluency ?? null,
    PronCompletion: r.pron_completion ?? r.PronCompletion ?? null,
    SuggestedScore: r.suggested_score ?? r.SuggestedScore ?? null,
    // MatchTag: 0 matched, 1 inserted (not in the reference), 2 missing,
    // 3 misread, 4 not in the lexicon.
    Words: (r.words || r.Words || []).map(w => ({
      Word: w.word || w.Word || '',
      PronAccuracy: w.pron_accuracy ?? w.PronAccuracy ?? null,
      PronFluency: w.pron_fluency ?? w.PronFluency ?? null,
      MatchTag: w.match_tag ?? w.MatchTag ?? 0,
      MemBeginTime: w.begin_time ?? w.mem_begin_time ?? w.MemBeginTime ?? 0,
      MemEndTime: w.end_time ?? w.mem_end_time ?? w.MemEndTime ?? 0,
      PhoneInfos: (w.phone_infos || w.PhoneInfos || []).map(p => ({
        Phone: p.phone || p.Phone || '',
        PronAccuracy: p.pron_accuracy ?? p.PronAccuracy ?? null
      }))
    }))
  };
}
