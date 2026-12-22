'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const base=process.argv[2]||path.resolve(__dirname,'../../candidate'),root=path.resolve(__dirname,'..');
const code=(r,p)=>fs.readFileSync(path.join(r,'js',p),'utf8');
const extract=s=>s.slice(s.indexOf('resolveCar=function(v)'),s.indexOf('}};',s.indexOf('resolveCar=function(v)'))+3);
const circle=code(root,'vehicles.js').match(/function circleAABB[\s\S]*?function carCircles/)[0].replace('function carCircles','');
const live=extract(code(root,'vehicles9.js')),legacy=extract(code(base,'vehicles9.js'));
assert(live.includes('colliderCandidateIndices')&&legacy.includes('for(const b of colliders)'));
const setup=()=>{const c=vm.createContext({Math});vm.runInContext(`
const colliders=[],player={car:null},BOUND={minX:-400,maxX:400,minZ:-400,maxZ:400};
function boundFor(){return BOUND;}function clamp(v,a,b){return Math.max(a,Math.min(v,b));}
let shake=0,damage=0;
function damageCar(v,n){damage+=n;}function beep(){}function sparks(){}
function vehPts(v){const o=Math.max(.1,v.parts.L/2-.9),n=Math.max(2,Math.ceil(2*o/2)+1);
return Array.from({length:n},(_,i)=>({s:o-2*o*i/(n-1)}));}
var resolveCar;`+circle,c);return c;};
const a=setup(),b=setup();vm.runInContext(legacy,a);vm.runInContext(code(root,'collider-query.js')+'\n'+live,b);
let seed=20261222;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function box(x,z,w,h){return{minX:x-w,maxX:x+w,minZ:z-h,maxZ:z+h};}
const blocks=Array.from({length:1992},()=>box(random()*800-400,random()*800-400,random()*7+.2,random()*7+.2));
blocks.push(box(-5,0,15,0.4),box(16,0,1,20),box(10,0,8,2),box(30,30,21,21));
for(const c of [a,b]){c.blocks=blocks;vm.runInContext('colliders.push(...blocks)',c);}
function sameQuery(q){
  b.q=q;
  const result=vm.runInContext(`(()=>{const [x,z,rx,rz]=q;const expected=colliders.map((c,i)=>[c,i]).filter(([c])=>!(x<c.minX-rx||x>c.maxX+rx||z<c.minZ-rz||z>c.maxZ+rz)).map(([,i])=>i);
  const broad=colliderCandidateIndices(x,z,rx,rz),actual=broad.filter(i=>{const c=colliders[i];return !(x<c.minX-rx||x>c.maxX+rx||z<c.minZ-rz||z>c.maxZ+rz)});return {actual,expected,length:broad.length}})()`,b);
  assert.deepEqual(JSON.parse(JSON.stringify(result.actual)),JSON.parse(JSON.stringify(result.expected)));return result.length;
}
let count=0,checks=0;
for(let i=0;i<5000;i++){const q=[random()*800-400,random()*800-400,random()*15,random()*15];count+=sameQuery(q);checks++;}
for(const c of [a,b])vm.runInContext('colliders.splice(0,1,{minX:-1,maxX:1,minZ:-1,maxZ:1});colliders.push({minX:100,maxX:102,minZ:100,maxZ:102});colliders.pop()',c);
for(const q of [[0,0,2,2],[16,16,2,2],[-16,-16,2,2],[16,0,0,0],[0,0,900,900]])sameQuery(q);
for(let i=0;i<5000;i++){
  const v={pos:{x:random()*800-400,z:random()*800-400},heading:random()*7-3.5,speed:random()*30-15,parts:{L:random()*11+2}};
  for(const c of [a,b]){c.input=JSON.stringify(v);vm.runInContext('var v=JSON.parse(input);damage=0;resolveCar(v)',c);}
  assert.equal(vm.runInContext('JSON.stringify({v,damage})',a),vm.runInContext('JSON.stringify({v,damage})',b),'case '+i);
}
console.log(JSON.stringify({queries:checks+5,resolutions:5000,colliders:blocks.length,avgCandidates:count/checks,fullScan:blocks.length,exact:true}));
