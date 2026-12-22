// QA-only: replay the deterministic lot generator, with and without reconciliation.
// No browser, save, or runtime changes. Native FPS is a separate gate.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),THREE=require('three');
const src=fs.readFileSync(path.join(__dirname,'../js/ladeira.js'),'utf8').split('// ---------- construção da malha ----------')[0];
function load(reconcile){
  const code=reconcile?src:src.replace(/\nladReconcileBalaoLots\(\);/,'');
  const c={THREE,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};vm.createContext(c);
  vm.runInContext(code,c);return {c,L:vm.runInContext('LAD',c)};
}
const before=load(false),after=load(true);
const json=o=>JSON.stringify(o),same=(a,b)=>assert.equal(json(a),json(b));
const A=before.L,B=after.L;assert.equal(A.houses.length,43);assert.equal(B.houses.length,43);assert.equal(B.balao.r,11);
for(const key of ['balao','stairs','mirante','trees','lamps','roads','segs'])same(A[key],B[key]);
const changes=[];
function conflict(env,h){
  env.c.h=h;return vm.runInContext(`(()=>{
    const c=Math.cos(h.ry),s=Math.sin(h.ry),nw=Math.ceil(h.w/.25),nd=Math.ceil(h.d/.25);
    for(let i=0;i<=nw;i++)for(let j=0;j<=nd;j++){
      const a=-h.hw+h.w*i/nw,b=-h.hd+h.d*j/nd,x=h.x+a*c+b*s,z=h.z-a*s+b*c,r=ladNear(x,z);
      if(r?.seg===LAD.balao&&r.d<LAD.HW+LAD.SW)return true;
    }return false;
  })()`,env.c);
}
for(let i=0;i<B.houses.length;i++){
  const a=A.houses[i],b=B.houses[i];
  if(json(a)!==json(b)){
    assert.ok(conflict(before,a),'unrelated lot changed');
    assert.ok(Math.hypot(b.x-a.x,b.z-a.z)>0&&Math.hypot(b.x-a.x,b.z-a.z)<=2);
    same([a.w,a.d,a.ry],[b.w,b.d,b.ry]);changes.push({i,shift:Math.hypot(b.x-a.x,b.z-a.z)});
    after.c.h=b;assert.ok(vm.runInContext('ladOBBHit(h.x,h.z,.1)',after.c),'updated collider index must contain lot');
  }
  assert.ok(!conflict(after,b),'lot still intersects the expanded turnaround');
}
assert.equal(changes.length,1);
console.log(JSON.stringify({lots:B.houses.length,moved:changes,radius:B.balao.r,unchanged:B.houses.length-changes.length}));
