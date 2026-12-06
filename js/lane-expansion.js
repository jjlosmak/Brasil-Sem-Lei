'use strict';

// Marco 7: rede proveniente da malha viária, sem itinerários por nome de rua.
const LaneExpansion = (() => {
  function build(map, source, world, { backboneOffset = 1.9, alignLegacy = false } = {}) {
    const seen = new Set(), sourceIds = new Map();
    const roads = (source ?? []).filter(r => r.map === map).map((road, index) => {
      const policy = road.lanePolicy ?? {};
      const base = road.id ?? [road.name ?? '',road.from ?? '',road.to ?? ''].join(':');
      let id = JSON.stringify([map,base]);
      if (seen.has(id)) id = JSON.stringify([map,base,index]);
      seen.add(id);
      sourceIds.set(road,id);
      const oneway = road.oneway === true, width = Number(road.width);
      let laneWidth = oneway ? width : road.backbone ? Math.min(3.6,width/2) : width/2;
      let offset = oneway ? 0 : road.backbone ? Math.min(backboneOffset,(width-laneWidth)/2) : width/4;
      // O modo de transferência começa no eixo do itinerário existente;
      // caso falte largura, o validador da malha recusa a faixa.
      if(alignLegacy){
        offset=ruaTrafficOffset(road);
        if(!oneway)laneWidth=Math.min(laneWidth,2*offset,width-2*offset);
      }
      const speed = Number.isFinite(policy.speedLimitKmh) && policy.speedLimitKmh > 0 ?
        policy.speedLimitKmh : road.backbone ? 40 : road.kind === 'terra' ? 20 : 30;
      const allowed = policy.closed === true ? [] : ['car'];
      return {
        id, map, name:road.name ?? 'Via sem nome', level:policy.level ?? 'surface', width, oneway, backbone:!!road.backbone,
        surface:road.kind ?? 'asfalto', speedLimitKmh:speed,
        points:(road.points ?? []).map(({x,y,z})=>({x,y,z})),
        lanes:allowed.length ? (oneway?[1]:[1,-1]).map(direction=>({
          direction, offset:direction*offset, width:laneWidth, allowed,
        })) : [],
      };
    });
    const network = LaneNetwork.build(roads,world);
    return { ...network, map, sourceIds, excludedLanes: network.issues.filter(i => !i.id.includes(' → ')).length };
  }

  // Vincula somente a próxima conversão da rota original. O resultado
  // identifica arcos legais, mas não é autorização para mover o carro:
  // a admissão física e a retomada ainda precisam validar a carroceria.
  function binding(network, vehicle, type = 'car') {
    const route=vehicle?.route, index=vehicle?.ri;
    if(!network?.sourceIds || !Array.isArray(route) || !Number.isInteger(index) ||
       typeof RUAS_LOOP_STEPS==='undefined')return null;
    const step=RUAS_LOOP_STEPS.get(route)?.find(s=>index>s.start && index<s.turn);
    if(!step || route[index]?.turn)return null;
    const next=step.end;
    // Este adaptador não pula serviço, ponto final ou fechamento do loop.
    if(next+2>=route.length || route.slice(index,next+3).some(p=>p.stop))return null;
    if(route.slice(next,next+3).some(p=>p.turn))return null;
    const inId=network.sourceIds.get(step.inArc.road),outId=network.sourceIds.get(step.outArc.road);
    if(!inId || !outId)return null;
    const entry=network.lanes.find(l=>l.roadId===inId && l.direction===step.inArc.dir && l.allowed.includes(type));
    const exit=network.lanes.find(l=>l.roadId===outId && l.direction===step.outArc.dir && l.allowed.includes(type));
    if(!entry || !exit)return null;
    const edge=network.connections.find(c=>c.from===entry.id && c.to===exit.id && c.allowed.includes(type));
    return edge ? {route,index,step,entry,exit,edge} : null;
  }

  // Evidência de ensaio vale para um perfil e um traçado dirigidos.
  // A assinatura é uma revisão da geometria (mm), não substitui as
  // verificações físicas a cada admissão e a cada passo do controlador.
  function qualificationKey(network, binding, vehicle) {
    if(!binding || !vehicle?.type)return null;
    const {entry,exit,edge}=binding;
    const mm=n=>Math.round(n*1000);
    const points=ps=>ps.map(p=>[mm(p.x),mm(p.y),mm(p.z)]);
    const lane=l=>[l.id,l.direction,l.level,mm(l.width),l.speedLimitKmh,l.allowed,points(l.points)];
    const revision=JSON.stringify([lane(entry),lane(exit),edge.junction,edge.level,edge.allowed,points(edge.points)]);
    let hash=2166136261,second=5381;
    for(let i=0;i<revision.length;i++){
      const c=revision.charCodeAt(i);
      hash=Math.imul(hash^c,16777619);second=Math.imul(second,33)^c;
    }
    return JSON.stringify([network.map,edge.id,vehicle.type,mm(vLen(vehicle)),mm(2*vHalfW(vehicle)),
      (hash>>>0).toString(16),(second>>>0).toString(16)]);
  }

  // A ausência de prova, ou de opt-in, devolve a decisão ao legado.
  // Não modifica rota, espaço viário ou estado do veículo.
  function qualify(network, vehicle, records, world, {enabled=false}={}) {
    if(!enabled || !(records instanceof Map) || !records.size || !world ||
       vehicle===player.car || vehicle?.mode!=='route' || !vehicle.driver ||
       !vehicle.ruaLocal || vehicle.dead || vehicle.busLine || vehicle.rideCar ||
       vehicle.autopilot || vehicle.panic>0 || !Number.isFinite(vehicle.speed) || vehicle.speed<0)return null;
    const original=binding(network,vehicle),key=qualificationKey(network,original,vehicle);
    if(!key || !records.has(key))return null;
    const record=records.get(key);
    if(record===null)return {network,binding:original,trim:null};
    let trim=record,lateralOffset=0;
    if(typeof record!=='number'){
      if(!record||typeof record!=='object'||Array.isArray(record)||Object.keys(record).length!==2||
         !Object.hasOwn(record,'trim')||!Object.hasOwn(record,'lateralOffset'))return null;
      ({trim,lateralOffset}=record);
      if(!Number.isFinite(lateralOffset))return null;
    }
    // roundedConnection valida os limites, a malha e o espaço viário.
    const candidate=LaneNetwork.roundedConnection(network,world,original.edge,trim,lateralOffset);
    if(!candidate)return null;
    const {entry,exit,edge}=candidate;
    return {network:candidate.network,binding:{...original,entry,exit,edge},trim};
  }

  function routes(network) {
    const lanes = new Map(network.lanes.map(l => [l.id,l]));
    const outgoing = new Map();
    for (const edge of network.connections) {
      if (!outgoing.has(edge.from)) outgoing.set(edge.from,[]);
      outgoing.get(edge.from).push(edge);
    }
    // Dijkstra: custo em segundos estimados; só usa conversões validadas e
    // respeita a direção de cada faixa, sem inventar retornos ou atalhos.
    function find(from, to, type = 'car', forbidden = new Set()) {
      if (!lanes.get(from)?.allowed.includes(type) || !lanes.get(to)?.allowed.includes(type) ||
        forbidden.has(from) || forbidden.has(to)) return null;
      const best = new Map([[from,0]]), prev = new Map(), pending = new Set([from]);
      while (pending.size) {
        let current;
        for (const key of pending) if (current === undefined || best.get(key) < best.get(current)) current = key;
        pending.delete(current);
        if (current === to) {
          const path = [current];
          while (prev.has(path[0])) path.unshift(prev.get(path[0]));
          return { laneIds:path, seconds:best.get(current) };
        }
        for (const edge of outgoing.get(current) ?? []) {
          const target = lanes.get(edge.to);
          if (!target?.allowed.includes(type) || !edge.allowed.includes(type) || forbidden.has(target.id)) continue;
          const cost = best.get(current) + (edge.length+target.length) / (Math.min(lanes.get(current).speedLimitKmh,target.speedLimitKmh)/3.6);
          if (cost >= (best.get(target.id) ?? Infinity)) continue;
          best.set(target.id,cost); prev.set(target.id,current); pending.add(target.id);
        }
      }
      return null;
    }
    return { find, outgoing };
  }

  function demonstrations(network, type = 'car') {
    const lanes = new Map(network.lanes.map(l => [l.id,l]));
    return network.connections.flatMap(edge=>{
      const a=lanes.get(edge.from), b=lanes.get(edge.to);
      if (!a || !b || !edge.allowed.includes(type) || a.length < 21 || b.length < 16) return [];
      const first=edge.points[0], last=edge.points.at(-1);
      const straightness=Math.hypot(last.x-first.x,last.z-first.z)/Math.max(edge.length,.1);
      return [{ laneIds:[a.id,b.id], junction:edge.junction, entry:a, exit:b,
        score:straightness*90 + Math.min(a.length,75)*.12 + Math.min(b.length,70)*.09 }];
    }).sort((a,b)=>b.score-a.score);
  }

  function live(map, options={}) {
    const all = RUAS[map];
    if (!all?.length) return null;
    return build(map,all,{
      surfaceAt:({x,z,y},level)=> {
        if (level!=='surface') return null; // nenhum piso elevado registrado no laboratório atual
        return trafficRoad(x,z) ? groundY(x,z) : null;
      },
      obstacles:colliders,
    },{...options,backboneOffset:LANE});
  }

  return { build, routes, live, demonstrations, binding, qualificationKey, qualify };
})();
