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
  const drive = p.drive * (boost ? 1.55 : 1);
  const top = throttle < 0 ? p.reverse : topSpeed;
  const drag = 0.22 + (drive - 0.22) * (absSpeed / topSpeed) ** 2;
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
    u = Math.sign(u) * Math.max(0, absSpeed - (service + parking + drag) * h);
  }

  // Soften steering at speed. A low-speed kinematic blend avoids division by near-zero slip speed.
  const rate = steering === 0 ? 13 : 7;
  s.steer += (steering - s.steer) * Math.min(1, rate * h);
  if (steering === 0 && Math.abs(s.steer) < 0.001) s.steer = 0;
  s.angle = p.steering * s.steer / (1 + 0.008 * u * u);
  const tangent = Math.tan(s.angle);
  const speed = Math.abs(u);
  const dynamic = Math.min(1, Math.max(0, (speed - 2) / 3));
  let v = s.lateral;
  if (dynamic > 0) {
    const inverseSpeed = 1 / speed;
    const front = -clamp(38 * (v - p.front * s.yaw + u * tangent) * inverseSpeed,
      -p.frontLoad * grip, p.frontLoad * grip);
    const rear = -clamp(40 * (v + p.rear * s.yaw) * inverseSpeed,
      -p.rearLoad * grip, p.rearLoad * grip);
    v += (front + rear) * h * dynamic;
    s.yaw += (p.rear * rear - p.front * front) * p.inverseInertiaPerMass * h * dynamic;
  }
  if (dynamic < 1) {
    const kinematicYaw = u * tangent * p.inverseWheelbase;
    s.yaw += (kinematicYaw - s.yaw) * (1 - dynamic) * 14 * h;
    v += (-p.rear * kinematicYaw - v) * (1 - dynamic) * 15 * h;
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

function driveVehicleV2(car, throttle, steering, handbrake, dt, boost, surfaceGrip, dirt, porto = false) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  const p = VEHICLE_V2_PROFILES[car.type];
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
  } else {
    return driveVehicleLegacy(car, throttle, steering, handbrake, dt, boost);
  }
};
