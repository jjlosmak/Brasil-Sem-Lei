'use strict';

// Marco 6: observa; não muda velocidade, posição, rota nem reserva.
const LaneStallMonitor = (() => {
  function create({ seconds = 8, minProgress = .65, minSpeed = .25 } = {}) {
    const states = new Map();
    let total = 0;
    function observe(vehicle, { station, remaining, reason, speed, dt, eligible = true }) {
      if (!eligible || ![station, remaining, speed, dt].every(Number.isFinite) || dt <= 0) {
        states.delete(vehicle);
        return false;
      }
      let state = states.get(vehicle);
      if (!state) {
        state = { anchor: station, waiting: 0, flagged: false };
        states.set(vehicle, state);
      }
      if (reason || remaining <= 2 || Math.abs(speed) >= minSpeed || station - state.anchor >= minProgress) {
        state.anchor = station; state.waiting = 0; state.flagged = false;
        return false;
      }
      state.waiting += dt;
      if (!state.flagged && state.waiting + 1e-9 >= seconds) {
        state.flagged = true; total++;
      }
      return state.flagged;
    }
    const remove = vehicle => states.delete(vehicle);
    return { observe, remove, snapshot: () => ({ active: [...states.values()].filter(s => s.flagged).length, total }) };
  }
  return { create };
})();
