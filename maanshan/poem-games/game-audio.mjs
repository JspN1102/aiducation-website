// The player handles failed loads and stalled playback. Its promise includes
// the entire reading, so a 15-second load timeout is too short for a poem.
// Guard only against a player that never answers. Allow for two sets of
// route retries (8 + 15 seconds each), a 20-second speech request and margin,
// then a second per character for the actual reading.
export async function playGameAudio(playAudio, target, signal) {
  if (signal.aborted) return null;
  const limit = 75000 + 1000 * (target?.text?.length || 0);
  let timer, cancel;
  const fallback = new Promise(resolve => {
    cancel = () => resolve(null);
    signal.addEventListener('abort', cancel, {once: true});
    timer = setTimeout(() => resolve(false), limit);
  });
  try {
    // Start in the tap handler to retain permission to play on mobile.
    return await Promise.race([playAudio?.(target), fallback]);
  } catch {
    return signal.aborted ? null : false;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
