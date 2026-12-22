// The status request is made by this browser, but the relay headers describe
// the platform's backend route. Keep the two measurements labelled separately.
export function backendConnectionText(headers, rtt) {
  const route = headers?.get?.('X-Relay-Route');
  const port = headers?.get?.('X-Relay-Port') || '';
  const hop = headers?.get?.('X-Relay-Hop');
  const actualRoute = route === 'hk' && /^310[0-2]$/.test(port)
    ? `香港中轉（端口 ${port}）`
    : route === 'gz' && port === '3100'
      ? '廣州直連'
      : null;
  const backend = hop === 'iad1'
    ? `本次請求經美國備援節點接手${actualRoute ? `，後端${actualRoute}` : ''}`
    : actualRoute ? `經${actualRoute}` : '路線未能識別';
  const elapsed = Number.isFinite(rtt) ? Math.max(0, Math.round(rtt)) : null;
  return `平台後端：${backend}；本次後台請求往返${elapsed === null ? '時間未能量度' : ` ${elapsed} ms`}`;
}
