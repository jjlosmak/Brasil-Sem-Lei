'use strict';

// Adaptador experimental do ônibus para uma rota compatível da rede piloto.
const LaneBus = (() => {
  const compatible = LaneDriving.routeFits;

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
    return { points: driver.points, crossings: driver.crossings, telemetry: driver.telemetry, service, reanchor: driver.reanchor,
      step(dt) {
        const active = driver.step(dt);
        if (active && service.state === 'dwell') busPassengers(vehicle, dt);
        return active;
      } };
  }

  return { create, compatible };
})();
