'use strict';
// Every poem in the platform: the first six (poems.json), round two, 7-12
// (poems-preview.json), and round three, 13-24 (poems-round3.json; school-auth
// decides who sees which). Server checks and teacher tools read this list, and
// MAX_POEM_ID is the upper bound for every poem id check.
const poems=[...require('../../maanshan/poems.json').poems,...require('../../maanshan/poems-preview.json').poems,
  ...require('../../maanshan/poems-round3.json').poems.map(poem=>({...poem,preview:true,round:3}))];
const MAX_POEM_ID=Math.max(...poems.map(poem=>poem.id));
// Round three opened to every teacher and to each grade's pupils on 2026-11-16:
// 13-18 first (r3k), 19-24 that night (r3l).
const ROUND3_OPEN_IDS=Object.freeze([13,14,15,16,17,18,19,20,21,22,23,24]);
module.exports={poems,MAX_POEM_ID,ROUND3_OPEN_IDS};
