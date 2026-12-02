'use strict';

// Adaptador experimental do ônibus para uma rota compatível da rede piloto.
const LaneBus = (() => {
  function compatible(vehicle, points) {
    const half = vLen(vehicle) / 2, width = vHalfW(vehicle);
    for (let i = 0; i < points.length; i++) {
      if (i >= 12 && i + 12 < points.length) {
        const before = points[i - 12], after = points[i + 12];
        const ax = points[i].x - before.x, az = points[i].z - before.z;
        const bx = after.x - points[i].x, bz = after.z - points[i].z;
        if (Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz)) > .8) return false;
      }
      const a = points[Math.max(0, i - 3)], b = points[Math.min(points.length - 1, i + 3)];
      const dx = b.x - a.x, dz = b.z - a.z, span = Math.hypot(dx, dz);
      if (span < .01) return false;
      const fx = dx / span, fz = dz / span;
      for (const along of [-half, 0, half]) for (const side of [-width, width]) {
        if (!trafficRoad(points[i].x + fx * along - fz * side,
          points[i].z + fz * along + fx * side)) return false;
      }
    }
    return true;
  }

  function create(vehicle, network, laneIds, junctionControl, { stopStation = null,
    dwellSeconds = BUS_DWELL } = {}) {
    if (vehicle.type !== 'bus') return null;
    const preview = LaneDriving.create(vehicle, network, laneIds, 3.5, true);
    if (!preview || !compatible(vehicle, preview.points)) return null;
    vehicle.bus ??= { state: 'drive', t: 0, board: [], alight: 0, pt: .8 };
    const service = {
      state: stopStation == null ? 'none' : 'approach', elapsed: 0,
      speedLimit(bus, station, dt, brake) {
        if (this.state === 'none' || this.state === 'departed') return Infinity;
        if (this.state === 'dwell') {
          this.elapsed += dt;
          bus.bus.t = Math.max(0, dwellSeconds - this.elapsed);
          if (this.elapsed >= dwellSeconds && !bus.bus.board.length && bus.bus.alight <= 0) {
            this.state = 'departed'; bus.bus.state = 'drive';
            return Infinity;
          }
          return 0;
        }
        if (station >= stopStation - .7 && bus.speed < .2) {
          this.state = 'dwell'; bus.bus.state = 'dwell'; bus.bus.t = dwellSeconds;
          return 0;
        }
        return Math.sqrt(2 * brake * Math.max(0, stopStation - station));
      },
    };
    const driver = LaneDriving.create(vehicle, network, laneIds, 3.5, true, junctionControl, service);
    return { points: driver.points, crossings: driver.crossings, service,
      step(dt) {
        const active = driver.step(dt);
        if (active && service.state === 'dwell') busPassengers(vehicle, dt);
        return active;
      } };
  }

  return { create, compatible };
})();
