'use strict';
// Every poem in the platform: the first six (poems.json), round two, 7-12
// (poems-preview.json), and round three, 13-24 (poems-round3.json, open only to
// the preview teachers for now; school-auth decides). Server checks and teacher
// tools read this list, and MAX_POEM_ID is the upper bound for every poem id check.
const poems=[...require('../../maanshan/poems.json').poems,...require('../../maanshan/poems-preview.json').poems,
  ...require('../../maanshan/poems-round3.json').poems.map(poem=>({...poem,preview:true,round:3}))];
const MAX_POEM_ID=Math.max(...poems.map(poem=>poem.id));
module.exports={poems,MAX_POEM_ID};
