'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');

test('backend route labels distinguish Hong Kong, Guangzhou, and iad1 failover from browser RTT',async()=>{
  const {backendConnectionText}=await import('../maanshan/relay-status.mjs');
  const headers=values=>({get:name=>values[name]??null});
  assert.equal(backendConnectionText(headers({'X-Relay-Route':'hk','X-Relay-Port':'3101'}),1446),
    '平台後端：經香港中轉（端口 3101）；本次後台請求往返 1446 ms');
  assert.equal(backendConnectionText(headers({'X-Relay-Route':'gz','X-Relay-Port':'3100'}),32),
    '平台後端：經廣州直連；本次後台請求往返 32 ms');
  assert.equal(backendConnectionText(headers({'X-Relay-Hop':'iad1','X-Relay-Route':'gz','X-Relay-Port':'3100'}),999),
    '平台後端：本次請求經美國備援節點接手，後端廣州直連；本次後台請求往返 999 ms');
  assert.equal(backendConnectionText(headers({'X-Relay-Hop':'iad1'}),998),
    '平台後端：本次請求經美國備援節點接手；本次後台請求往返 998 ms');
  assert.equal(backendConnectionText(headers({'X-Relay-Route':'hk','X-Relay-Port':'3103'}),NaN),
    '平台後端：路線未能識別；本次後台請求往返時間未能量度');
  assert.equal(backendConnectionText(headers({}),-5),
    '平台後端：路線未能識別；本次後台請求往返 0 ms');
});
