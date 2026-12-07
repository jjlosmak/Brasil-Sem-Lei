'use strict';
// Auditoria estática de um recorte em cada cidade. Não usa renderizador ou física.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8');
const slice = (source, from, to) => {
  const start = source.indexOf(from), end = source.indexOf(to, start + from.length);
  if (start < 0 || end < 0) throw new Error('Âncora mudou; rever o recorte: ' + from);
  return source.slice(start, end);
};
const run = (code, env) => Function(...Object.keys(env), '"use strict";\n' + code)(...Object.values(env));
const close = (a, b) => Math.abs(a - b) < 1e-8;
const requireFixture = (ok, label) => { if (!ok) throw new Error('Amostra não disponível: ' + label); };
const result = {};

const porto = slice(read('world'), 'function loteLivreDaRuaPorto(', 'function addBuilding(');
const identity = (x,z) => ({x,z});
const common = {portoTraçado:identity, portoOrigem:identity, lerp:(a,b,t)=>a+(b-a)*t};
const inset = run(porto + '\nreturn loteLivreDaRuaPorto(0,0,10,10);', {...common, trafficRoad:x=>x<0.6});
const blocked = run(porto + '\nreturn loteLivreDaRuaPorto(0,0,10,10);', {...common, trafficRoad:()=>true});
requireFixture(inset.length===4 && blocked.length===4, 'lote retangular');
result.porto = {cenario:'via sintética, sem curvatura', loteComRecuo:inset, loteSemSolucao:blocked,
  gapConfirmado: blocked.every((x,i)=>x===[0,0,10,10][i]) && inset[0]>0};

const c = [], props = [];
const env = {favParts:[[]], worldBox:(...dims)=>dims, rnd:()=>0.99, MAT:{cornice:'cornice'},
  inst:(m,x,y,z,w,h,d)=>props.push({m,x,y,z,w,h,d}), colliders:c, vilaRects:[]};
const vila = slice(read('maps'), 'function vHouse(', 'function cHouse(');
run(vila + '\nvHouse(17,6033,8,10,2,0,0);', env);
const roof = props.find(v=>v.m==='cornice');
requireFixture(c.length===1 && roof, 'vHouse e cornija');
result.vila = {cenario:'casa de exemplo em fileira sul, não posição sorteada', paredeMinZ:c[0].minZ,
  cornijaMinZ:roof.z-roof.d/2, pistaBaseMaxZ:6026,
  ultrapassaParede:close(c[0].minZ-(roof.z-roof.d/2),.15),
  invadePistaBase:roof.z-roof.d/2<6026};

const house = [], signs = [], postColliders = []; let barVolume = false;
const sert = slice(read('sertao'), '// casario colonial', '// posto de gasolina');
run(sert, {O:-6000, g:{}, COLMATS:[1,2,3,4,5,6], M:()=>null, inst:()=>{},
  colliders:postColliders, aabb:(x,z,r)=>({x,z,r}),
  buildBarSertao:()=>{barVolume=true;}, cHouse:(x,z,w,d)=>house.push({x,z,w,d}), signPlane:(g,label,w,h,x,y,z)=>signs.push({label,w,x,z})});
const row = house.filter(v=>v.z===-5991);
requireFixture(row.length>0 && signs.length===(barVolume?1:2), 'casario sul e placas');
result.sertao = signs.map(s=>({placa:s.label,
  casaEmFrente:row.some(h=>Math.abs(h.x-s.x)<=h.w/2 && close(s.z,h.z-h.d/2-.03)),
  coberturaDaLargura:row.some(h=>Math.abs(h.x-s.x)+s.w/2<=h.w/2 && close(s.z,h.z-h.d/2-.03))}));
result.suportesIndependentes=postColliders;
result.barVolumeIndependente=barVolume;
console.log(JSON.stringify(result,null,2));
