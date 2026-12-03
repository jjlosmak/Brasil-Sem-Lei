'use strict';

// Gestão experimental de uma junção da rede de faixas. Invocada apenas pelo piloto.
const LaneJunction = (() => {
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const stopMargin = 3.5;

  function create(network, junctionId, { signalState = null, priorityRoadIds = [], footprint = null, rearReach = v => vLen(v) / 2, emergencyVehicle = null, yieldToTraffic = null } = {}) {
    if (!network.junctions.some(junction => junction.id === junctionId)) return null;
    const entries = new Map(), priority = new Set(priorityRoadIds);
    let owner = null;
    const metrics = { signalStops: 0, priorityStops: 0, queueStops: 0, exitStops: 0, occupiedStops: 0, grants: 0 };
    if (emergencyVehicle) metrics.emergencyYields = 0;
    const stopAt = (vehicle, entry) => entry.crossing.entry - vLen(vehicle) / 2 - stopMargin;
    const signal = entry => signalState?.(entry.axis, entry.lane, entry.crossing);
    const eligible = v => vehicles.includes(v) && !v.dead && v.mode === 'route' &&
      v.ruaLocal && v.driver && v !== player.car;
    const closeEnough = (v, entry) => {
      const remaining = stopAt(v, entry) - entry.station;
      return remaining >= -1 && remaining <= 9;
    };

    function register(vehicle, crossings, points) {
      const crossing = crossings.find(item => item.junction === junctionId);
      if (!crossing) return;
      const lane = network.lanes.find(item => item.id === crossing.from);
      const dx = lane.points.at(-1).x - lane.points[0].x;
      const dz = lane.points.at(-1).z - lane.points[0].z;
      let nearest = points[0], best = Infinity;
      for (const point of points) {
        const d = distance(vehicle.pos, point);
        if (d < best) { best = d; nearest = point; }
      }
      entries.set(vehicle, { crossing, points, lane, station: nearest.station,
        axis: Math.abs(dx) > Math.abs(dz) ? 'EW' : 'NS' });
    }

    function pointAt(points, station) {
      let i = 0;
      while (i + 1 < points.length && points[i + 1].station < station) i++;
      const a = points[i], b = points[Math.min(i + 1, points.length - 1)];
      const t = b.station > a.station ? Math.max(0, Math.min(1, (station - a.station) / (b.station - a.station))) : 0;
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
    }

    // As estações são fixas para a vida da rota, não para a vida do
    // veículo. Guardar a amostra evita reprojetar milhares de pontos por
    // segundo; uma rota substituída pode ser coletada com seu cache.
    const zoneSamples = new WeakMap();
    function zonePoint(points, station) {
      let samples = zoneSamples.get(points);
      if (!samples) { samples = new Map(); zoneSamples.set(points, samples); }
      let p = samples.get(station);
      if (!p) { p = pointAt(points, station); samples.set(station, p); }
      return p;
    }

    function exitClear(vehicle, entry, ignore = null) {
      const { points, crossing } = entry;
      const reach = vLen(vehicle) / 2 + rearReach(vehicle) + 4;
      for (const other of vehicles) {
        if (other === vehicle || other === owner || other === ignore) continue;
        const parts = footprint?.(other) ?? [];
        const end = Math.min(points.at(-1).station, crossing.exit + reach + vLen(other) / 2);
        for (let station = crossing.exit + 1; station <= end; station += .5) {
          const point = zonePoint(points, station);
          if (distance(other.pos, point) < 2.2 || parts.some(p => distance(p, point) < 2.2)) return false;
        }
      }
      return true;
    }

    function crossingClear(vehicle, entry) {
      const { points, crossing } = entry;
      for (const other of vehicles) {
        if (other === vehicle) continue;
        const parts = footprint?.(other) ?? [];
        for (let station = crossing.entry; station <= crossing.exit; station += .5) {
          const point = zonePoint(points, station);
          if (distance(other.pos, point) < 2.5 || parts.some(p => distance(p, point) < 2.5)) return false;
        }
      }
      return true;
    }

    function frontInLane(vehicle, entry) {
      for (const [other, candidate] of entries) {
        if (other === vehicle || candidate.lane.id !== entry.lane.id || !eligible(other)) continue;
        const finishedCrossing = candidate.crossing.exit + rearReach(other) + 1;
        if (candidate.station > entry.station + .3 && candidate.station <= finishedCrossing) return true;
      }
      return false;
    }

    function allowed(vehicle, entry) {
      const state = signal(entry);
      if (state && state !== 'G') return 'signalStops';
      if (owner && owner !== vehicle) return 'occupiedStops';
      if (frontInLane(vehicle,entry)) return 'queueStops';
      // Atendimento só desempata uma reserva nova. Não abre o semáforo,
      // não toma uma reserva em uso e não pede passagem de longe.
      const emergency = emergencyVehicle?.(vehicle) && closeEnough(vehicle, entry);
      if (emergencyVehicle && !emergency && !owner) for (const [other, candidate] of entries) {
        if (other === vehicle || !emergencyVehicle(other) || !eligible(other) || !closeEnough(other, candidate)) continue;
        const otherState = signal(candidate);
        if (otherState && otherState !== 'G') continue;
        // Se o veículo da frente está na mesma faixa, ele precisa sair primeiro.
        if (entry.lane.id === candidate.lane.id && entry.station >= candidate.station) continue;
        if (crossingClear(other, candidate) && exitClear(other, candidate)) return 'emergencyYields';
      }
      // Sem sinal, veículos da via preferencial passam primeiro. Empates são
      // resolvidos pela distância à linha de retenção e pela ordem de registro.
      if (!state && !emergency) {
        const myPriority = priority.has(entry.lane.roadId);
        const myStop = entry.crossing.entry - vLen(vehicle) / 2 - stopMargin;
        for (const [other, candidate] of entries) {
          if (other === vehicle || !vehicles.includes(other) || other.dead) continue;
          const otherStop = candidate.crossing.entry - vLen(other) / 2 - stopMargin;
          const otherStation = candidate.station ?? 0;
          const remaining = otherStop - otherStation;
          if (remaining < -1 || remaining > 15) continue;
          const otherPriority = priority.has(candidate.lane.roadId);
          if (!exitClear(other, candidate, vehicle)) continue;
          if (otherPriority && !myPriority) return 'priorityStops';
          if (otherPriority === myPriority && remaining < myStop - (entry.station ?? 0) - .2) return 'priorityStops';
        }
      }
      if (!crossingClear(vehicle, entry)) return 'occupiedStops';
      if (!exitClear(vehicle, entry)) return 'exitStops';
      return null;
    }

    function speedLimit(vehicle, station, brake) {
      const entry = entries.get(vehicle);
      if (!entry) return Infinity;
      entry.hold = null;
      if (owner && (!vehicles.includes(owner) || owner.dead || owner === player.car || owner.mode !== 'route')) owner = null;
      entry.station = station;
      const { crossing } = entry;
      if (owner === vehicle && station > crossing.exit + rearReach(vehicle) + 1) owner = null;
      if (station > crossing.exit + rearReach(vehicle) + 1) return Infinity;
      const ahead = station + vLen(vehicle)/2 < crossing.entry;
      const mustYield = ahead && yieldToTraffic?.(vehicle);
      if (owner === vehicle && ahead &&
        (mustYield || frontInLane(vehicle,entry) || (emergencyVehicle?.(vehicle) && signal(entry) === 'R'))) owner = null;
      if (owner === vehicle) return Infinity;
      const stop = stopAt(vehicle, entry);
      if (station < stop - 26) return Infinity;
      const reason = mustYield ? 'priorityStops' : allowed(vehicle, entry);
      if (!reason) {
        if (station >= stop - 9 && owner !== vehicle) { owner = vehicle; metrics.grants++; }
        return Infinity;
      }
      if (station <= stop + .2) metrics[reason]++;
      entry.hold = reason;
      return Math.sqrt(2 * brake * Math.max(0, stop - station));
    }

    function unregister(vehicle) {
      entries.delete(vehicle);
      if (owner === vehicle) owner = null;
    }

    function canDivert(vehicle, crossings, points) {
      if (owner === vehicle) return false;
      const crossing = crossings.find(c => c.junction === junctionId);
      return !!crossing && crossingClear(vehicle, { crossing, points }) && exitClear(vehicle, { crossing, points });
    }

    return { register, unregister, speedLimit, footprint, metrics, canDivert, holdReason: v => entries.get(v)?.hold ?? null,
      get owner() { return owner; } };
  }

  return { create };
})();
