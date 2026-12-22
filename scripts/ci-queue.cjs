'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const q=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/ci/fila.json'),'utf8'));
assert.equal(q.source,'https://github.com/jjlosmak/Brasil-Sem-Lei/issues/18');
const items=new Map(),states=new Set(['planned','review','blocked','passed']);
for(const i of q.items){
  assert.match(i.id,/^[A-Z][A-Z0-9-]+$/);assert(!items.has(i.id),'ID duplicado '+i.id);
  assert(states.has(i.status),'Estado inválido '+i.id);assert(Array.isArray(i.dependsOn)&&new Set(i.dependsOn).size===i.dependsOn.length);
  assert(i.owner&&i.gate);items.set(i.id,i);
}
const done=new Set(),visiting=new Set();
function visit(id){
  assert(items.has(id),'Dependência desconhecida '+id);
  assert(!visiting.has(id),'Ciclo '+id);if(done.has(id))return;
  visiting.add(id);for(const dep of items.get(id).dependsOn)visit(dep);
  visiting.delete(id);done.add(id);
}
for(const id of items.keys())visit(id);
for(const i of items.values()){
  const deps=i.dependsOn.filter(id=>items.get(id).status!=='passed');
  if(i.status==='passed')assert(!deps.length,'Gate aprovado antes das dependências '+i.id);
  console.log(i.id,i.status,deps.length?'depende: '+deps.join(', '):'independente/pronto para revisão',i.gate);
}
console.log('PASS fila estrutural (não certifica os estados informados)');
