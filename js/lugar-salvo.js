'use strict';
// ===================== CONTINUAR NO LUGAR ONDE SALVOU =====================
// saveGame guarda `lugar`. Ao continuar, startGame deixa o lugar pendente e o Lucas vai para lá no
// primeiro quadro, quando a marina, o sítio e a oficina já foram construídos.
// Sem lugar no save (salvamento antigo) ou se o ponto não serve mais, o Lucas começa em casa.
let lugarPendente = null;
const arredonda = n => Math.round(n * 100) / 100;

function retratoDoCarro(v) {
  return {x: arredonda(v.pos.x), z: arredonda(v.pos.z), h: arredonda(v.heading), type: v.type, color: v.color,
    livery: v.livery || null, up: Object.assign({}, v.up), hp: Math.round(v.hp), nitro: arredonda(v.nitro || 0),
    bat: v.ev ? Math.round(v.bat) : null, sitio: !!v.farmMachine};
}
function lugarAtual() {
  if (lugarPendente) return lugarPendente;// salvou antes de chegar lá
  if (player.boat || player.storyMotion) return null;// no mar não há onde ficar em pé: volta para casa
  const c = player.car, meu = myCar && !myCar.dead && vehicles.includes(myCar) ? myCar : null;
  // Passageiro de ônibus, VaiJá ou test-drive continua a pé, ali perto.
  const dirige = c && c.mode === 'player' && !c.autopilot && !c.rideCar && !c.testDrive && !c.dead && c.burn <= 0;
  const dentro = !c && indoor && INTERIORS[indoor] ? indoor : null;
  // A missão recomeça do início, então quem salvou dentro de um lugar dela continua na porta.
  const p = dentro ? indoorReturn : c ? c.pos : player.pos;
  if (!p || regionOf(p.x, p.z) !== curMap) return null;
  return {x: arredonda(p.x), z: arredonda(p.z), h: arredonda(dentro ? p.face || 0 : c ? c.heading : camYaw),
    hp: Math.round(player.hp), wanted,
    dentro: dentro && !mission ? {id: dentro, x: arredonda(player.pos.x), z: arredonda(player.pos.z), h: arredonda(camYaw)} : null,
    carro: dirige ? Object.assign(retratoDoCarro(c), {meu: c === meu}) : null,
    meuCarro: meu && meu !== c && regionOf(meu.pos.x, meu.pos.z) === curMap ? retratoDoCarro(meu) : null};
}

