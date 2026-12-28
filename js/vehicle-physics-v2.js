'use strict';

// Planar bicycle model. SI units, -Z forward at heading zero.
const VEHICLE_V2_STEP = 1 / 120;
const VEHICLE_V2_MAX_STEPS = 6;
function vehicleV2Profile(mass, wheelbase, frontWeight, inertia, driveForce, brakeForce, steering, reverse) {
  return {
    front: wheelbase * (1 - frontWeight), rear: wheelbase * frontWeight,
    inverseWheelbase: 1 / wheelbase, inverseInertiaPerMass: mass / inertia,
    frontLoad: 9.81 * frontWeight, rearLoad: 9.81 * (1 - frontWeight),
    drive: driveForce / mass, brake: brakeForce / mass, steering, reverse,
  };
}

const VEHICLE_V2_PROFILES = Object.freeze({
  popular: vehicleV2Profile(950, 2.37, 0.57, 1450, 4465, 6840, 0.49, 7),
  fusca: vehicleV2Profile(800, 2.40, 0.44, 1250, 3280, 5800, 0.48, 7),
  ev: vehicleV2Profile(1800, 2.85, 0.52, 3200, 12600, 15000, 0.48, 8),
  bus: vehicleV2Profile(12000, 6.0, 0.42, 115000, 31200, 66000, 0.55, 5),
});

function supportsVehicleV2(type) {
  return Object.hasOwn(VEHICLE_V2_PROFILES, type);
}

// ===================== FÍSICA DO JOGO: o veículo que o jogador dirige =====================
// Mesma conta do laboratório, com peso, motor, freio e volante próprios de cada veículo do CATALOG
// e uma ajuda para quem dirige no teclado. Tudo que se ajusta na direção do jogador fica aqui.
const DIREÇÃO = {
  // Por família: freio (m/s²), giro máximo da roda (rad), peso na frente, entre-eixos (parte do comprimento) e ré (m/s).
  carro: {freio: 8.2, volante: .60, frente: .57, eixos: .60, re: 7},
  moto: {freio: 7.6, volante: .55, frente: .50, eixos: .64, re: 2.5},
  pesado: {freio: 5.6, volante: .68, frente: .42, eixos: .55, re: 5},
  // Motor (m/s²) = arranque + ganho × accel do CATALOG. Popular chega a 50 km/h em uns 4 s; esportivo, em 2 s.
  arranque: 1.2, ganho: 3.9,
  // Ajuda ao jogador
  curva: .95,       // parte da aderência que o volante todo virado usa: o carro não foge da curva
  alivio: 3.5,      // m/s² que o carro tira sozinho quando entra rápido demais na curva
  firmeza: 2.2,     // quanto a traseira volta para o lugar sozinha
  freioMotor: 1.6,  // m/s² ao soltar o acelerador
  freioDeMao: .42,  // aderência que sobra na traseira: é o que deixa derrapar de propósito
};
const perfisDoJogo = {};
function perfilDoJogador(car) {
  if (Object.hasOwn(perfisDoJogo, car.type)) return perfisDoJogo[car.type];
  const c = CATALOG[car.type] || CATALOG.sedan, tração = c.drive || DRIVE_DEFAULT[car.type] || 'fwd';
  const f = DIREÇÃO[tração === 'moto' ? 'moto' : tração === 'truck' ? 'pesado' : 'carro'];
  const L = car.parts?.L || CAR_SPECS[car.type]?.L || 4.5, W = CAR_SPECS[car.type]?.W || 1.8, massa = c.mass || 1300;
  const frente = f.frente - (f === DIREÇÃO.carro && tração === 'rwd' ? .07 : f === DIREÇÃO.carro && tração === 'awd' ? .04 : 0);
  const p = vehicleV2Profile(massa, L * f.eixos, frente, massa * (L * L + W * W) / 12,
    massa * (DIREÇÃO.arranque + DIREÇÃO.ganho * c.accel), massa * f.freio, f.volante, f.re);
  p.ajuda = true;
  p.estrada = tração === 'awd' || car.type === 'pickup';// sofre menos na terra
  return perfisDoJogo[car.type] = p;
}
function dirigirJogador(car, throttle, steering, handbrake, dt, boost) {
  const p = perfilDoJogador(car), dirt = ruaSurface(car.pos.x, car.pos.z) === 'terra';
  const chão = (dirt ? p.estrada ? .9 : .8 : 1) * (1 - .35 * wet);
  car.travado = false;
  return driveVehicleV2(car, throttle, steering, handbrake, dt, boost, chão * Math.min(1.25, car.gripMul || 1),
    dirt && !p.estrada, curMap === 'porto' && !indoor, p);
}

