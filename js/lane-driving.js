'use strict';

// Controle experimental invocado pelo ensaio individual.
const LaneDriving = (() => {
  const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const comfortableBrake = 2;
  const lateralAcceleration = 2;

  // Política do piloto, não muda o atrito da física. A margem adicional
  // é para a direção mais lenta no molhado; no seco, o perfil é idêntico.
  const weatherScale = moisture => 1 - .5 * clamp(Number.isFinite(moisture) ? moisture : 1, 0, 1);

  function buildRoute(network, laneIds, cruiseSpeed) {
    const lanes = laneIds.map(id => network.lanes.find(lane => lane.id === id && lane.allowed.includes('car')));
    if (!lanes.length || lanes.some(lane => !lane)) return null;
    const points = [], crossings = [];
    function append(item, speedLimit) {
      for (const point of item.points) {
        const previous = points.at(-1), step = previous ? distance(previous, point) : 0;
        if (previous && step < 1e-6) {
          previous.speed = Math.min(previous.speed, speedLimit);
          continue;
        }
        points.push({ ...point, station: (previous?.station ?? 0) + step, speed: speedLimit });
      }
    }
    const limit = lane => Math.min(cruiseSpeed, lane.speedLimitKmh / 3.6);
    append(lanes[0], limit(lanes[0]));
    for (let i = 1; i < lanes.length; i++) {
      const a = lanes[i - 1], b = lanes[i];
      const connection = network.connections.find(link => link.from === a.id && link.to === b.id && link.allowed.includes('car'));
      if (!connection) return null;
      const entry = points.at(-1).station;
      append(connection, Math.min(limit(a), limit(b)));
      crossings.push({ junction: connection.junction, from: a.id, to: b.id,
        entry, exit: points.at(-1).station });
      append(b, limit(b));
    }
    return { points, crossings };
  }

  function pointAt(points, station) {
    const end = points.at(-1).station;
    let low = 0, high = points.length - 1;
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (points[middle].station <= station) low = middle;
      else high = middle;
    }
    const a = points[low], b = points[high];
    // Mantém a tangente de saída durante os últimos metros de frenagem.
    const t = (station - a.station) / (b.station - a.station);
    const speed = station <= end ? lerp(a.speed, b.speed, t) : 0;
    return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), speed };
  }

  function planSpeeds(points, brake = comfortableBrake) {
    const end = points.at(-1);
    const curveWindow = 1.8;
    for (const p of points) {
      const enter = pointAt(points, Math.max(0, p.station - curveWindow));
      const leave = pointAt(points, Math.min(end.station, p.station + curveWindow));
      const ax = p.x - enter.x, az = p.z - enter.z;
      const bx = leave.x - p.x, bz = leave.z - p.z;
      const angle = Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
      const bend = angle / curveWindow;
      if (bend > .001) p.speed = Math.min(p.speed, Math.sqrt(lateralAcceleration / bend));
    }
    end.speed = 0;
    for (let i = points.length - 2; i >= 0; i--) {
      const a = points[i], b = points[i + 1];
      a.speed = Math.min(a.speed, Math.sqrt(b.speed ** 2 + 2 * brake * (b.station - a.station)));
    }
  }

  function project(points, position, index) {
    let bestDistance = Infinity, bestIndex = index, station;
    const limit = points[index].station + 12;
    for (let i = Math.max(0, index - 3); i + 1 < points.length && points[i].station <= limit; i++) {
      const a = points[i], b = points[i + 1];
      const dx = b.x - a.x, dz = b.z - a.z;
      const t = ruaProject(position.x, position.z, a, dx, dz, dx * dx + dz * dz);
      const offset = Math.hypot(position.x - (a.x + dx * t), position.z - (a.z + dz * t));
      if (offset < bestDistance) {
        bestDistance = offset;
        bestIndex = i;
        station = lerp(a.station, b.station, t);
      }
    }
    return { index: bestIndex, station };
  }

  // A tangente do carro aponta para fora da faixa durante uma curva.
  // Só filtre a distância longitudinal se a carroceria do outro carro
  // não chega à guia à frente. A checagem de pedestres continua intacta.
  function occupiesGuide(other, points, index, station, carWidth) {
    const fx=-Math.sin(other.heading), fz=-Math.cos(other.heading);
    const reach=vLen(other)/2+carWidth+.3, width=vHalfW(other)+carWidth+.3;
    for (let i=Math.max(0,index-1);i<points.length && points[i].station<=station+20;i++) {
      const p=points[i];
      if(p.station<station-.8)continue;
      const x=p.x-other.pos.x,z=p.z-other.pos.z;
      if(Math.abs(x*fx+z*fz)<reach && Math.abs(x*fz-z*fx)<width) return true;
    }
    return false;
  }

  function routeFits(vehicle, points, maxBend = .8, detail = null) {
    const half = vLen(vehicle) / 2, width = vHalfW(vehicle);
    const reject=(reason,pose,extra)=>{
      if(detail)Object.assign(detail,{reason,station:pose.station,x:pose.x,z:pose.z,...extra});
      return false;
    };
    for (let i = 0; i < points.length; i++) {
      if (i >= 12 && i + 12 < points.length) {
        const before = points[i - 12], after = points[i + 12];
        const ax = points[i].x - before.x, az = points[i].z - before.z;
        const bx = after.x - points[i].x, bz = after.z - points[i].z;
        const angle=Math.abs(Math.atan2(ax*bz-az*bx,ax*bx+az*bz));
        if(angle>maxBend)return reject('curvatura',points[i],{angle,maxBend});
      }
      const a = points[Math.max(0, i - 3)], b = points[Math.min(points.length - 1, i + 3)];
      const dx = b.x - a.x, dz = b.z - a.z, span = Math.hypot(dx, dz);
      if(span<.01)return reject('direção',points[i]);
      const fx = dx / span, fz = dz / span;
      for (const along of [-half, 0, half]) for (const side of [-width, width]) {
        const x=points[i].x+fx*along-fz*side,z=points[i].z+fz*along+fx*side;
        if(!trafficRoad(x,z))return reject('carroceria',points[i],{probeX:x,probeZ:z});
      }
    }
    return true;
  }

  function create(vehicle, network, laneIds, cruiseSpeed = 7.6, traffic = false, junctionControl = null,
    serviceControl = null, pilotProfile = null) {
    const canControl = () => vehicle !== player.car && vehicle.mode === 'route' && vehicle.driver && vehicle.ruaLocal && !vehicle.dead;
    if (!canControl()) return null;
    const isBus = vehicle.type === 'bus';
    const dryBrake = pilotProfile?.brake ?? (isBus ? 1.35 : comfortableBrake);
    const route = buildRoute(network, laneIds, isBus ? Math.min(3.5, cruiseSpeed) : cruiseSpeed);
    if (!route || route.points.length < 2) return null;
    const { points, crossings } = route;
    planSpeeds(points, dryBrake);
    if (junctionControl) junctionControl.register(vehicle, crossings, points);
    let index = 0, nearest = Infinity;
    for (let i = 0; i < points.length - 1; i++) {
      const d = distance(vehicle.pos, points[i]);
      if (d < nearest) { nearest = d; index = i; }
    }
    const end = points.at(-1).station;
    const telemetry = { station: 0, remaining: end, reason: null };

    return {
      points, crossings, telemetry,
      reanchor() {
        if (!canControl()) return false;
        let best = Infinity, selected = null;
        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i], b = points[i + 1], dx = b.x - a.x, dz = b.z - a.z;
          const t = ruaProject(vehicle.pos.x, vehicle.pos.z, a, dx, dz, dx * dx + dz * dz);
          const offset = distance(vehicle.pos, { x: a.x + dx*t, z: a.z + dz*t });
          if (offset > 2.5 || offset >= best ||
            Math.abs(wrapAng(Math.atan2(-dx,-dz) - vehicle.heading)) > 1.05) continue;
          best = offset; selected = i;
        }
        if (selected === null) return false;
        index = selected; return true;
      },
      step(dt) {
        if (!canControl()) return false;
        // Reduz o plano inteiro (curva e rampa de frenagem) sem refazer
        // a malha ou recalcular o perfil a cada mudança de clima.
        const scale = pilotProfile?.adaptiveWeather ? weatherScale(wet) : 1;
        const brake = dryBrake * scale;
        const at = project(points, vehicle.pos, index);
        index = at.index;
        const target = pointAt(points, at.station + clamp(2.1 + vehicle.speed * .23, 2.1, 4));
        const error = wrapAng(Math.atan2(vehicle.pos.x - target.x, vehicle.pos.z - target.z) - vehicle.heading);
        const curvature = 2 * Math.sin(error) / Math.max(1, distance(vehicle.pos, target));
        const steer = clamp(curvature * (2.8 + .21 * vehicle.speed), -1, 1);
        const inStopZone = end - at.station <= .24;
        let reason = inStopZone ? 'destino' : null;
        let speed = inStopZone ? 0 : Math.min(terrBumpAhead(vehicle), pointAt(points, at.station + .12).speed * Math.sqrt(scale));
        if (traffic) {
          const filter = pilotProfile?.queueOnGuide ?
            other=>occupiesGuide(other,points,index,at.station,vHalfW(vehicle)) : null;
          let gap = trafficGap(vehicle, false, vehicle.heading, filter);
          for (const other of vehicles) {
            if (other === vehicle) continue;
            if (distance(vehicle.pos, other.pos) > (junctionControl?.footprint ? 32 : 19)) continue;
            for (const part of junctionControl?.footprint?.(other) ?? []) {
              const projection = project(points, part, index).station;
              if (projection > at.station && distance(part, pointAt(points, projection)) <= 2.5)
                gap = Math.min(gap, projection - at.station - vLen(vehicle) / 2);
            }
            const ahead = project(points, other.pos, index).station - at.station;
            if (ahead <= 0 || distance(other.pos, pointAt(points, at.station + ahead)) > 2.5) continue;
            gap = Math.min(gap, ahead - (vLen(vehicle) + vLen(other)) / 2);
          }
          const clearance = 4;
          const queueLimit = Math.sqrt(2 * brake * Math.max(0, gap - clearance));
          speed = Math.min(speed, queueLimit);
          if (!reason && queueLimit < .8) reason = 'fila';
        }
        if (junctionControl) {
          const limit = junctionControl.speedLimit(vehicle, at.station, brake);
          speed = Math.min(speed, limit);
          if (limit < .8) reason = junctionControl.holdReason?.(vehicle) ?? reason;
        }
        if (serviceControl) {
          const limit = serviceControl.speedLimit(vehicle, at.station, dt, brake);
          speed = Math.min(speed, limit);
          if (serviceControl.state === 'dwell' && limit === 0) reason = 'embarque';
        }
        if (pilotProfile?.pedestrianLimit) {
          const limit = pilotProfile.pedestrianLimit(vehicle, speed, points, index, at.station);
          if (limit < speed && !reason && limit < .8) reason = 'pedestre';
          speed = Math.min(speed, limit);
        }
        telemetry.station = at.station;
        telemetry.remaining = end - at.station;
        telemetry.reason = reason;
        const stopped = inStopZone && vehicle.speed === 0;
        // Em baixa velocidade, pedal solto deixa a física parar o carro sem engatar a ré.
        const throttle = clamp((speed - vehicle.speed) * .42, vehicle.speed > .5 ? -.17 : 0,
          pilotProfile?.throttle ?? (isBus ? .12 : .24));
        // A posição e o rumo saem da física comum, com esterçamento nas rodas.
        vehicle.routeHeading = undefined;
        driveCar(vehicle, throttle, stopped ? 0 : steer, false, dt);
        return true;
      },
    };
  }

  return { create, routeFits, weatherScale };
})();
