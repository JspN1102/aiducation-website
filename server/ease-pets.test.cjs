'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const picker=import('../maanshan/ease-pets.mjs');
const source=name=>fs.readFileSync(path.join(__dirname,'../maanshan',name),'utf8');

function portrait(){
  const pop={innerHTML:'rotating samples'};
  const entry={
    dataset:{},
    querySelector(selector){assert.equal(selector,'.pet-entry-pop');return pop;},
    setAttribute(key,value){this[key]=value;}
  };
  return {entry,pop};
}

test('round portrait opens the picker and the banner still opens the exhibition',()=>{
  const html=source('index.html');
  const app=source('app.js');
  assert.match(html,/<button\b[^>]*\bease-pet-entry\b[^>]*data-action="ease-choose"/);
  assert.match(app,/<button\b[^>]*\bease-pet-banner\b[^>]*data-action="ease-gallery"/);
});

test('a confirmed choice replaces the rotating samples with the corresponding atlas tile',async()=>{
  const {setEasePet}=await picker;
  const {entry,pop}=portrait();
  const tiles=[
    'dragon','monkey','springflower','duck','siming',
    'caiman','british','brownbear','rainbow','fire',
    'whitedeer','deer','crane','peacock','rabbit'
  ];
  for(const [index,id] of tiles.entries()){
    const title=setEasePet(entry,id);
    assert.ok(title);
    assert.equal(entry.dataset.chosen,id);
    assert.equal(entry['aria-label'],'選擇靈寵，目前是'+title);
    assert.equal(entry.title,entry['aria-label']);
    assert.deepEqual(pop.innerHTML.match(/data-pet-id="[^"]+"/g),['data-pet-id="'+id+'"']);
    assert.ok(pop.innerHTML.includes('background-position:'+index%5*25+'% '+Math.floor(index/5)*50+'%'));
    assert.ok(pop.innerHTML.includes('animation:none'));
  }
});

test('invalid, unavailable or missing stored choices leave the default portraits in place',async()=>{
  const {setEasePet}=await picker;
  const {entry,pop}=portrait();
  for(const value of [null,{},['deer'],'mystery','constructor','<img src=x>']){
    assert.equal(setEasePet(entry,value),undefined);
    assert.equal(pop.innerHTML,'rotating samples');
    assert.equal(entry.dataset.chosen,undefined);
  }
});