function resetVehicleV2(car) {
  car.physicsV2 = {
    remainder: 0, lateral: 0, yaw: 0, steer: car.steer || 0, angle: 0,
    speed: car.speed, heading: car.heading, x: car.pos.x, z: car.pos.z, grip: 1,
  };
  return car.physicsV2;
}

function vehicleV2Tick(car, s, p, throttle, steering, handbrake, boost, grip, topSpeed, porto) {
  const h = VEHICLE_V2_STEP;
  const previousSpeed = car.speed;
  const absSpeed = Math.abs(previousSpeed);
  const braking = throttle * previousSpeed < 0;
  const driving = !handbrake && !braking && throttle !== 0;
  const motor = p.ajuda ? 1 + .25 * (car.up?.engine || 0) : 1;
  const drive = p.drive * motor * (boost ? 1.55 : 1);
  const top = throttle < 0 ? p.reverse : topSpeed;
  let drag = 0.22 + (drive - 0.22) * (absSpeed / topSpeed) ** 2;
  // Bateria no fim ou entrada na terra baixam a velocidade máxima de uma vez: perde velocidade aos poucos.
  if (p.ajuda) drag = Math.min(drag, drive + 3);
  let u = previousSpeed;
  if (driving) {
    const power = Math.min(drive, grip * 9.81);
    const next = u + h * (throttle * power - Math.sign(u) * drag);
    const direction = Math.sign(throttle);
    u = direction * Math.max(0, direction * next);
    if (Math.abs(u) > top) u -= Math.sign(u) * Math.min(Math.abs(u) - top, 3 * h);
  } else {
    const service = braking ? Math.min(p.brake, 9.81 * grip) * Math.abs(throttle) : 0;
    const parking = handbrake ? 3.3 * grip : 0;
    const motorFreia = p.ajuda && throttle === 0 ? DIREÇÃO.freioMotor : 0;
    u = Math.sign(u) * Math.max(0, absSpeed - (service + parking + drag + motorFreia) * h);
  }

  // Soften steering at speed. A low-speed kinematic blend avoids division by near-zero slip speed.
  const rate = steering === 0 ? 13 : 7;
  s.steer += (steering - s.steer) * Math.min(1, rate * h);
  // Ajuda: soltou o volante, o carro para de girar na hora. No teclado não dá para desvirar aos poucos.
  const solto = p.ajuda && steering === 0 && !handbrake;
  if (solto || steering === 0 && Math.abs(s.steer) < 0.001) s.steer = 0;
  s.angle = p.steering * s.steer / (1 + 0.008 * u * u);
  let rearGrip = grip;
  if (p.ajuda) {
    // O volante vira até onde o pneu aguenta naquela velocidade; passou disso, o carro alivia sozinho.
    const wheelbase = 1 / p.inverseWheelbase, pedido = p.steering * s.steer;
    const limite = Math.atan(wheelbase * DIREÇÃO.curva * 9.81 * grip / Math.max(1, u * u)) + 0.02;
    s.angle = clamp(pedido, -limite, limite);
    const excesso = Math.abs(pedido) - limite;
    if (excesso > 0 && u > 6 && !handbrake) u -= DIREÇÃO.alivio * Math.min(1, excesso / 0.25) * h;
    if (handbrake) rearGrip = grip * DIREÇÃO.freioDeMao;
  }
  const tangent = Math.tan(s.angle);
  const speed = Math.abs(u);
  const dynamic = Math.min(1, Math.max(0, (speed - 2) / 3));
  let v = s.lateral;
  if (dynamic > 0) {
    const inverseSpeed = 1 / speed;
    const front = -clamp(38 * (v - p.front * s.yaw + u * tangent) * inverseSpeed,
      -p.frontLoad * grip, p.frontLoad * grip);
    const rear = -clamp(40 * (v + p.rear * s.yaw) * inverseSpeed,
      -p.rearLoad * rearGrip, p.rearLoad * rearGrip);
    v += (front + rear) * h * dynamic;
    s.yaw += (p.rear * rear - p.front * front) * p.inverseInertiaPerMass * h * dynamic;
  }
  if (dynamic < 1) {
    const kinematicYaw = u * tangent * p.inverseWheelbase;
    s.yaw += (kinematicYaw - s.yaw) * (1 - dynamic) * 14 * h;
    v += (-p.rear * kinematicYaw - v) * (1 - dynamic) * 15 * h;
  }
  if (p.ajuda && !handbrake) {
    // Traseira firme: aproxima giro e deslize do que o volante está pedindo.
    const firme = Math.min(1, DIREÇÃO.firmeza * h), giro = u * tangent * p.inverseWheelbase;
    if (Math.abs(s.yaw) > Math.abs(giro) || s.yaw * giro < 0) s.yaw += (giro - s.yaw) * firme;
    v -= v * firme;
    if (solto) s.yaw = 0;
  }
  if (speed < 0.05 && !driving) {
    u = v = s.yaw = 0;
  }

  // Re-express the world velocity in the rotated chassis frame without creating energy.
  s.yaw = clamp(s.yaw, -2.5, 2.5);
  const turn = s.yaw * h;
  const c = Math.cos(turn), sin = Math.sin(turn);
  const previousHeading = car.heading;
  car.heading = wrapAng(previousHeading + turn);
  car.speed = u * c - v * sin;
  s.lateral = clamp(u * sin + v * c, -10, 10);
  if (porto && (car.speed || s.lateral || turn)) {
    // Integra velocidade longitudinal/lateral na cidade exibida, não na grade
    // anterior à deformação. Assim a geometria não parece puxar o volante.
    const basis = baseDirecionalPorto(car.pos.x, car.pos.z);
    const yaw = rumoVisualPorto(basis, previousHeading) + turn;
    const sx = Math.sin(yaw), cz = Math.cos(yaw);
    const next = portoOrigem(basis.origin.x + (-sx * car.speed + cz * s.lateral) * h,
      basis.origin.z + (-cz * car.speed - sx * s.lateral) * h);
    const end = baseDirecionalPorto(next.x, next.z);
    car.pos.x = next.x;
    car.pos.z = next.z;
    car.heading = Math.atan2(end.zz * sx - end.xz * cz, end.xx * cz - end.zx * sx);
    return wrapAng(car.heading - previousHeading - turn);
  }
  const headingSin = Math.sin(car.heading), headingCos = Math.cos(car.heading);
  car.pos.x += (-headingSin * car.speed + headingCos * s.lateral) * h;
  car.pos.z += (-headingCos * car.speed - headingSin * s.lateral) * h;
  return 0;
}

