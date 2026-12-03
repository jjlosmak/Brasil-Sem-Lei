'use strict';

// Recuperação conservadora e exclusiva do laboratório urbano.
const LaneRecovery = (() => {
  function create({ blockedSeconds = 9, retrySeconds = 5 } = {}) {
    const entries = new Map();
    let relocalized = 0, diverted = 0;
    function update(v, { station, reason, speed, dt, suspected, eligible, allowDetour, reanchor, divert }) {
      if (!eligible) { entries.delete(v); return null; }
      if (![station, speed, dt].every(Number.isFinite) || dt <= 0) return null;
      let e = entries.get(v);
      if (!e) { e = { station, elapsed: 0, blocked: 0, attempts: 0, next: 0, changedRoute: false }; entries.set(v,e); }
      if (e.changedRoute) { e.station = station; e.changedRoute = false; }
      e.elapsed += dt;
      if (station - e.station >= 1.4) { e.station = station; e.blocked = 0; e.attempts = 0; }
      if (Math.abs(speed) >= .35) return null;
      if (reason) {
        if (reason !== 'exitStops' || !allowDetour) return null;
        e.blocked += dt;
        if (e.blocked + 1e-9 >= blockedSeconds && e.elapsed >= e.next && !e.diverted) {
          e.next = e.elapsed + retrySeconds;
          if (divert?.()) {
            e.blocked = 0; e.diverted = true; e.changedRoute = true; diverted++; return 'detour';
          }
        }
        return null;
      }
      if (!suspected || e.attempts >= 2 || e.elapsed < e.next) return null;
      e.next = e.elapsed + retrySeconds; e.attempts++;
      if (reanchor?.()) { relocalized++; return 'reanchor'; }
      return null;
    }
    const remove = v => entries.delete(v);
    return { update, remove, snapshot: () => ({ relocalized, diverted }) };
  }
  return { create };
})();
