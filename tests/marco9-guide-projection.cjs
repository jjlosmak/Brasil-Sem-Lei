'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../js/marco9-ambient.js'),'utf8');
const route=[{x:1,z:0},{x:8,z:0},{x:8,z:8}];
const vehicle={pos:{x:.38,z:.15},heading:-Math.PI/2,speed:3,mode:'route',
  driver:true,ruaLocal:true,route,ri:0,parts:{L:5.3}};
const guide=[0,.4,.8,1.2,4.4,8].map(x=>({x,z:0,station:x}));
guide.push({x:8,z:1,station:9});
const call=(query,v,city='sertao',controlled=true)=>{
  let observed;
  const context={URLSearchParams,location:{search:query},labMode:false,wet:.65,
    myCar:null,player:{car:null,pos:{x:99,z:99}},indoor:false,Wc:{rain:.65},
    peds:[{pos:{x:5,z:-4},state:'walk',tgt:{x:5,z:4},speed:1.5}],
    RUAS_LOOP_STEPS:new Map([[route,[{inArc:{road:{map:city}}}]]]),regionOf:()=>city,
    lerp:(a,b,t)=>a+(b-a)*t,clamp:(x,min,max)=>Math.min(max,Math.max(min,x)),
    wrapAng:x=>Math.atan2(Math.sin(x),Math.cos(x)),
    Marco9PedestrianGap:{horizon:4.2,limit(segments){observed=segments;return 1;}},
    v,guide:controlled?guide:null};
  const result=vm.runInNewContext(source+';Marco9Ambient.pedestrianSpeed(v,3,guide,0,.38);',context);
  return {result,observed};
};
const {result,observed}=call('?marco9=campanha-completa',vehicle);
assert.equal(result,1);
assert(observed[0].coast&&observed[0].length===1.25,'Preserva o rumo real no instante de reação');
assert(observed[1].fx>.99&&Math.abs(observed[1].fz)<.05&&!observed[1].turn,
  'Um desvio lateral pequeno não vira uma falsa curva no próximo ponto');
assert(observed.some(s=>s.x>=4.4&&s.z===0),'O desvio desaparece após a região imediata');
assert(observed.some(s=>s.x===8&&s.fz>.99)&&observed.at(-1).x===8,
  'Mantém a curva verdadeira e termina na guia, sem fechar circuito artificial');
assert.equal(call('?marco9=campanha',vehicle).observed,undefined,'Prévia simples sem nova intervenção');
assert.equal(call('?marco9=campanha-completa',{...vehicle,owned:true}).observed,undefined,'Carro do jogador excluído');
assert.equal(call('?marco9=campanha-completa',vehicle,'porto',false).observed,undefined,
  'Não amplia a proteção para os atores nativos de Porto');
assert.equal(call('?marco9=campanha-completa',vehicle,'porto').result,1,'Posse qualificada de Porto protegida');
assert.equal(call('?marco9=campanha-completa',vehicle,'vila').result,1,'Posse qualificada de Vila protegida');
console.log('Guia: costura suave, curva real, horizonte finito e escopo opt-in.');
