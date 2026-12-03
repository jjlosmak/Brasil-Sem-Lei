'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const script=name=>fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const root=vm.createContext({
  lerp:(a,b,t)=>a+(b-a)*t,
  ruaFrame:(road,i)=>{
    const p=road.points[i],a=road.points[Math.max(0,i-1)],b=road.points[Math.min(road.points.length-1,i+1)];
    const l=Math.hypot(b.x-a.x,b.z-a.z);
    return {p,tx:(b.x-a.x)/l,tz:(b.z-a.z)/l};
  }
});
vm.runInContext(script('lane-network'),root);
vm.runInContext(script('lane-expansion'),root);
const api=vm.runInContext('LaneExpansion',root);
const road=(map,name,from,to,opts={})=>({map,name,from:String(from),to:String(to),width:8,kind:'asfalto', ...opts,
  points:[from,to].map(([x,z,y=0])=>({x,y,z}))});
const world={surfaceAt:(p,level)=>level==='bridge'?8:0,obstacles:[]};
const records=[
  road('nova','Entrada',[0,0],[30,0],{oneway:true}),
  road('nova','Rua de areia',[30,0],[60,0],{kind:'terra',oneway:true}),
  road('nova','Saída',[60,0],[90,0],{oneway:true,lanePolicy:{speedLimitKmh:35}}),
  road('nova','Ponte',[30,0,8],[60,0,8],{lanePolicy:{level:'bridge'},oneway:true}),
  road('nova','Fechada',[90,0],[110,0],{oneway:true,lanePolicy:{closed:true}}),
  road('outra','Via exterior',[0,0],[30,0],{oneway:true})
];
const graph=api.build('nova',records,world);
const lane=name=>graph.lanes.find(l=>graph.roads.find(r=>r.id===l.roadId)?.name===name);
const a=lane('Entrada'), b=lane('Rua de areia'), c=lane('Saída'), bridge=lane('Ponte');
const router=api.routes(graph);
assert.equal(graph.lanes.length,4);
assert.equal(b.speedLimitKmh,20);
assert.equal(c.speedLimitKmh,35);
assert.deepEqual(Array.from(router.find(a.id,c.id).laneIds),[a.id,b.id,c.id]);
assert.equal(router.find(a.id,c.id,'car',new Set([b.id])),null);
assert.equal(router.find(c.id,a.id),null,'mão única sem retorno inventado');
assert.equal(router.find(a.id,bridge.id),null,'níveis diferentes não se conectam');
assert.equal(router.find(a.id,c.id,'moto'),null,'categoria só entra se explícita no grafo');
const closed = api.build('nova',records,{...world,obstacles:[{minX:43,maxX:47,minZ:-2,maxZ:2}]});
assert(closed.issues.some(i=>i.reason==='obstáculo fixo na trajetória'));
assert.equal(api.routes(closed).find(a.id,c.id),null,'sem atravessar uma faixa recusada');
assert.equal(api.build('ausente',records,world).lanes.length,0);
console.log('Marco 7: rotas de três faixas, mão única, nível, bloqueio, pavimento e cidade isolada.');