const pontoVálido = p => !!p && [p.x, p.z, p.h].every(Number.isFinite) && regionOf(p.x, p.z) === curMap;
function pontoLivre(x, z, raio, longeDosCarros, exceto) {
  const B = boundFor(x, z);
  if (B && (x < B.minX || x > B.maxX || z < B.minZ || z > B.maxZ)) return false;
  return !colliders.some(b => circleAABB(x, z, raio, b))
    && !vehicles.some(v => v !== exceto && Math.hypot(v.pos.x - x, v.pos.z - z) < longeDosCarros);
}
// O mesmo ponto ou o livre mais próximo: um prédio novo ou um carro parado pode estar ali agora.
function pontoPerto(p, raio, longeDosCarros, exceto, alcance = 12) {
  for (let r = 0; r <= alcance; r++) {
    const passos = r ? 8 + r * 2 : 1;
    for (let i = 0; i < passos; i++) {
      const a = i / passos * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (pontoLivre(x, z, raio, longeDosCarros, exceto)) return {x, z};
    }
  }
  return null;
}
function vagaDoCarro(p, v) {
  // Tenta no lugar e depois para a frente e para trás, sem sair da rua em que ele estava.
  const fx = -Math.sin(p.h), fz = -Math.cos(p.h), meio = (v.parts.L || 4.5) / 2 - .9;
  for (const d of [0, 3, -3, 6, -6, 9, -9, 12, -12, 18, -18, 24, -24]) {
    const x = p.x + fx * d, z = p.z + fz * d;
    if ([meio, 0, -meio].every(s => pontoLivre(x + fx * s, z + fz * s, 1.05, 4, v))) return {x, z};
  }
  return null;
}
function estacionarNoLugar(v, p) {
  const vaga = vagaDoCarro(p, v);
  if (!vaga) return false;
  v.pos.set(vaga.x, 0, vaga.z);
  v.heading = v.prevHeading = p.h; v.speed = 0; v.mode = 'parked'; v.driver = false;
  if (Number.isFinite(p.hp)) v.hp = clamp(p.hp, 1, v.maxHp);
  if (Number.isFinite(p.nitro)) v.nitro = clamp(p.nitro, 0, v.nitroMax);
  if (v.ev && Number.isFinite(p.bat)) v.bat = clamp(p.bat, 0, 100);
  return true;
}
function carroDoLugar(p) {
  if (!pontoVálido(p) || !Object.hasOwn(CATALOG, p.type)) return null;
  if (p.sitio) { if (farmState().owned) farmSpawnMachines(); return FV.veh[p.type] || null; }
  if (p.meu) return myCar;
  const v = spawnVehicle({x: p.x, z: p.z, heading: p.h, mode: 'parked', type: p.type,
    color: Number.isFinite(p.color) ? p.color : undefined, livery: p.livery || undefined, fixed: true});
  if (p.up && typeof p.up === 'object') { v.up = Object.assign(v.up, p.up); applyUpgrades(v); }
  return v;
}
function voltarAoLugar(l) {
  if (!l || typeof l !== 'object' || !pontoVálido(l)) return false;
  if (myCar && pontoVálido(l.meuCarro)) estacionarNoLugar(myCar, l.meuCarro);
  let v = l.carro ? carroDoLugar(l.carro) : null;
  if (v && !estacionarNoLugar(v, l.carro)) { if (!l.carro.meu && !l.carro.sitio) removeVehicle(v); v = null; }
  if (v) {
    const viatura = v.police; v.police = false;// sentar no carro que já era dele não é um roubo novo
    try { enterCar(v); } finally { v.police = viatura; }
    if (player.car) player.pos.copy(v.pos);
  }
  if (!player.car) {
    const p = pontoPerto(l, .4, 2.4);
    if (!p) return false;
    player.pos.set(p.x, groundY(p.x, p.z), p.z);
    player.group.rotation.set(0, l.h, 0); camYaw = l.h;
    const d = l.dentro, R = d && Object.hasOwn(INTERIORS, d.id) ? INTERIORS[d.id] : null;
    if (R) {
      indoor = d.id; indoorReturn = {x: p.x, z: p.z, face: l.h}; R.g.visible = true;
      const cabe = Math.hypot(d.x - R.spawn.x, d.z - R.spawn.z) < 30 && !colliders.some(b => circleAABB(d.x, d.z, .34, b));
      player.pos.set(cabe ? d.x : R.spawn.x, .15, cabe ? d.z : R.spawn.z);
      camYaw = cabe && Number.isFinite(d.h) ? d.h : 0; player.group.rotation.y = camYaw;
      if (d.id === 'marta_house') carregarDetalhesMarta(R);
    }
  }
  player.vel.set(0, 0, 0); player.onGround = true; camInit = false;
  if (Number.isFinite(l.hp)) player.hp = clamp(l.hp, 10, 100);
  if (Number.isInteger(l.wanted) && l.wanted > 0) {
    // Como no começo de uma perseguição: as viaturas chegam de longe e despistar leva 8 s a mais.
    wanted = Math.min(5, l.wanted); heat = 0; evade = -8; bustT = 0;
  }
  return true;
}
registrarSistema('lugar-salvo', () => {
  if (!lugarPendente) return;
  const l = lugarPendente; lugarPendente = null;
  voltarAoLugar(l);
});
