'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require.resolve('../js/shops.js'),'utf8');
const start=src.indexOf('const SAVE_KEY='),end=src.indexOf('function saveGame(',start);
assert(start>=0&&end>start);
const slots=new Map(),key='bsl_demo_v1_save',campaign='santaesperanca_save_v1';
const localStorage={getItem:k=>slots.get(k)??null};
const load=demoMode=>vm.runInNewContext(src.slice(start,end)+'\nreadSaveSlot()',{
  demoMode,labMode:false,localStorage,STORY:Array(6),ST0:{},LIFE0:{}
});
const save=(story,demoFinished)=>JSON.stringify({story,map:story?'vila':'porto',st:{demoFinished}});
slots.set(campaign,save(12,true));
slots.set(key+'_backup',save(1));
for(const flag of [true,'false','true',1,0,null,{},[]]){
  slots.set(key,save(2,flag));
  const slot=load(true);
  assert.equal(slot.source,'backup');
  assert.equal(slot.data.story,1);
}
for(let i=0;i<6;i++)for(const flag of [undefined,false]){
  slots.set(key,save(i,flag));
  assert.equal(load(true).source,'primary');
}
for(const flag of [undefined,false,'true',true]){
  slots.set(key,save(6,flag));
  assert.equal(load(true).source,flag===true?'primary':'backup');
}
slots.delete(key+'_backup');
slots.set(key,save(2,true));
assert.equal(load(true).data,null);
assert.equal(load(false).data.story,12);
console.log('PASS demo save, backup e isolamento');
