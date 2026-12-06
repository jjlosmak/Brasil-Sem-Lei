'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const script=name=>fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const root=vm.createContext({
  Map, player:{car:null}, vLen:v=>v.length, vHalfW:v=>v.width/2, RUAS_LOOP_STEPS:new Map(),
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
const junctionRoads=[
  road('curva','Chegada',[-42,0],[0,0],{oneway:true,width:12}),
  road('curva','Saída',[0,0],[0,42],{oneway:true,width:12}),
];
const paved={surfaceAt:p=>(p.x>=-44&&p.x<6&&Math.abs(p.z)<=6)||(p.z>=-6&&p.z<=44&&Math.abs(p.x)<=6)?0:null,obstacles:[]};
const turnGraph=api.build('curva',junctionRoads,paved);
const turnAPI=vm.runInContext('LaneNetwork',root), turn=turnGraph.connections[0];
assert(turn);
const fitted=turnAPI.roundedConnection(turnGraph,paved,turn,3);
assert(fitted&&fitted.edge.from===turn.from&&fitted.edge.to===turn.to&&fitted.edge.junction===turn.junction);
assert.equal(turnGraph.connections[0],turn);
assert(fitted.entry.length<turnGraph.lanes[0].length);
assert(fitted.exit.length<turnGraph.lanes[1].length);
assert.equal(turnAPI.roundedConnection(turnGraph,{...paved,obstacles:[{minX:-7,maxX:1,minZ:1,maxZ:7}]},turn,3),null);
assert.equal(turnAPI.roundedConnection(turnGraph,paved,{...turn},3),null);
assert.equal(turnAPI.roundedConnection(turnGraph,paved,turn,12),null);
const centered=turnAPI.roundedConnection(turnGraph,paved,turn,3,0);
assert.deepEqual(centered,fitted,'a chamada padrão permanece idêntica');
const inward=turnAPI.roundedConnection(turnGraph,paved,turn,3,-.4);
const outward=turnAPI.roundedConnection(turnGraph,paved,turn,3,.4);
assert(inward&&outward);
for(const biased of [inward,outward]){
  assert.deepEqual(biased.entry,fitted.entry);
  assert.deepEqual(biased.exit,fitted.exit);
  assert.deepEqual(biased.edge.points.slice(0,2),fitted.edge.points.slice(0,2));
  assert.deepEqual(biased.edge.points.slice(-2),fitted.edge.points.slice(-2));
}
const mid=Math.floor(fitted.edge.points.length/2),p=fitted.edge.points[mid];
assert(Math.hypot(inward.edge.points[mid].x-p.x,inward.edge.points[mid].z-p.z)>.35);
for(const k of ['x','z'])assert(Math.abs(inward.edge.points[mid][k]+outward.edge.points[mid][k]-2*p[k])<1e-9);
assert.equal(turnAPI.roundedConnection(turnGraph,paved,turn,3,-.61),null);
assert.equal(turnAPI.roundedConnection(turnGraph,paved,turn,3,NaN),null);
assert.equal(turnAPI.roundedConnection(turnGraph,{...paved,obstacles:[{minX:p.x-.1,maxX:p.x+.1,minZ:p.z-.1,maxZ:p.z+.1}]},turn,3,-.4),null);
assert.equal(turnGraph.connections[0],turn);

// Catálogo assinado por geometria e carroceria: ambos os formatos
// anteriores continuam válidos, e o deslocamento não ignora o validador.
const course=Array.from({length:8},()=>({}));
root.RUAS_LOOP_STEPS.set(course,[{start:0,turn:2,end:4,
  inArc:{road:junctionRoads[0],dir:1},outArc:{road:junctionRoads[1],dir:1}}]);
const vehicle={route:course,ri:1,type:'popular',length:3.72,width:2.1,
  mode:'route',driver:{},ruaLocal:true,speed:7};
const binding=api.binding(turnGraph,vehicle);
const key=api.qualificationKey(turnGraph,binding,vehicle);
assert(key);
const proof=record=>new Map([[key,record]]);
const admit=(record,actor=vehicle,w=paved,enabled=true)=>
  api.qualify(turnGraph,actor,proof(record),w,{enabled});
assert.equal(admit(null).binding.edge,turn);
assert.deepEqual(admit(3).binding.edge,fitted.edge);
assert.deepEqual(admit({trim:3,lateralOffset:-.4}).binding.edge,inward.edge);
assert.equal(admit(3,{...vehicle,width:2.11}),null);
assert.equal(admit(3,{...vehicle,type:'compact'}),null);
assert.equal(admit(3,vehicle,paved,false),null);
root.player.car=vehicle;
assert.equal(admit(3),null);
root.player.car=null;
for(const bad of [undefined,NaN,'3',[],{trim:3},{trim:'3',lateralOffset:0},
  {trim:3,lateralOffset:undefined},{trim:3,lateralOffset:null},{trim:3,lateralOffset:.61},
  {trim:9,lateralOffset:0},{trim:3,lateralOffset:0,extra:0}]) assert.equal(admit(bad),null);
const biasedPoint=inward.edge.points[mid];
assert.equal(admit({trim:3,lateralOffset:-.4},vehicle,{...paved,
  obstacles:[{minX:biasedPoint.x-.1,maxX:biasedPoint.x+.1,minZ:biasedPoint.z-.1,maxZ:biasedPoint.z+.1}]}),null);

console.log('Marco 7: rotas de três faixas, mão única, nível, bloqueio, pavimento e cidade isolada.');
