'use strict';

// Geometria da carreta do jogo, usada apenas nos ensaios de trânsito.
const LaneTrailer = (() => {
  const profile = Object.freeze({ cruise: 2.8, brake: 1.25, throttle: .12, bend: .8 });
  const pose = (x, z, heading, offset) => ({
    x: x + Math.sin(heading) * offset, z: z + Math.cos(heading) * offset,
  });

  function body(vehicle, x = vehicle.pos.x, z = vehicle.pos.z, heading = vehicle.heading,
    yaw = vehicle.parts.trailerYaw) {
    const trailer = vehicle.parts.trailer;
    const len = trailer.userData.len, pivot = pose(x, z, heading, trailer.position.z);
    const trailerHeading = heading + yaw;
    const center = pose(pivot.x, pivot.z, trailerHeading, len / 2 - .8);
    return { ...center, heading: trailerHeading, halfLength: len / 2, halfWidth: 1.275 };
  }

  function points(box, interval = .6) {
    const count = Math.ceil(2 * box.halfLength / interval), result = [];
    for (let i = 0; i <= count; i++) {
      const center = pose(box.x, box.z, box.heading, -box.halfLength + i * 2 * box.halfLength / count);
      for (const side of [-box.halfWidth, 0, box.halfWidth]) {
        result.push({ x: center.x + Math.cos(box.heading) * side, z: center.z - Math.sin(box.heading) * side });
      }
    }
    return result;
  }

  function routeFits(vehicle, guide) {
    let start = 0, nearest = Infinity;
    for (let i = 0; i < guide.length; i++) {
      const d = Math.hypot(guide[i].x - vehicle.pos.x, guide[i].z - vehicle.pos.z);
      if (d < nearest) { start = i; nearest = d; }
    }
    if (start >= guide.length - 1 || points(body(vehicle)).some(p => !trafficRoad(p.x, p.z))) return false;
    let yaw = vehicle.parts.trailerYaw, heading = null;
    const len = vehicle.parts.trailer.userData.len * .7;
    for (let i = start; i < guide.length; i++) {
      const p = guide[i], a = guide[Math.max(0, i - 3)], b = guide[Math.min(guide.length - 1, i + 3)];
      const nextHeading = Math.atan2(a.x - b.x, a.z - b.z);
      if (heading === null) yaw = clamp(yaw - wrapAng(nextHeading - vehicle.heading), -1.1, 1.1);
      else {
        const ds = p.station - guide[i - 1].station;
        yaw = clamp(yaw - wrapAng(nextHeading - heading) - ds / len * Math.sin(yaw), -1.1, 1.1);
      }
      heading = nextHeading;
      if (points(body(vehicle, p.x, p.z, heading, yaw)).some(p => !trafficRoad(p.x, p.z))) return false;
    }
    return true;
  }

  function footprint(vehicle) {
    if (vehicle.type !== 'carreta' || !vehicle.parts?.trailer) return null;
    const box = body(vehicle);
    const middle = [];
    // Para ocupação de faixa, amostra o eixo ao longo do reboque. A
    // cobertura lateral completa fica na checagem de via e colisão.
    for (let i = -box.halfLength; i < box.halfLength; i += .75) middle.push(pose(box.x, box.z, box.heading, i));
    middle.push(pose(box.x, box.z, box.heading, box.halfLength));
    return middle;
  }

  function rearReach(vehicle) {
    return vehicle.type === 'carreta' && vehicle.parts?.trailer ?
      vehicle.parts.trailer.position.z + vehicle.parts.trailer.userData.len - .8 : vLen(vehicle) / 2;
  }

  function create(vehicle, network, ids, junction) {
    if (!footprint(vehicle)) return null;
    const guide = LaneDriving.create(vehicle, network, ids, profile.cruise, true, null, null, profile);
    if (!guide || !LaneDriving.routeFits(vehicle, guide.points, profile.bend) || !routeFits(vehicle, guide.points)) return null;
    return LaneDriving.create(vehicle, network, ids, profile.cruise, true, junction, null, profile);
  }

  return { body, points, create, footprint, rearReach, routeFits };
})();
