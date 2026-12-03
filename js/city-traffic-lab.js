'use strict';

const CityTrafficLab = (() => {
  let network, market, west, south, junction, obstacle, queue, active, scenario;
  let clock, nextSpawn, finished, rejected, outside, contacts, wasOutside, overlapping, sampledAt;
  let stallMonitor, recovery, automaticRoute, loadStats, corridor;
  let zones = [], inspected = 0, demoCar = null, cityPeak = 0;
  const populationLimit=16, populationActors=new Map();
  let population=null;
  const supportsPopulation=()=>curMap==='porto'&&!isCity()&&!isLoad()&&!isWorkshop();
  const demoColors = [0xe8a450,0x42a3ed,0xe77168,0xe3eaf1];
  const isWorkshopFlow = () => scenario === 'workshopFlow';
  const isWorkshopReturn = () => scenario === 'workshopReturn' || isWorkshopFlow();
  const isWorkshop = () => scenario === 'workshop' || isWorkshopReturn();
  let returnPlan, returnStats, benchmark, benchmarkResults = [];
  let nextBenchmarkOrder = ['A','B'];
  const benchmarkWarmup=120, benchmarkSteps=2160, benchmarkUnlock=480;
  const baselineBenchmark = () => benchmark?.mode === 'A';
  const isCity = () => scenario === 'citysim';
  const isDemo = () => scenario === 'demo' || isCity();
  const canChoosePhysics = () => curMap === 'porto' && typeof setCityVehiclePhysics === 'function';
  const isLoad = () => scenario === 'load' || scenario === 'corridor';
  let halted = false, overlook = true, showAt = 0, residual = 0;
  let nextId = 0;
  const idsForMetric = new WeakMap();
  const identity = v => { if (!idsForMetric.has(v)) idsForMetric.set(v, ++nextId); return idsForMetric.get(v); };
  const probeCamera = cityTrafficLabMode ? new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 850) : null;
  const types = { bus: 'Ônibus', truck: 'Caminhão', carreta: 'Carreta',
    moto: 'Moto', ambulance: 'Ambulância', popular: 'Carro' };
  const colors = { bus: 0x2563eb, truck: 0xdfad42, carreta: 0x806bd1,
    moto: 0x2cb598, ambulance: 0xf2f3f5, popular: 0x6686a5 };
  const pointAt = (p, d) => p.find(x => x.station >= d) || p.at(-1);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  function headingAt(points, d) {
    const a = pointAt(points, Math.max(0, d - .8)), b = pointAt(points, d + .8);
    return Math.atan2(a.x - b.x, a.z - b.z);
  }
  function routeFor(side) {
    if (isWorkshopFlow() && side==='north') return automaticRoute.throughLaneIds;
    return automaticRoute?.laneIds ?? [(side === 'south' ? south : west).id, market.id];
  }
  function spawnPlan(type, side, d, reference = 'start', zone) {
    const ids = (typeof side==='string' && zone?.reverse?.[0]===side ? zone.reverse : zone?.laneIds) ?? routeFor(side), lane = network.lanes.find(l => l.id === ids[0]);
    const preview = { type, mode:'route', driver:true, ruaLocal:true, pos:lane.points[0] };
    const guide = LaneDriving.create(preview, network, ids);
    if (!guide?.crossings.length) return null;
    const crossing = isWorkshopFlow() ? guide.crossings.find(c=>c.junction===automaticRoute.junction) : guide.crossings[0];
    if (!crossing) return null;
    const target = (reference === 'exit' ? crossing.exit : reference === 'entry' ? crossing.entry : 0) + d;
    return { ids, where:pointAt(guide.points,target), heading:headingAt(guide.points,target) };
  }
  function spawnOn(type, side, d, reference, plan = spawnPlan(type,side,d,reference), color = colors[type]) {
    if (!plan) return null;
    const {ids,where,heading}=plan;
    const v=spawnVehicle({...where,heading,type,color,mode:'route',fixed:true});
    v.pos.y=groundY(where.x,where.z); v.ruaLocal=true;
    return {v,ids};
  }

  function resetPlayer() {
    const candidate = isDemo() ? network?.lanes.find(l=>l.roadId===west?.roadId&&l.direction!==west.direction) : playerLane();
    const lane = candidate ?? (isDemo() || scenario === 'network' || scenario === 'corridor' || isWorkshop() ? null : market);
    const p = lane?.points[Math.min(24, lane.points.length - 2)] ?? MAPS[curMap].arriveCar;
    const q = lane?.points[Math.min(25, lane.points.length - 1)];
    const heading = q ? Math.atan2(p.x - q.x, p.z - q.z) : (p.h ?? 0);
    const v = spawnVehicle({ ...p, heading, type: 'popular', mode: 'parked', fixed: true, color: 0x36dc83 });
    player.pos.copy(v.pos); player.vel.set(0, 0, 0); enterCar(v);
    if (isDemo()) { demoCar = v; $('msg').style.opacity = 0; }
  }
  function playerLane() {
    if (isWorkshopFlow()) return network?.lanes.find(l => l.from===market?.from && l.end.x>l.start.x+25);
    if (isWorkshop()) return network?.lanes.find(l => l.from === market?.from && l.roadId !== market.roadId &&
      l.end.z < l.start.z && Math.abs(l.end.x - l.start.x) < 5);
    return scenario === 'network' || scenario === 'corridor' ?
      network?.lanes.find(l=>l.roadId===market?.roadId&&l.direction!==market.direction) :
      network.lanes.find(l => l.from === market.from && l.id !== market.id &&
        Math.abs(l.points[0].x - 84) < 5 && l.points.at(-1).z > -42);
  }
  function tell(message) { $('cityTrafficNotice').textContent = message; }
  function updateDriverPhysics() {
    const controls=$('cityDriverControls');
    controls.hidden=!canChoosePhysics();
    controls.dataset.driving=String(!overlook && !!player.car);
    $('cityTrafficPhysicsRow').hidden = !canChoosePhysics();
    const mode=canChoosePhysics() && cityVehiclePhysicsEnabled()?'Experimental':'Atual';
    $('cityTrafficDriverStatus').textContent='Física ativa: '+mode;
  }
  function updateControls() {
    if($('cityTrafficPopulateRow'))$('cityTrafficPopulateRow').hidden=!supportsPopulation()||overlook;
    $('cityTrafficPause').textContent = halted ? 'Retomar tráfego' : 'Pausar tráfego';
    $('cityTrafficView').textContent = isDemo() ?
      (overlook ? 'Dirigir o carro verde' : 'Observar trânsito') :
      (overlook ? 'Câmera do jogador' : 'Câmera do cruzamento');
    $('cityTrafficView').disabled = isDemo() && !demoCar;
    $('cityTrafficZoneRow').hidden = !isDemo();
    updateDriverPhysics();
    $('cityTrafficZone').disabled = !overlook || !zones.length;
    if (isDemo()) $('cityTrafficLocation').textContent = 'Porto Dourado · ' +
      (overlook ? (zones[inspected]?.name ?? 'nenhum ponto seguro') : 'carro verde');
    $('cityTrafficBlock').hidden = isDemo();
    $('cityTrafficBlock').textContent = obstacle ? 'Liberar saída' : 'Bloquear saída';
    $('cityTrafficEmergencyLabel').hidden = scenario !== 'emergency';
    $('cityTrafficMapRow').hidden = scenario !== 'network';
    $('cityTrafficNetworkInfo').hidden = scenario !== 'network';
    $('cityTrafficLoadRow').hidden = !isLoad();
    $('cityTrafficLoadInfo').hidden = !isLoad();
    $('cityTrafficBlock').disabled = !market || scenario === 'corridor' || isDemo();
    $('cityTrafficAB').hidden = !isWorkshopFlow();
    for (const id of ['Scenario','Reset','Pause','View','Physics']) $('cityTraffic'+id).disabled=!!benchmark;
    if (benchmark) $('cityTrafficBlock').disabled=true;
    $('cityTrafficABRun').textContent = benchmark ? 'Cancelar comparação' : 'Comparar A/B';
  }

  function toggleBlock() {
    if (!market || scenario === 'corridor' || isDemo()) return;
    if (obstacle) { removeVehicle(obstacle); obstacle = null; tell('Saída liberada. Observe a fila retomar.'); updateControls(); return; }
    const actor = spawnOn('popular', 'west', 8, 'exit');
    if (!actor) return;
    if (vehicles.some(v => v !== actor.v && distance(v.pos, actor.v.pos) < 10)) {
      removeVehicle(actor.v); tell('A saída está ocupada. Aguarde espaço para colocar o obstáculo.'); return;
    }
    obstacle = actor.v;
    obstacle.mode = 'parked'; obstacle.driver = false; obstacle.speed = 0;
    tell('Saída bloqueada. Use Liberar saída para observar a retomada.'); updateControls();
  }

  function complete(what) {
    const last = what.guide.points.at(-1), gap = distance(what.v.pos,last);
    if (what.baseline) {
      const plan=what.returnState.plan;
      if (what.v.ri>=plan.first+4 && what.v.ri<=plan.endStraight &&
        plan.along(what.v.pos)>12 && Math.abs(plan.across(what.v.pos))<1) {
        finished++;
        active.delete(what.v); returnStats.actor=what.v;
      }
      return;
    }
    if (what.returnState) {
      if (what.returnState.handoff) {
        // Conte a retomada só depois que o controlador antigo consumiu três
        // pontos reais; deixe o carro seguir depois, para observar a rota.
        if (what.v.ri < what.returnState.handoff.to+3) return;
        returnStats.advanced = what.v.ri;
        finished++;
        active.delete(what.v);
        returnStats.actor = what.v;
        tell('Rota original retomada. O carro segue com o controlador da cidade.');
        return;
      }
      if (gap < .7 && Math.abs(what.v.speed) < .25 && clock-what.born>2) {
        returnStats.rejected = true;
        junction.unregister(what.v); active.delete(what.v); removeVehicle(what.v);
        rejected++; tell('Sem posição segura para retomar a rota original.');
      }
      return;
    }
    // Frenagem em pista molhada pode passar alguns centímetros do ponto
    // virtual. Só encerra se o controlador confirmou o fim da rota.
    const wetTerminal = scenario==='corridor' && wet>0 && what.driver.telemetry.remaining<=.24 &&
      gap<1.25 && !trafficOffRoad(what.v,what.v.pos.x,what.v.pos.z,what.v.heading);
    if (clock - what.born > 2 && (gap < .7 || wetTerminal) && Math.abs(what.v.speed) < .25) {
      if (isLoad()) loadStats.types[what.v.type]=(loadStats.types[what.v.type]??0)+1;
      finished++;
      if (what.zone) { what.zone.finished++;
        if(isCity()) what.zone.completions[what.v.type]=(what.zone.completions[what.v.type]??0)+1; queue.push(demoEntry(what.zone, clock + (isCity() ? 1.25 : .8))); }
      junction.unregister?.(what.v); stallMonitor.remove(what.v); recovery.remove(what.v); active.delete(what.v); removeVehicle(what.v);
    }
  }

  function dispatch() {
    if (clock < nextSpawn) return;
    // Se uma entrada está cheia, a outra ainda pode receber seus carros.
    const checked = new Set();
    for (const next of queue) {
      if (clock < next.at || checked.has(next.side)) continue;
      checked.add(next.side);
      if (!next.plan) next.plan = spawnPlan(next.type,next.side,next.d,next.reference,next.zone);
      if (!next.plan) {
        queue.splice(queue.indexOf(next),1); rejected++; return;
      }
      const space = next.type === 'carreta' ? 20 : next.type === 'bus' ? 16 : 13;
      if (vehicles.some(v => distance(v.pos,next.plan.where) < space)) {
        if (scenario==='load' || isDemo()) continue;
        break;
      }
      const a=spawnOn(next.type,next.side,next.d,next.reference,next.plan,next.color);
      let driver;
      if (next.type === 'bus') driver = LaneBus.create(a.v, network, a.ids, junction, { stopStation: 85, dwellSeconds: 8 });
      else if (next.type === 'carreta') driver = LaneTrailer.create(a.v, network, a.ids, junction);
      else if (next.type !== 'popular') driver = LaneRoadPilot.create(a.v, network, a.ids, junction);
      else driver = LaneDriving.create(a.v, network, a.ids, next.cruise ?? 7.6, true, junction);
      if (isWorkshop() && driver && !LaneDriving.routeFits(a.v, driver.points, .85)) {
        junction.unregister(a.v); driver = null;
      }
      queue.splice(queue.indexOf(next),1); nextSpawn = clock + .75;
      if (!driver) { removeVehicle(a.v); rejected++; tell('Rota recusada: ' + types[next.type] + '.'); return; }
      a.v.emergencyResponse = !isCity() && a.v.type === 'ambulance' && $('cityTrafficEmergency').checked;
      const returning = isWorkshopReturn() && next.side === 'west';
      const returnState = returning ? Marco9Return.attach(a.v,driver,returnPlan) : null;
      if (returning && !returnState) {
        junction.unregister(a.v); removeVehicle(a.v); rejected++;
        tell('A rota original não corresponde a esta conversão.'); return;
      }
      const baseline = returning && baselineBenchmark();
      if (baseline) junction.unregister(a.v);
      active.set(a.v, { ...a, driver, guide:driver, returnState, baseline, stream:next.side, born:clock, zone:next.zone });
      return;
    }
    nextSpawn = clock + .45;
  }

  function configureNetwork() {
    automaticRoute = null; corridor = null; returnPlan = null; returnStats = null;
    const map = scenario === 'network' ? $('cityTrafficMap').value : 'porto';
    if (curMap !== map) { setMap(map); updateEnv(); }
    $('cityTrafficLocation').textContent = MAPS[map].name + (scenario === 'network' ? ' · Rede automática' : ' · Travessa do Mercado');
    if (isCity()) { configureCity(map); return; }
    if (isDemo()) { configureDemo(map); return; }
    if (scenario === 'corridor') { configureCorridor(map); return; }
    if (isWorkshop()) {
      const route = LaneNetwork.workshopTurn(marketLaneNetwork(isWorkshopFlow()), marketLaneWorld(), isWorkshopFlow());
      automaticRoute = route;
      network = route?.network;
      west = network?.lanes.find(l => l.id === route.laneIds[0]);
      market = network?.lanes.find(l => l.id === route.laneIds[1]);
      south = null;
      if (isWorkshopReturn()) {
        returnPlan = route && Marco9Return.prepare(network,route.laneIds);
        returnStats = { handoff:null, advanced:null, rejected:false, actor:null, passages:[] };
      }
      $('cityTrafficLocation').textContent = 'Porto Dourado · Rua das Oficinas → Via Principal (sul)';
      return;
    }
    if (scenario !== 'network') {
      network = marketLaneNetwork();
      market = network?.lanes.find(lane => network.roads.some(road => road.pilot && road.id === lane.roadId));
      west = network?.lanes.find(l => l.to === market?.from && l.id !== market.id && Math.abs(l.points[0].z + 71) < 1);
      south = network?.lanes.find(l => l.to === market?.from && l.id !== west?.id && l.direction === 1);
      if (!market || !west || !south) throw new Error('Cruzamento piloto não encontrado');
      return;
    }
    network = LaneExpansion.live(map);
    market = west = south = null;
    const label = $('cityTrafficNetworkInfo');
    if (!network) { label.textContent = 'Esta cidade ainda não tem vias cadastradas.'; return; }
    const planner = LaneExpansion.routes(network);
    for (const candidate of LaneExpansion.demonstrations(network)) {
      const path = planner.find(...candidate.laneIds);
      // O cenário usa uma junção de cada vez. O planejador aceita rotas
      // maiores, mas a validação visual conserva um cruzamento observável.
      if (path?.laneIds.length !== 2) continue;
      const vehicle = {type:'popular',mode:'route',ruaLocal:true,driver:true,pos:candidate.entry.points[0]};
      const guide = LaneDriving.create(vehicle,network,path.laneIds);
      if (!guide || !LaneDriving.routeFits(vehicle,guide.points,1)) continue;
      automaticRoute = path; west = candidate.entry; market = candidate.exit; break;
    }
    const summary = network.lanes.length + ' faixas · ' + network.connections.length + ' conexões · ' +
      network.issues.length + ' geometrias rejeitadas pela validação.';
    const name = id=>network.roads.find(r=>r.id===id)?.name ?? 'Via';
    label.textContent = summary + (automaticRoute ? ' Rota: ' + name(west.roadId) + ' → ' + name(market.roadId) + '.' :
      ' Nenhuma rota segura foi escolhida; nenhum NPC será iniciado.');
  }

  function configureDemo(map) {
    network = LaneExpansion.live(map);
    market = west = south = null;
    const selector = $('cityTrafficZone');
    selector.replaceChildren();
    if (!network) return;
    const nodes = new Map(network.junctions.map(j=>[j.id,j.point]));
    for (const pair of LaneExpansion.demonstrations(network)) {
      const point = nodes.get(pair.junction);
      if (!point || pair.entry.length < 34 || zones.some(z=>distance(point,z.point)<105)) continue;
      const preview = {type:'popular',mode:'route',driver:true,ruaLocal:true,pos:pair.entry.points[0]};
      const guide = LaneDriving.create(preview,network,pair.laneIds);
      if (!guide?.crossings.length || !LaneDriving.routeFits(preview,guide.points,.9)) continue;
      const nameOf = lane => network.roads.find(r=>r.id===lane.roadId)?.name ?? 'Via';
      const sector = point.z < -70 ? (point.x < -45 ? 'noroeste' : point.x > 45 ? 'nordeste' : 'norte') :
        point.z > 70 ? (point.x < -45 ? 'sudoeste' : point.x > 45 ? 'sudeste' : 'sul') :
        point.x < -45 ? 'oeste' : point.x > 45 ? 'leste' : '';
      const via = nameOf(pair.entry) === nameOf(pair.exit) ? nameOf(pair.entry) :
        nameOf(pair.entry) + ' / ' + nameOf(pair.exit);
      const name = via === 'Via principal' && sector ? via + ' (' + sector + ')' : via;
      const zone = {...pair,point,name,finished:0,issued:0};
      const option = document.createElement('option');
      option.value=zones.length; option.textContent=(zones.length+1) + ' · ' + name; selector.append(option);
      zones.push(zone);
      if (zones.length === 1) { west=pair.entry; market=pair.exit; }
      if (zones.length === 3) break;
    }
  }

  function configureCity(map) {
    network=LaneExpansion.live(map); market=west=south=null;
    const selector=$('cityTrafficZone'); selector.replaceChildren();
    if(!network)return;
    const repo=new Map(network.lanes.map(l=>[l.id,l]));
    const nodes=new Map(network.junctions.map(j=>[j.id,j.point]));
    const {outgoing}=LaneExpansion.routes(network);
    const straight=e=>distance(e.points[0],e.points.at(-1))/Math.max(.01,e.length)>.968;
    const roadName=l=>network.roads.find(r=>r.id===l.roadId)?.name??'Via';
    const overlap=(ids,path)=>ids.some(id=>path.laneIds.some(x=>repo.get(x).roadId===repo.get(id).roadId));
    for(const pair of LaneExpansion.demonstrations(network)){
      if(pair.entry.length<38 || pair.exit.length<33)continue;
      const edge=(outgoing.get(pair.entry.id)??[]).find(e=>e.to===pair.exit.id);
      if(!edge||!straight(edge))continue;
      for(const next of outgoing.get(pair.exit.id)??[]){
        const end=repo.get(next.to);
        if(!end||end.length<34||next.junction===edge.junction||!straight(next))continue;
        const laneIds=[pair.entry.id,pair.exit.id,end.id],junctions=[edge.junction,next.junction];
        if(zones.some(z=>overlap(laneIds,z)||z.junctions.some(id=>junctions.includes(id))))continue;
        const point=nodes.get(edge.junction), second=nodes.get(next.junction);
        if(!point||!second||zones.some(z=>distance(point,z.point)<65))continue;
        const preview={type:'popular',mode:'route',driver:true,ruaLocal:true,pos:pair.entry.points[0]};
        const guide=LaneDriving.create(preview,network,laneIds);
        if(!guide||guide.crossings.length!==2||!LaneDriving.routeFits(preview,guide.points,.5))continue;
        const where=pointAt(guide.points,10), heading=headingAt(guide.points,10);
        const bus={...preview,type:'bus',pos:where,heading,parts:{L:12.42}};
        const fit=['popular','moto'];
        if(LaneRoadPilot.create({...preview,type:'truck',pos:where,heading,parts:{L:7.6}},network,laneIds,null))fit.push('truck');
        if(LaneBus.create(bus,network,laneIds,null))fit.push('bus');
        // Se há faixas no sentido oposto, um fluxo leve pode usar os mesmos
        // sinais no sentido inverso. O primeiro corredor guarda a faixa livre
        // para o carro verde, sem deslocá-lo quando se troca de câmera.
        let reverse=null;
        const back=[end,pair.exit,pair.entry].map(l=>network.lanes.find(r=>r.roadId===l.roadId&&r.direction!==l.direction));
        if(zones.length&&back.every(Boolean)&&back.every((l,i)=>i===2||
          (outgoing.get(l.id)??[]).some(e=>e.to===back[i+1].id&&e.junction===junctions[1-i]))){
          const ids=back.map(l=>l.id), v={...preview,pos:back[0].points[0]};
          const backGuide=LaneDriving.create(v,network,ids);
          if(backGuide?.crossings.length===2&&LaneDriving.routeFits(v,backGuide.points,.5))reverse=ids;
        }
        const area=point.z < -110 ? 'Orla norte' : point.x < -55 ? 'Noroeste' : 'Centro';
        const name=area+' · '+roadName(pair.entry);
        const option=new Option(name,String(zones.length));
        selector.append(option);
        zones.push({laneIds,junctions,point,second,name,fit,reverse,finished:0,issued:0,completions:{}});
        if(zones.length===1){west=pair.entry;market=pair.exit;}
        break;
      }
      if(zones.length===3)break;
    }
  }

  function demoEntry(zone, at) {
    if(isCity()){
      const order = [zone.fit[0],zone.fit[2]??zone.fit[1],zone.fit[1],zone.fit.at(-1)];
      const type=order[zone.issued++%order.length];
      const back=zone.reverse && type==='popular' && zone.issued%8===5;
      return {type,side:back?zone.reverse[0]:zone.laneIds[0],d:10,at,zone,color:type==='popular'?demoColors[zone.issued%demoColors.length]:colors[type],
        cruise:[6.6,7.5,8.1][zone.issued%3]};
    }
    return {type:'popular',side:zone.junction,d:-20,reference:'entry',at,zone,
      color:demoColors[zone.issued++%demoColors.length], cruise:[6.7,7.4,8.1][zone.issued%3]};
  }

  function configureCorridor(map) {
    network = LaneExpansion.live(map);
    market = west = south = null;
    if (!network) return;
    const links = LaneExpansion.routes(network).outgoing;
    const outer = LaneExpansion.demonstrations(network);
    const straight = edge => {
      const a=edge.points[0],b=edge.points.at(-1);
      return distance(a,b)/Math.max(edge.length,.01)>.985;
    };
    for (const pair of outer) {
      if (pair.entry.length < 35 || pair.exit.length < 34) continue;
      const first = (links.get(pair.entry.id) ?? []).find(e=>e.to===pair.exit.id);
      if (!first || !straight(first)) continue;
      for (const second of links.get(pair.exit.id) ?? []) {
        const lastLane = network.lanes.find(l=>l.id===second.to);
        if (second.junction===first.junction || lastLane.length<35 || !straight(second)) continue;
        const laneIds=[pair.entry.id,pair.exit.id,lastLane.id];
        const vehicle={type:'popular',mode:'route',ruaLocal:true,driver:true,pos:pair.entry.points[0]};
        const guide=LaneDriving.create(vehicle,network,laneIds);
        if (!guide || !LaneDriving.routeFits(vehicle,guide.points,.5)) continue;
        const start=pointAt(guide.points,20), heading=headingAt(guide.points,20);
        // Prévia conservadora de comprimento; o modelo real volta a validar no spawn.
        const bus={...vehicle,type:'bus',pos:start,heading,parts:{L:12.42}};
        const trailer={...vehicle,type:'carreta',pos:start,heading,parts:{L:6,trailerYaw:0,
          trailer:{position:{z:1.6},userData:{len:11}}}};
        if (!LaneBus.create(bus,network,laneIds,null) || !LaneTrailer.create(trailer,network,laneIds,null)) continue;
        automaticRoute={laneIds}; west=pair.entry; market=pair.exit;
        corridor={junctions:[first.junction,second.junction], end:lastLane};
        const road=network.roads.find(r=>r.id===market.roadId)?.name ?? 'Via principal';
        $('cityTrafficLocation').textContent=MAPS[map].name+' · '+road+' · 2 cruzamentos';
        return;
      }
    }
    $('cityTrafficLocation').textContent=MAPS[map].name+' · corredor seguro não encontrado';
  }

  function clearPopulation() {
    for(const v of populationActors.keys()){
      population?.control.unregister(v);
      removeVehicle(v);
    }
    populationActors.clear();
    population=null;
    if($('cityTrafficPopulate'))$('cityTrafficPopulate').checked=false;
    renderPopulation();
  }

  function populationReport() {
    const p=population;
    return {enabled:!!p,clock,limit:populationLimit,active:populationActors.size,peak:p?.peak??0,
      completed:p?.completed??0,rejected:p?.rejected??0,
      contacts:p?.contacts??0,outside:p?.outside??0,
      directions:[...new Set(p?.routes.map(route=>route.direction)??[])],
      routes:p?.routes.map(route=>({id:route.id,direction:route.direction,crossings:route.nodes.length,
        start:{x:route.start.x,z:route.start.z},trips:route.trips}))??[],
      actors:[...populationActors].map(([v,a])=>({id:identity(v),route:a.route.id,direction:a.route.direction,
        x:v.pos.x,z:v.pos.z,speed:v.speed,station:a.driver.telemetry.station}))};
  }

  function renderPopulation(){
    const label=$('cityTrafficPopulateStats');
    if(!label)return;
    label.textContent=population ? populationActors.size+' carros extras · '+population.routes.length+
      ' rotas · '+population.completed+' viagens neste teste' : 'Tráfego extra desligado';
  }

  function configurePopulation(){
    const n=LaneExpansion.live('porto');
    if(!n)return false;
    const lane=new Map(n.lanes.map(l=>[l.id,l]));
    const nodes=new Map(n.junctions.map(j=>[j.id,j.point]));
    const {outgoing}=LaneExpansion.routes(n);
    // O cenário-base conserva seu próprio cruzamento e suas filas. Não
    // registrar um mesmo cruzamento ou uma faixa do ensaio em dois controles.
    const protectedPoints=(network?.junctions??[]).filter(j=>j.id===market?.from||
      zones.some(z=>z.junction===j.id||z.junctions?.includes(j.id))).map(j=>j.point);
    const reservedLanes=scenario==='network'?automaticRoute?.laneIds??[]:[];
    const candidates=[];
    const fromPlayer=player.car?.pos??player.pos;
    for(const pair of LaneExpansion.demonstrations(n)){
      if(pair.entry.length<34||pair.exit.length<28)continue;
      const at=nodes.get(pair.junction);
      if(!at||protectedPoints.some(p=>distance(at,p)<15))continue;
      const a=pair.entry.points[0],b=pair.entry.points.at(-1),dx=b.x-a.x,dz=b.z-a.z;
      const direction=Math.abs(dx)>Math.abs(dz)?(dx>0?'Leste':'Oeste'):(dz>0?'Sul':'Norte');
      const next=(outgoing.get(pair.exit.id)??[]).filter(e=>e.junction!==pair.junction&&
        lane.get(e.to)?.length>=31&&!protectedPoints.some(p=>distance(nodes.get(e.junction),p)<15));
      // Tenta sair por outra quadra antes de recorrer a uma travessia simples.
      const options=[...next.map(e=>({ids:[...pair.laneIds,e.to],junctions:[pair.junction,e.junction]})),
        {ids:pair.laneIds,junctions:[pair.junction]}];
      for(const option of options){
        const {ids,junctions}=option;
        if(ids.some(id=>reservedLanes.includes(id)))continue;
        const ghost={type:'popular',mode:'route',driver:true,ruaLocal:true,pos:a};
        const guide=LaneDriving.create(ghost,n,ids);
        if(!guide||guide.crossings.length!==junctions.length||!LaneDriving.routeFits(ghost,guide.points,.56))continue;
        const start=pointAt(guide.points,7);
        if(!trafficRoad(start.x,start.z))continue;
        candidates.push({id:candidates.length+1,ids,nodes:junctions,at,direction,start,
          roadIds:ids.map(id=>lane.get(id).roadId),heading:headingAt(guide.points,7),trips:0,
          score:distance(at,fromPlayer)-junctions.length*8});
        break;
      }
    }
    candidates.sort((a,b)=>a.score-b.score);
    const routes=[];
    const fits=route=>!routes.some(r=>r.nodes.some(id=>route.nodes.includes(id))||
      route.roadIds.some(id=>r.roadIds.includes(id)));
    // Cada eixo é escolhido antes das repetições, evitando um mapa só
    // com filas num único sentido. As próximas rotas reforçam as ruas perto do carro.
    for(const direction of ['Norte','Sul','Leste','Oeste']){
      const route=candidates.find(r=>r.direction===direction&&fits(r));
      if(route)routes.push(route);
    }
    for(const route of candidates){
      if(routes.length*2>=populationLimit)break;
      if(fits(route))routes.push(route);
    }
    if(!routes.length)return false;
    const control=LaneJunctionGroup.create(n,routes.flatMap(r=>r.nodes),
      {signalState:axis=>lightState(axis),priorityRoadIds:n.roads.filter(r=>r.backbone).map(r=>r.id)});
    const scheduled=routes.flatMap((route,i)=>[0,5].map(delay=>({route,at:clock+i*.37+delay})));
    population={n,routes,control,scheduled,next:clock,completed:0,rejected:0,peak:0,issued:0,
      contacts:0,outside:0};
    return true;
  }

  function setPopulation(enabled){
    clearPopulation();
    if(enabled&&supportsPopulation()&&!overlook&&configurePopulation()){
      $('cityTrafficPopulate').checked=true;
      tell('Tráfego da cidade ligado. Os carros entram aos poucos por vias livres.');
    } else if(enabled) tell('Nenhuma rota compatível neste ponto do laboratório.');
    else tell('Tráfego extra desligado. Seu carro e o cenário foram preservados.');
    renderPopulation();
  }

  function dispatchPopulation(){
    const p=population;
    if(!p||clock<p.next||populationActors.size>=populationLimit)return;
    p.next=clock+.4;
    for(const entry of p.scheduled){
      const {route}=entry;
      if(clock<entry.at||
        (player.car&&distance(player.car.pos,route.start)<23)||
        vehicles.some(v=>distance(v.pos,route.start)<13))continue;
      const v=spawnVehicle({...route.start,heading:route.heading,type:'popular',
        color:demoColors[p.issued%demoColors.length],mode:'route',fixed:true});
      v.pos.y=groundY(v.pos.x,v.pos.z);v.ruaLocal=true;
      const driver=LaneDriving.create(v,p.n,route.ids,[6.4,7.1,7.7,8.1][p.issued++%4],true,p.control);
      p.scheduled.splice(p.scheduled.indexOf(entry),1);
      if(!driver){p.rejected++;removeVehicle(v);return;}
      populationActors.set(v,{driver,route,born:clock});
      p.peak=Math.max(p.peak,populationActors.size);
      return;
    }
  }

  function completePopulation(){
    if(!population)return;
    for(const [v,a] of populationActors){
      const goal=a.driver.points.at(-1);
      if(!v.dead&&!(clock-a.born>2&&Math.abs(v.speed)<.25&&distance(v.pos,goal)<.7))continue;
      population.control.unregister(v);
      populationActors.delete(v);
      if(!v.dead){a.route.trips++;population.completed++;}
      removeVehicle(v);
      population.scheduled.push({route:a.route,at:clock+1.2});
    }
  }

  function reset() {
    clearPopulation();
    player.car = null;
    vehicles.slice().forEach(removeVehicle);
    const previousScenario=scenario;
    scenario = $('cityTrafficScenario').value;
    if(scenario!==previousScenario) {
      $('cityTrafficPhysics').value=isCity()?'experimental':'current';
      if(!isWorkshopFlow()) benchmarkResults=[];
    }
    zones = []; inspected = 0; demoCar = null; cityPeak = 0;
    if (isDemo()) overlook = true;
    configureNetwork();
    // Escolha restrita ao laboratório em Porto. O mapa pode mudar em Rede automática.
    if(typeof setCityVehiclePhysics==='function')setCityVehiclePhysics(canChoosePhysics()&&$('cityTrafficPhysics').value==='experimental');
    clock = nextSpawn = finished = rejected = outside = contacts = sampledAt = showAt = 0;
    obstacle = null; stallMonitor = LaneStallMonitor.create(); recovery = LaneRecovery.create(); active = new Map(); wasOutside = new Set(); overlapping = new Set(); halted = false;
    const controlOptions = {
      signalState: curMap === 'porto' && !isWorkshop() ? axis => lightState(axis) : null,
      priorityRoadIds: isWorkshopFlow() && automaticRoute ?
        [network.lanes.find(l=>l.id===automaticRoute.throughLaneIds.at(-2)).roadId] : scenario === 'network' || isDemo() ? (network?.roads ?? []).filter(r=>r.backbone).map(r=>r.id) : [],
      footprint: LaneTrailer.footprint, rearReach: LaneTrailer.rearReach, emergencyVehicle: LaneRoadPilot.isEmergency,
    };
    junction = isDemo() && zones.length ? LaneJunctionGroup.create(network,zones.flatMap(z=>z.junctions??[z.junction]),controlOptions) :
      corridor ? LaneJunctionGroup.create(network,corridor.junctions,controlOptions) :
      market ? LaneJunction.create(network,market.from,controlOptions) : null;
    TL.t = scenario === 'emergency' ? 10 : 13;
    const item = (type, side, d, at = 0, reference) => ({ type, side, d, at, reference });
    const loadSize = [6,12,24].includes(Number($('cityTrafficLoad').value)) ? Number($('cityTrafficLoad').value) : 12;
    wet = isLoad() && $('cityTrafficWet').checked ? .55 : 0;
    loadStats = { scheduled:loadSize, peak:0, ticks:0, samples:[], cursor:0, frame:[], frameCursor:0, types:{} };
    const loadQueue = () => Array.from({length:loadSize},(_,i)=>({
      ...item('popular',i%3===1 ? 'south' : 'west',i%3===1 ? 0 : 9, i*.85+[0,.2,.55,.15][i%4]),
      cruise:[6.7,7.25,7.75,8.2][i%4],
    }));
    const corridorFleet = ['popular','bus','moto','truck','ambulance','carreta'];
    queue = isCity() ? zones.flatMap((z,i)=>[0,4,9].map(t=>demoEntry(z,t+i*.3))) :
      isDemo() ? zones.flatMap(zone=>[demoEntry(zone,0),demoEntry(zone,3)]) :
      scenario === 'corridor' ? (corridor ? Array.from({length:loadSize},(_,i)=>({
      ...item(corridorFleet[i%6],'west',20,i*1.15), cruise:[6.7,7.25,7.75,8.2][i%4],
    })) : []) :
      scenario === 'load' ? loadQueue() :
      isWorkshopFlow() ? (returnPlan ?
        [{...item('popular','west',-18,0,'entry'),cruise:5,color:0xe8a450},
         {...item('popular','north',-14,.1,'entry'),cruise:5.8,color:0x4287bf},
         {...item('popular','north',-32,1.1,'entry'),cruise:5.8,color:0x4287bf}] : []) :
      isWorkshop() ? (automaticRoute && (!isWorkshopReturn() || returnPlan) ?
        (isWorkshopReturn() ? [-17] : [-17,-37]).map(d=>({...item('popular','west',d,0,'entry'),cruise:5})) : []) :
      scenario === 'network' ? (automaticRoute ?
      [item('popular','west',-15,0,'entry'),item('popular','west',-29,4,'entry')] : []) :
      scenario === 'recovery' ? [item('popular','west',32), item('popular','west',10,3)] :
      scenario === 'blocked' ? [item('carreta','west',25), item('popular','south',2,2), item('popular','west',8,5)] :
      scenario === 'emergency' ? [item('ambulance','west',34), item('popular','south',1,1), item('popular','west',14,4)] :
      [item('bus','west',25), item('popular','south',1,1), item('truck','west',14,5),
        item('moto','south',1,7), item('carreta','west',25,12), item('ambulance','west',8,15)];
    resetPlayer();
    if (isDemo()) demoCar.mode = 'parked';
    tell('Cenário reiniciado. Observe o cruzamento ou dirija o carro verde.');
    if (isDemo()) tell(zones.length ? 'Escolha um ponto ou dirija com WASD/setas. O tráfego continua nos outros pontos.' :
      'Nenhum ponto de observação passou pela validação da malha.');
    if (scenario === 'blocked' || scenario === 'recovery') toggleBlock();
    if (isWorkshop()) {
      if (automaticRoute && (!isWorkshopReturn() || returnPlan)) toggleBlock();
      else tell('A curva ou a rota original não passou na validação; nenhum veículo foi despachado.');
    }
    updateControls(); updateMetrics();
  }

  function sample() {
    const previous = wasOutside, previousContact = overlapping;
    wasOutside = new Set(); overlapping = new Set();
    const actors = [...active.keys(),...populationActors.keys()];
    if (returnStats?.actor && vehicles.includes(returnStats.actor)) actors.push(returnStats.actor);
    for (const v of actors) {
      if (trafficOffRoad(v, v.pos.x, v.pos.z, v.heading) ||
        (v.type === 'carreta' && LaneTrailer.points(LaneTrailer.body(v)).some(p => !trafficRoad(p.x, p.z)))) {
        wasOutside.add(v);
        if(!previous.has(v)){
          if(populationActors.has(v))population.outside++;
          else outside++;
        }
      }
      for (const o of vehicles) {
        if (o === v || distance(v.pos,o.pos) > 20) continue;
        const trailer = v.type === 'carreta' ? LaneTrailer.body(v) : null;
        const trailerTouch = trailer && LaneTrailer.points(trailer, 1).some(p => {
          const dx=p.x-o.pos.x,dz=p.z-o.pos.z,h=o.heading;
          return Math.abs(dx*Math.sin(h)+dz*Math.cos(h)) < vLen(o)*.47 &&
            Math.abs(dx*Math.cos(h)-dz*Math.sin(h)) < vHalfW(o)*.9;
        });
        if (!trailerTouch && trafficOverlap(v, v.pos.x, v.pos.z, v.heading, o) <= .03) continue;
        const label = [identity(v), identity(o)].sort((x,y)=>x-y).join(':');
        if(!overlapping.has(label)&&!previousContact.has(label)){
          if(populationActors.has(v)||populationActors.has(o))population.contacts++;
          else contacts++;
        }
        overlapping.add(label);
      }
    }
  }
  function visualReport() {
    return {clock, observing:overlook, inspected, contacts, outside, rejected, cityPeak,
      ...(isCity()?{passages:junction?.report()?.passed??[],waiting:stallMonitor.snapshot().active}:{}),
      zones:zones.map(z=>({name:z.name, finished:z.finished, ...(isCity()?{crossings:z.junctions.length,twoWay:!!z.reverse,completedByType:{...z.completions}}:{}), point:{x:z.point.x,z:z.point.z},
        actors:[...active.values()].filter(a=>a.zone===z).map(a=>({id:identity(a.v),
          type:a.v.type, x:a.v.pos.x, z:a.v.pos.z, speed:a.v.speed}))}))};
  }

  function updateMetrics() {
    renderPopulation();
    if (isDemo()) {
      const report = visualReport();
      $('cityTrafficZoneInfo').textContent = report.zones.map((z,i) =>
        (i+1) + ': ' + z.actors.length + ' em rota · ' + z.finished + ' concluídos').join('  |  ');
    }
    if (isLoad()) {
      const stats = loadReport();
      $('cityTrafficLoadInfo').textContent = stats.scheduled + ' previstos · Pico de ' + stats.peak +
        ' NPCs simultâneos · p95 da simulação: ' + stats.p95.toFixed(2) + ' ms/passo (sem desenho).' +
        (stats.fps ? ' FPS deste navegador: '+stats.fps.toFixed(0)+' · p95 quadro: '+stats.frameP95.toFixed(1)+' ms.' : '') +
        (stats.junctions ? ' Passagens por cruzamento: '+stats.junctions.passed.join(' / ')+'.' : '');
    }
    const stalls = stallMonitor.snapshot(), actions = recovery.snapshot();
    const flow = isWorkshopFlow() ? ' Ordem de passagem: '+(returnStats.passages.join(' → ')||'aguardando')+'.' : '';
    const summary = [...active.keys()].map(v => types[v.type]).join(', ') || 'nenhum';
    $('cityTrafficMetrics').textContent = clock.toFixed(1) + ' s · Em rota: ' + active.size + ' · Fila de entrada: ' +
      queue.length + ' · Concluídos: ' + finished + ' · Rotas recusadas: ' + rejected + ' · Contatos: ' + contacts +
      ' · Saídas da via: ' + outside + ' · Suspeitas de travamento: ' + stalls.active +
      ' · Ocorrências no teste: ' + stalls.total + ' · Relocalizações: ' + actions.relocalized +
      ' · Desvios: ' + actions.diverted + ' · Esperas pela saída: ' + (junction?.metrics.exitStops ?? 0) + ' amostras. Ativos: ' + summary + '.' + flow;
  }

  function tryDetour(a) {
    const current = a.driver.crossings[0], progress = a.driver.telemetry;
    if (a.v.type !== 'popular' || !current || junction.owner === a.v ||
      progress.station + vLen(a.v)/2 >= current.entry) return false;
    for (const connection of network.connections) {
      if (connection.from !== current.from || connection.to === current.to ||
        connection.junction !== market.from) continue;
      const ids = [current.from, connection.to];
      const guide = LaneDriving.create(a.v, network, ids, 7.6, true);
      if (!guide || !LaneDriving.routeFits(a.v, guide.points, .95) ||
        !junction.canDivert(a.v, guide.crossings, guide.points)) continue;
      const driver = LaneDriving.create(a.v, network, ids, 7.6, true, junction);
      if (!driver) continue;
      a.ids = ids; a.guide = driver; a.driver = driver;
      return true;
    }
    return false;
  }

  function loadReport(withPending = false) {
    if (!loadStats) return null;
    const ordered=loadStats.samples.slice().sort((a,b)=>a-b);
    const pct=x=>ordered[Math.max(0,Math.ceil(ordered.length*x)-1)] ?? 0;
    const frames=loadStats.frame.slice().sort((a,b)=>a-b);
    return { scheduled:loadStats.scheduled, peak:loadStats.peak, samples:ordered.length, p50:pct(.5), p95:pct(.95),
      frameSamples:frames.length, fps:frames.length ? 1000*frames.length/frames.reduce((a,b)=>a+b,0) : null,
      frameP95:frames[Math.floor((frames.length-1)*.95)]??null, finishedByType:{...loadStats.types},
      junctions:junction?.report?.()??null, finished, rejected, outside, contacts, clock, ...(withPending ? {pending:[...active.values()].map(a=>({
        type:a.v.type,x:a.v.pos.x,z:a.v.pos.z,speed:a.v.speed,station:a.driver.telemetry?.station,reason:a.driver.telemetry?.reason,
        remaining:a.driver.telemetry?.remaining, owner:junction?.owner===a.v, entry:a.driver.crossings[0]?.entry,
      }))} : {}) };
  }

  // Mesmo passo de física em testes reproduzíveis e no quadro jogável.
  function advance(dt) {
    if (!cityTrafficLabMode || !active) return;
    const measure = isLoad() && !halted && active.size > 0 && loadStats.ticks++ % 3 === 0;
    const timed = benchmark && !halted;
    const timing = measure || timed ? performance.now() : 0;
    if (timed && benchmark.step === benchmarkUnlock) {
      if (!obstacle) { cancelBenchmark('A saída não estava bloqueada; comparação descartada.'); return; }
      toggleBlock();
    }
    T += dt;
    if (!halted) { clock += dt; updateTrafficLights(dt); dispatch(); dispatchPopulation(); }
    if (!benchmark && (!isDemo() || !overlook)) updatePlayer(dt);
    updateVehicles(dt); updateCarsExtra(dt); updateHeavyExtra(dt); updateFX(dt);
    if (!halted) for (const a of active.values()) {
      const t = a.driver.telemetry;
      if (isWorkshopFlow() && !a.baseline && !a.passed) {
        const crossing=a.driver.crossings.find(c=>c.junction===automaticRoute.junction);
        if (t.station>crossing.exit+vLen(a.v)/2+1) {
          a.passed=true;
          returnStats.passages.push(a.stream==='north'?'Via Principal':'Rua das Oficinas');
        }
      }
      if (t && !a.baseline && !a.returnState?.handoff) {
        const eligible = a.v !== player.car && !a.v.dead && a.v.mode === 'route';
        const sample = { ...t, speed: a.v.speed, dt, eligible };
        const suspected = stallMonitor.observe(a.v, sample);
        const result = recovery.update(a.v, { ...sample, suspected, allowDetour: scenario === 'recovery',
          reanchor: () => a.driver.reanchor(), divert: () => tryDetour(a) });
        if (result === 'detour') tell('Saída principal segue bloqueada: carro encontrou uma conversão livre.');
        if (result === 'reanchor') tell('Travamento suspeito: referência da faixa recalculada, sem mover o carro.');
      }
      complete(a);
    }
    if(!halted) completePopulation();
    if (clock >= sampledAt) { sample(); sampledAt = clock + .10; }
    if (isCity()) cityPeak=Math.max(cityPeak,active.size);
    if (isLoad()) loadStats.peak = Math.max(loadStats.peak,active.size);
    if (measure) {
      loadStats.samples[loadStats.cursor] = performance.now() - timing;
      loadStats.cursor = (loadStats.cursor+1)%1800;
    }
    if (timed) {
      if (benchmark.step >= benchmarkWarmup) benchmark.sim.push(performance.now()-timing);
      if (++benchmark.step === benchmarkSteps) finishBenchmarkLeg();
    }
  }

  function loop(now) {
    const frameTime = now-last;
    if (benchmark && (document.hidden || innerWidth!==benchmark.width || innerHeight!==benchmark.height))
      cancelBenchmark('A aba ou o tamanho da janela mudou; comparação descartada.');
    if (benchmark?.step>=benchmarkWarmup && frameTime>0) benchmark.frames.push(frameTime);
    const dt = Math.min(.065, Math.max(0, frameTime/1000)); last=now;
    if (isLoad() && !halted && active.size && !document.hidden && frameTime>0 && frameTime<1000) {
      loadStats.frame[loadStats.frameCursor]=frameTime; loadStats.frameCursor=(loadStats.frameCursor+1)%240;
    }
    residual += dt;
    while (residual >= 1/60) { advance(1/60); residual -= 1/60; }
    if (now > showAt) { updateMetrics(); renderBenchmark(); showAt = now + 250; }
    updateCamera(dt); placeSky();
    if (overlook && market) {
      const point = isDemo() ? zones[inspected].point : network.junctions.find(j => j.id === market.from).point;
      // updateVehicles culls against the player camera. The public demo has
      // three distant views; make their locally simulated cars visible.
      if (isDemo()) for (const [v] of active) v.mesh.visible = distance(v.pos,point) < 145;
      const other = isCity() ? zones[inspected].second : corridor ? network.junctions.find(j=>j.id===corridor.junctions[1]).point : point;
      // O mundo é desenhado no traçado visível; enquadrar os nós originais
      // deixava o cruzamento deslocado na câmera aérea de Porto Dourado.
      const first = posiçãoTraçada(curMap, point.x, point.z);
      const second = posiçãoTraçada(curMap, other.x, other.z);
      const x = (first.x+second.x)/2, z = (first.z+second.z)/2;
      const y = (point.y+other.y)/2;
      if (isDemo() && innerWidth >= 900)
        probeCamera.setViewOffset(innerWidth,innerHeight,-Math.min(200,innerWidth*.14),0,innerWidth,innerHeight);
      else if (probeCamera.view?.enabled) probeCamera.clearViewOffset();
      probeCamera.aspect = innerWidth / innerHeight; probeCamera.updateProjectionMatrix();
      const focusX = x + (isWorkshop() ? -10 : 7);
      probeCamera.position.set(focusX, y + (isCity() ? 111 : corridor ? 105 : isDemo() ? 82 : 75), z + 9);
      probeCamera.lookAt(focusX, y, z + 1);
      // A câmera aérea também observa o traçado de Porto. Usa a mesma
      // matriz por veículo; o shader não pode girar rodas e carroceria separados.
      renderizarMundo(probeCamera, curMap === 'porto');
    } else renderizarMundo(atualizarCameraTraçada());
    requestAnimationFrame(loop);
  }

  async function start(buildCity) {
    const panel = $('cityTrafficPanel'); panel.hidden = false;
    $('cityTrafficExit').onclick = () => {
      const url=new URL(location.href);
      url.searchParams.delete('entrada');
      history.replaceState(history.state,'',url);
      navigateLaboratory(false);
    };
    for (const id of ['Scenario','Reset','Pause','Block','View','Emergency']) $('cityTraffic'+id).disabled = true;
    try {
      for (const file of ['lane-driving','lane-junction','lane-bus','lane-road-pilot','lane-trailer','lane-stall-monitor','lane-recovery','lane-expansion','lane-junction-group','marco9-return']) {
        await new Promise((resolve,reject)=>{
          const s=document.createElement('script');s.src='js/'+file+'.js?v=citylab6';s.onload=resolve;s.onerror=reject;document.head.append(s);
        });
      }
      buildCity(); setMap('porto'); started = true;
      $('title').style.display = 'none'; $('hud').style.display = 'none'; $('minimap').style.display = 'none';
      peds.slice().forEach(p => removePed(p));
      tod = 12; wet = 0; updateEnv();
      for (const map of Object.keys(RUAS).filter(key=>MAPS[key]&&RUAS[key].length)) {
        const option=document.createElement('option'); option.value=map; option.textContent=MAPS[map].name;
        $('cityTrafficMap').append(option);
      }
      $('cityTrafficMap').onchange = reset;
      $('cityTrafficLoad').onchange = reset;
      $('cityTrafficWet').onchange = reset;
      const original = aiRoute;
      aiRoute = (v,dt) => {
        const a=active?.get(v)??populationActors.get(v);
        if (!a && v !== returnStats?.actor) return original(v,dt);
        if (halted) { v.speed = 0; v.turnRate = 0; return; }
        if (!a || a.baseline || a.returnState?.handoff) return original(v,dt);
        a.driver.step(dt);
        if (a.returnState && Marco9Return.commit(v,a.returnState,a.driver.telemetry.station)) {
          junction.unregister(v); stallMonitor.remove(v); recovery.remove(v);
          returnStats.handoff = {...a.returnState.handoff};
          tell('Volante devolvido à rota original. Verificando os próximos pontos.');
        }
      };
      for (const id of ['Scenario','Reset','Pause','Block','View','Emergency']) $('cityTraffic'+id).disabled = false;
      $('cityTrafficScenario').onchange = reset;
      const populate=$('cityTrafficPopulate');
      if(populate){
        populate.onchange=e=>setPopulation(e.target.checked);
        populate.addEventListener('click',e=>{if(e.detail>0)populate.blur();});
      }
      $('cityTrafficReset').onclick = reset;
      $('cityTrafficABRun').onclick = () => benchmark ? cancelBenchmark('Comparação cancelada.') : beginBenchmark();
      addEventListener('visibilitychange', () => {
        if(document.hidden && benchmark) cancelBenchmark('A aba ficou oculta; comparação descartada.');
      });
      $('cityTrafficPause').onclick = () => { halted = !halted; tell(halted ? 'Tráfego pausado. Seu carro continua sob seu controle.' : 'Tráfego retomado.'); updateControls(); updateMetrics(); };
      $('cityTrafficBlock').onclick = toggleBlock;
      addEventListener('keydown', e => {
        // No cenário demonstrativo só o botão transfere o volante; F/E
        // são interações do jogo normal e poderiam tirar o jogador do carro.
        if ((isDemo() || benchmark) && (e.code === 'KeyF' || e.code === 'KeyE')) e.stopImmediatePropagation();
      }, true);
      const physicsSelect=$('cityTrafficPhysics');
      let physicsPointer=false;
      physicsSelect.onpointerdown = () => { physicsPointer=true; };
      physicsSelect.onkeydown = () => { physicsPointer=false; };
      physicsSelect.onblur = () => { physicsPointer=false; };
      physicsSelect.onchange = () => {
        if(!canChoosePhysics())return;
        setCityVehiclePhysics(physicsSelect.value==='experimental');
        if(demoCar){demoCar.physicsV2=null;demoCar.steer=0;demoCar.turnRate=0;}
        updateDriverPhysics();
        tell('Física '+(physicsSelect.value==='experimental'?'experimental':'atual')+' no carro verde. O trânsito continua.');
        // Após clicar na opção, WASD volta ao jogo. Pelo teclado, mantenha o foco acessível.
        if(physicsPointer)physicsSelect.blur();
      };
      $('cityTrafficZone').onchange = () => { inspected = Number($('cityTrafficZone').value); updateControls(); };
      $('cityTrafficView').onclick = () => {
        overlook = !overlook;
        if (isDemo() && demoCar) {
          if (overlook) { demoCar.speed = 0; demoCar.turnRate = 0; demoCar.mode = 'parked'; demoCar.steer=0; demoCar.physicsV2=null; }
          else if (!demoCar.dead) { enterCar(demoCar); $('msg').style.opacity = 0; }
          tell(overlook ? 'Câmera aérea. O trânsito não foi reiniciado.' :
            'Você dirige o carro verde. Use WASD/setas; o trânsito segue ativo.');
        }
        updateControls();
      };
      $('cityTrafficEmergency').onchange = () => { for (const v of active.keys()) if (v.type === 'ambulance')
        v.emergencyResponse = $('cityTrafficEmergency').checked; };
      for (const button of panel.querySelectorAll('button')) button.addEventListener('click', e => {
        if (e.detail) button.blur();
      });
      if(new URLSearchParams(location.search).get('entrada')==='cidade') $('cityTrafficScenario').value='citysim';
      reset(); last=performance.now(); requestAnimationFrame(loop);
    } catch(error) { console.error(error); tell('Não foi possível carregar o laboratório de trânsito. Volte ao menu para tentar de novo.'); }
  }
  const average = a => a.length ? a.reduce((sum,x)=>sum+x,0)/a.length : null;
  const p95 = a => a.length ? [...a].sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1] : null;

  function renderBenchmark() {
    const out=$('cityTrafficABResult');
    if (benchmark) {
      const elapsed=Math.floor(benchmark.step/60);
      out.textContent = 'Rodada '+benchmark.mode+' · '+elapsed+' / 36 s simulados. Mantenha a aba visível.';
    } else if (benchmarkResults.length) {
      const num=(x,d)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
      out.textContent=benchmarkResults.map(r=>r.mode+' · '+num(r.meanStep,2)+' ms/passo em média (p95 '+num(r.p95Step,2)+') · '+
        (r.fps===null?'sem medição de quadros':num(r.fps,1)+' FPS (p95 '+num(r.frameP95,1)+' ms/quadro)')+
        ' · '+r.finished+'/3 concluídos · '+r.contacts+' contatos · '+r.outside+' saídas da via').join(' | ');
    }
  }

  function beginBenchmark() {
    if (!isWorkshopFlow() || document.hidden) return;
    benchmarkResults=[];
    const order=nextBenchmarkOrder;
    nextBenchmarkOrder=order.slice().reverse();
    const width=innerWidth,height=innerHeight;
    benchmark={order,width,height,mode:order[0],step:0,sim:[],frames:[]};
    startBenchmarkLeg();
  }

  function startBenchmarkLeg() {
    overlook=true;
    $('cityTrafficPhysics').value='current';
    reset();
    renderBenchmark();
  }

  function finishBenchmarkLeg() {
    const {mode,step,sim,frames,width,height,order}=benchmark;
    benchmarkResults.push({mode,simSteps:step,samples:sim.length,meanStep:average(sim),p95Step:p95(sim),
      frames:frames.length,fps:frames.length?1000/average(frames):null,frameP95:p95(frames),
      width,height,finished,contacts,outside,refused:rejected});
    if(benchmarkResults.length<order.length) {
      benchmark={order,width,height,mode:order[1],step:0,sim:[],frames:[]};
      startBenchmarkLeg();
    } else {
      benchmark=null;
      updateControls(); renderBenchmark();
    }
  }

  function cancelBenchmark(message) {
    benchmark=null; benchmarkResults=[];
    reset();
    $('cityTrafficABResult').textContent=message;
  }

  function workshopBenchmarkReport() {
    return {mode:benchmark?.mode ?? null, step:benchmark?.step ?? null, results:benchmarkResults.map(r=>({...r}))};
  }

  function workshopReturnReport() {
    if (!returnStats) return null;
    const {actor, ...result} = returnStats;
    return {...result, passages:[...result.passages], contacts, outside, finished, refused:rejected,
      ...(isWorkshopFlow() ? {waits:{...junction?.metrics},actors:[...active.values()].map(a=>({
        stream:a.stream,x:a.v.pos.x,z:a.v.pos.z,speed:a.v.speed,
        station:a.driver.telemetry.station, entry:a.driver.crossings.find(c=>c.junction===automaticRoute.junction).entry, reason:a.driver.telemetry.reason,
      }))} : {})};
  }
  return { start, advance, updateMetrics, loadReport, visualReport, populationReport, workshopReturnReport, workshopBenchmarkReport };
})();


// A entrada direta usa o mesmo laboratório, sem abrir campanha ou salvar progresso.
$('btnCitySimulator').onclick=()=>{
  const url=new URL(location.href);
  url.searchParams.set('mode','laboratory');
  url.searchParams.set('cenario','transito');
  url.searchParams.set('entrada','cidade');
  location.href=url.href;
};