function driveVehicleV2(car, throttle, steering, handbrake, dt, boost, surfaceGrip, dirt, porto = false, p = VEHICLE_V2_PROFILES[car.type]) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  if (!Number.isFinite(car.speed)) car.speed = 0;
  if (!Number.isFinite(car.heading)) car.heading = 0;
  if (!Number.isFinite(car.pos.x)) car.pos.x = 0;
  if (!Number.isFinite(car.pos.z)) car.pos.z = 0;
  let s = car.physicsV2;
  if (!s || car.heading !== s.heading || Math.abs(car.pos.x - s.x) + Math.abs(car.pos.z - s.z) > 2) {
    s = resetVehicleV2(car);
  } else if (car.speed !== s.speed) {
    // Existing contact/suspension code can change signed speed after the driver runs.
    const sameDirection = car.speed * s.speed > 0;
    s.lateral *= sameDirection ? Math.min(1, Math.abs(car.speed / s.speed)) : 0;
    if (!sameDirection) s.yaw = 0;
  }
  throttle = Number.isFinite(throttle) ? clamp(throttle, -1, 1) : 0;
  steering = Number.isFinite(steering) ? clamp(steering, -1, 1) : 0;
  s.grip = clamp(surfaceGrip, 0.2, 1.2);
  car.boosting = !!(boost && car.nitro > 0 && throttle > 0 && !handbrake && car.speed >= 0);
  const top = car.maxSpeed * (dirt ? 0.78 : 1) + (car.boosting ? 10 : 0);
  s.remainder = Math.min(s.remainder + dt, VEHICLE_V2_MAX_STEPS * VEHICLE_V2_STEP);
  let cameraCorrection = 0;
  for (let i = 0; i < VEHICLE_V2_MAX_STEPS && s.remainder + 1e-10 >= VEHICLE_V2_STEP; i++) {
    cameraCorrection += vehicleV2Tick(car, s, p, throttle, steering, handbrake, car.boosting, s.grip, top, porto);
    s.remainder = Math.max(0, s.remainder - VEHICLE_V2_STEP);
    if (car.boosting) {
      car.nitro = Math.max(0, car.nitro - VEHICLE_V2_STEP);
      if (car.nitro === 0) car.boosting = false;
    } else if (car.nitroMax > 0) car.nitro = Math.min(car.nitroMax, car.nitro + VEHICLE_V2_STEP * 0.12);
  }
  car.steer = s.angle / 0.45;
  car.turnRate = s.yaw;
  s.speed = car.speed;
  s.heading = car.heading;
  s.x = car.pos.x;
  s.z = car.pos.z;
  return cameraCorrection;
}

