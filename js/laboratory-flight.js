'use strict';

const LAB_FLIGHT_GRAVITY = 9.81;

function moveLaboratoryAirborne(car, dt) {
  const flight = car.labAirborne;
  car.pos.x += flight.vx * dt;
  car.pos.z += flight.vz * dt;
  player.pos.copy(car.pos);
}

function stepLaboratoryFlight(car, target, moving, dt) {
  if (labCurrentSector !== 'E' || dt <= 0) return false;
  const lastSupport = car.labLastSupport ?? target;
  const lastRate = car.labSupportRate ?? 0;
  const supportRate = moving ? clamp((target - lastSupport) / dt, -12, 12) : 0;
  car.labLastSupport = target;
  car.labSupportRate = supportRate;

  const {x, z} = car.pos;
  const atCrest = Math.abs(x) < 7 && z < -18.5 && z > -24;
  if (!atCrest) car.labLaunched = false;
  let flight = car.labAirborne;
  if (!flight && atCrest && !car.labLaunched && moving && car.speed > 11 &&
      lastRate > 1.5 && lastRate - supportRate > LAB_FLIGHT_GRAVITY * dt) {
    const side = car.physicsV2?.lateral ?? 0;
    const s = Math.sin(car.heading);
    const c = Math.cos(car.heading);
    flight = car.labAirborne = {
      vy: Math.min(lastRate, 5.5),
      vx: -s * car.speed + c * side, vz: -c * car.speed - s * side,
      time: 0,
    };
    car.labLaunched = true;
    car.sy = Math.max(car.sy ?? target, target);
  }
  if (!flight) return false;

  flight.time += dt;
  const nextY = car.sy + (flight.vy - LAB_FLIGHT_GRAVITY * dt / 2) * dt;
  flight.vy -= LAB_FLIGHT_GRAVITY * dt;
  if (flight.vy <= 0 && nextY <= target) {
    car.labLastAirTime = flight.time;
    car.labAirborne = null;
    car.sy = target;
    car.svy = Math.max(-1.4, flight.vy * 0.25);
    shake = Math.max(shake, clamp(-flight.vy * 0.045, 0, 0.30));
    return false;
  }

  car.sy = Math.max(nextY, target);
  car.svy = flight.vy;
  car.pos.y = car.sy;
  car.mesh.rotation.x += (Math.atan2(flight.vy, Math.max(1, car.speed)) * 0.55 - car.mesh.rotation.x) * Math.min(1, dt * 3);
  for (const wheel of car.roadWheels) wheel.pv.position.y = Math.max(wheel.roadRest - 0.10, wheel.pv.position.y - dt);
  return true;
}
