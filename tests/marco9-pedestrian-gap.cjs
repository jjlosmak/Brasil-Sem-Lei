'use strict';
const assert=require('node:assert/strict');
const {limit}=require('../js/marco9-pedestrian-gap.js');
const road={x:0,z:0,fx:1,fz:0,at:0,length:25,turn:false};
const check=(samples,target=8,speed=8,segments=[road])=>limit(segments,samples,1.5,speed,target,4);
const person=(x,z,at)=>({x,z,at});
assert.equal(check([person(10,0,.3)]),8,'já passou quando o carro chega');
assert.equal(check([person(10,0,2.8)]),8,'traseira livre quando inicia a travessia');
assert(check([person(10,0,1)])<8,'chegadas simultâneas exigem frenar');
assert.equal(check([person(2,0,0)]),0,'obstáculo imediato tem precedência');
assert.equal(check([person(10,3,1)]),8,'fora da faixa de ocupação');
assert(check([person(10,0,2.8)],8,8,[{...road,turn:true}])<8,'a curva pode atrasar a liberação da traseira');
assert(check([person(4,0,1.4)],8,8,[{...road,length:5}])<8,
  'a traseira ainda pode ocupar a passagem depois da costura');
assert(check([person(8,0,2.5)],8,8,[{...road,x:6,at:6,time:3,length:19}])<8,
  'o tempo nos segmentos anteriores não desaparece');
assert(check([person(10,0,1)],4,9)<=4,'não acelera para passar antes');
assert.equal(check([],0,8),0,'respeita ordem de parar');
const tangent={...road,length:1.25,coast:true};
assert.equal(check([person(2,0,.2)],3.4,3.4,[tangent]),0,'tangente ainda protege a reação');
assert.equal(check([person(4.1,0,3.2)],3.4,3.4,[tangent]),3.4,
  'não supõe esterço congelado por mais de três segundos');
assert(check([person(4.1,0,3.2)],3.4,3.4,[{...road,time:2,turn:true}])<3.4,
  'a rota documentada continua sendo examinada no horizonte longo');
console.log('Marco 9: travessia antes, junto e depois; traseira, curva e ordem de parada.');