let laboratoryVehicleV2 = false;
let cityVehicleV2 = false;
function setCityVehiclePhysics(enabled) {
  if (!cityTrafficLabMode) return;
  const next = !!enabled;
  if (next === cityVehicleV2) return;
  cityVehicleV2 = next;
  if (player.car) {
    player.car.physicsV2 = null;
    player.car.steer = player.car.turnRate = 0;
  }
}
function cityVehiclePhysicsEnabled() { return cityVehicleV2; }
const driveVehicleLegacy = driveCar;
driveCar = function (car, throttle, steering, handbrake, dt, boost) {
  const urban = cityTrafficLabMode && cityVehicleV2 && curMap === 'porto' && !indoor && car.mode === 'player';
  if (labMode && (urban || (!cityTrafficLabMode && laboratoryVehicleV2)) &&
    car === player.car && !car.autopilot && supportsVehicleV2(car.type)) {
    const dirt = ruaSurface(car.pos.x, car.pos.z) === 'terra';
    return driveVehicleV2(car, throttle, steering, handbrake, dt, boost,
      (dirt ? 0.65 : 1) * (1 - 0.35 * wet) * car.gripMul, dirt, urban);
  } else if (!labMode && car === player.car && car.mode === 'player' && !car.autopilot && !uiMode && !car.dead) {
    return dirigirJogador(car, throttle, steering, handbrake, dt, boost);
  } else {
    if (car.physicsV2 && !labMode) car.physicsV2 = null;// estacionou ou outra pessoa assumiu: volta à física do trânsito
    return driveVehicleLegacy(car, throttle, steering, handbrake, dt, boost);
  }
};
