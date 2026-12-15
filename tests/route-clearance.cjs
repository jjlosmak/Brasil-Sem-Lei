'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../js/route-clearance.js'),'utf8'),c);
const clearance=vm.runInContext('RouteClearance',c);
for(const [dx,dz,a,b] of [[0,0,6.21,1.45],[170,-6000,2.05,.9],[-32,6020,3.1,1.15]]){
  const point=(x,z)=>({x:x+dx,z:z+dz});
  const actor={...point(0,0),h:Math.PI,a,b};
  const obstacle={...point(0,20),h:Math.PI,a:2.3,b:1.1,stationary:true};
  const plan=[point(0,33)],alt=[point(0,2),point(6,10),point(6,32)],road=(x,z)=>Math.abs(x-dx)<12&&z-dz>-10&&z-dz<46;
  const pick=(candidates,obstacles,roadCheck=road)=>clearance.choose(actor,plan,candidates,{road:roadCheck,obstacles});
  assert.equal(pick([{id:5,legal:true,points:alt}],[obstacle]).id,5);
  assert.equal(pick([{id:5,legal:false,points:alt}],[obstacle]).action,'wait');
  assert.equal(pick([{id:5,legal:true,points:alt}],[obstacle],(x,z)=>Math.abs(x-dx)<2).action,'wait');
  assert.equal(pick([{id:5,legal:true,points:alt}],[]).action,'keep');
  assert.equal(pick([{id:5,legal:true,points:alt}],[{...obstacle,stationary:false}]).action,'keep');
  assert.equal(pick([{id:5,legal:true,points:alt}],[{...obstacle,stationary:false,closing:true}]).id,5);
  assert.equal(pick([{id:5,legal:true,points:alt}],[obstacle,{...point(6,22),h:Math.PI,a:2.3,b:1.1}]).action,'wait');
}
console.log('RouteClearance: decision, legal graph entry, footprint, occupied alternatives, and reuse.');
