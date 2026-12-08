'use strict';
const assert=require('node:assert/strict');
const {create}=require('../js/interaction-slot.js');
const player={id:'Lucas'},npc={id:'pedestre'},blocked={id:'outro pedestre'};
const pos=new Map([[player,'door'],[npc,'bench-approach'],[blocked,'out']]);
const seen=[];
const slot=create({
  atApproach:a=>pos.get(a)==='bench-approach',
  canExit:a=>{seen.push(a);return pos.get(blocked)!=='out';},
  atExit:a=>pos.get(a)==='out'
});
assert.equal(slot.phase,'free');
const first=slot.reserve(player);
assert.equal(slot.reserve(npc),null);
assert.equal(slot.enter(first),false,'porta não é a aproximação');
assert.equal(slot.requestExit(first),'cancelled');
assert.equal(slot.phase,'free');
const second=slot.reserve(npc);
assert.equal(slot.enter(first),false,'token antigo não pode usar novo dono');
assert.equal(slot.requestExit(first),'not-owner');
assert.equal(slot.enter(second),true);
assert.equal(slot.enter(second),false);
assert.equal(slot.requestExit(second),'blocked');
assert.equal(slot.phase,'waiting-exit');
assert.equal(slot.reserve(player),null);
assert.equal(slot.finishExit(second),false);
pos.set(blocked,'door');
assert.equal(slot.requestExit(second),'exiting');
assert.equal(slot.finishExit(second),false,'só animação/anúncio não solta a reserva');
pos.set(blocked,'out');
assert.equal(slot.requestExit(second),'blocked','saída reocupada durante a transição');
pos.set(npc,'out');
assert.equal(slot.finishExit(second),false);
pos.set(blocked,'door');
assert.equal(slot.requestExit(second),'exiting');
assert.equal(slot.finishExit(second),true);
const third=slot.reserve(player);
assert(third!==first);
assert.equal(slot.releaseRemoved(first),false,'callback de mapa antigo não libera outro uso');
assert.equal(slot.releaseRemoved(third),true);
assert.equal(slot.phase,'free');
assert(seen.every(a=>a===npc));
console.log('CV0-E3b: disputa, aproximação, cancelamento, saída bloqueada/reocupada, chegada real e descarte verificados.');
