'use strict';

// Diagnóstico opt-in: usa os veículos que já existem, nunca chama driver.step().
const Marco9Shadow = (() => {
  const radius=28, period=250;
  const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const mount=document.createElement('section');
  mount.id='marco9Shadow';
  mount.setAttribute('aria-label','Marco 9: diagnóstico de trânsito');
  mount.style.cssText='position:fixed;right:12px;top:118px;z-index:19;background:#102336ef;color:#eef7ff;border:1px solid #65859a;border-radius:10px;padding:12px;width:min(285px,calc(100vw - 48px));font:14px/1.4 system-ui;box-shadow:0 5px 18px #0008';
  mount.innerHTML='<strong>Marco 9 · Mercado × Oficinas</strong><div style="margin-top:7px"><label>Modo do piloto <select style="width:100%;margin-top:3px"><option value="off">Desligado</option><option value="a">A · Medir trânsito atual</option><option value="b">B · Comparar com as faixas (sombra)</option></select></label></div><p style="margin:8px 0 0" id="marco9ShadowSummary"></p>';
  document.body.append(mount);
  const control=mount.querySelector('select'),summary=mount.querySelector('p');
  let mode='off', model, pilot, readers=new Map(), seen=new WeakSet(), stats;
  let timer=0, selection=0;
  const fresh=()=>({ticks:0,samples:0,vehicles:0,stopped:0,offRoad:0,compared:0,holdMoving:0,holdStopped:0,
    proceedStopped:0,proceedMoving:0,refused:0,reasons:{},refusedPaths:{},meanMs:0,maxMs:0});
  stats=fresh();

  function project(points,p,heading) {
    const fx=-Math.sin(heading),fz=-Math.cos(heading);
    let best=null, travelled=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,span=Math.hypot(dx,dz);
      if(span<.001) continue;
      const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(span*span)));
      const offset=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
      const alignment=Number.isFinite(heading)?(fx*dx+fz*dz)/span:1;
      if(alignment>.56&&(!best||offset<best.offset))best={offset,station:a.station===undefined?travelled+t*span:a.station+(b.station-a.station)*t};
      travelled+=span;
    }
    return best&&{...best,length:travelled};
  }

  function setup(){
    const network=marketLaneNetwork();
    const market=network?.lanes.find(l=>network.roads.some(r=>r.pilot&&r.id===l.roadId));
    const node=network?.junctions.find(j=>j.id===market?.from);
    if(!node) return null;
    const incoming=network.lanes.filter(l=>l.to===node.id);
    if(!incoming.some(l=>network.roads.find(r=>r.id===l.roadId)?.name==='Rua das Oficinas'))return null;
    const outgoing=network.lanes.filter(l=>l.from===node.id);
    const links=new Set(network.connections.filter(c=>c.junction===node.id).map(c=>JSON.stringify([c.from,c.to])));
    const names=new Map(network.roads.map(r=>[r.id,r.name]));
    return {network,node,incoming,outgoing,links,names};
  }

  function matchup(v){
    const path=v.route;
    if(v.mode!=='route'||!v.ruaLocal||!path?.length||vLen(v)>5||vHalfW(v)>1.15)return null;
    let entry=null;
    for(const lane of model.incoming){
      const p=project(lane.points,v.pos,v.heading);
      if(p&&p.offset<2.5&&(!entry||p.offset<entry.offset))entry={lane,...p};
    }
    if(!entry||entry.length-entry.station>24)return null;
    const here=model.node.point;
    let near=false, next=null, heading, range=0, prev=v.pos;
    for(let k=0;k<Math.min(path.length,55);k++) {
      const p=path[(v.ri+k)%path.length];
      range+=d(prev,p);
      if(range>48)break;
      if(d(here,p)<9.7)near=true;
      else if(near&&d(here,p)>12&&d(prev,p)>.2){
        next=p;
        heading=Math.atan2(prev.x-p.x,prev.z-p.z);
        break;
      }
      prev=p;
    }
    if(!next)return null;
    const choices=model.outgoing.filter(out=>out.roadId!==entry.lane.roadId).flatMap(out=>{
      const p=project(out.points,next,heading);
      return p&&p.offset<2.75?[{out,...p}]:[];
    }).sort((a,b)=>a.offset-b.offset);
    if(!choices.length||choices[1]&&choices[1].offset-choices[0].offset<.7)return null;
    const ids=[entry.lane.id,choices[0].out.id];
    const key=JSON.stringify(ids);
    let a=readers.get(v);
    if(a?.key!==key){
      if(a)pilot.unregister(v);
      const guide=model.links.has(key)?LaneDriving.create(v,model.network,ids):null;
      const refused=!guide?.crossings.length?'semConexaoValidada':
        !LaneDriving.routeFits(v,guide.points,.85)?'geometriaDaConversao':null;
      const exit=choices[0].out;
      a={key,guide,refused,path:model.names.get(entry.lane.roadId)+' → '+model.names.get(exit.roadId)+' ('+exit.end.x+', '+exit.end.z+')'};
      if(!refused)pilot.register(v,guide.crossings,guide.points);
      readers.set(v,a);
    }
    if(a.refused)return {v,refused:a.refused,path:a.path};
    const p=project(a.guide.points,v.pos,v.heading);
    if(!p||p.offset>2.5)return null;
    const crossing=a.guide.crossings[0];
    // A comparação vale antes de ingressar. Não declaramos infração
    // no quadro instantâneo em que o carro ainda pode estar frenando.
    if(p.station>crossing.entry+.2 || p.station<crossing.entry-28)return null;
    return {v,station:p.station};
  }

  function note(){
    if(mode==='off'||!model||!started||paused||indoor||curMap!=='porto')return;
    const begin=performance.now();
    const actors=vehicles.filter(v=>v!==player.car&&v.driver&&!v.dead&&Math.abs(v.pos.y-model.node.point.y)<1.5&&
      d(v.pos,model.node.point)<=radius);
    const proposals=new Map();
    for(const v of actors){
      if(!seen.has(v)){seen.add(v);stats.vehicles++;}
      stats.samples++;
      if(Math.abs(v.speed)<.7)stats.stopped++;
      if(trafficOffRoad(v,v.pos.x,v.pos.z,v.heading))stats.offRoad++;
      if(mode==='b'){const found=matchup(v);if(found)proposals.set(v,found);}
    }
    if(pilot){
      for(const v of readers.keys())if(!proposals.has(v)){pilot.unregister(v);readers.delete(v);}
      // Atualiza os candidatos mais adiantados antes dos seguidores.
      for(const {v,station,refused,path} of [...proposals.values()].sort((a,b)=>(b.station??0)-(a.station??0))){
        if(refused){
          stats.compared++;stats.refused++;
          stats.reasons[refused]=(stats.reasons[refused]??0)+1;
          stats.refusedPaths[path]=(stats.refusedPaths[path]??0)+1;
          continue;
        }
        const limit=pilot.speedLimit(v,station,2.35);
        const reason=pilot.holdReason(v);
        const stop=reason&&Number.isFinite(limit)&&limit<.7;
        const moving=Math.abs(v.speed)>=.7;
        stats.compared++;
        if(stop)stats[moving?'holdMoving':'holdStopped']++;
        else stats[moving?'proceedMoving':'proceedStopped']++;
        if(reason)stats.reasons[reason]=(stats.reasons[reason]??0)+1;
      }
    }
    stats.ticks++;
    const ms=performance.now()-begin;
    stats.meanMs+=(ms-stats.meanMs)/stats.ticks;stats.maxMs=Math.max(stats.maxMs,ms);
  }

  function report(){
    const place=model?.node.point;
    return {mode,place:place?{x:place.x,z:place.z}:null,radius,ticks:stats.ticks,samples:stats.samples,
      vehicles:stats.vehicles,stopped:stats.stopped,offRoad:stats.offRoad,compared:stats.compared,
      holdMoving:stats.holdMoving,holdStopped:stats.holdStopped,proceedStopped:stats.proceedStopped,refused:stats.refused,
      proceedMoving:stats.proceedMoving,reasons:{...stats.reasons},refusedPaths:{...stats.refusedPaths},meanMs:stats.meanMs,maxMs:stats.maxMs};
  }

  function render(){
    if(mode==='off'){summary.textContent='Desligado. Trânsito original, sem coleta.';return;}
    if(!model){summary.textContent='Malha do cruzamento não disponível.';return;}
    if(!started||curMap!=='porto'||indoor){
      summary.textContent='Entre na campanha e visite a Travessa do Mercado, em Porto Dourado.';return;
    }
    const nearby=d(player.pos,model.node.point)<=75;
    summary.textContent=(nearby?'Mercado × Oficinas. ':'Dados somente no cruzamento, mesmo à distância. ')+
      stats.vehicles+' NPCs · '+stats.samples+' leituras · '+stats.offRoad+' leituras fora da via.'+
      (mode==='b'?' '+stats.compared+' comparações · '+stats.refused+' leituras de rota não aprovada · '+stats.holdMoving+
        ' leituras andando quando a faixa sugeria parar. Sombra: não assume o volante.':' Nenhuma regra experimental em uso.');
  }

  const loading=new Map();
  function load(file){
    if(!loading.has(file)){
      loading.set(file,new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='js/'+file+'.js?v=marco9-1';
        script.onload=resolve;
        script.onerror=()=>{script.remove();loading.delete(file);reject(new Error('Falha ao carregar '+file));};
        document.head.append(script);
      }));
    }
    return loading.get(file);
  }

  async function selectMode(value){
    const token=++selection;
    clearInterval(timer);timer=0;mode='off';pilot=null;readers=new Map();seen=new WeakSet();stats=fresh();
    if(value==='off'){render();return;}
    summary.textContent='Preparando a observação…';
    model??=setup();
    if(value==='b'&&model){
      for(const file of ['lane-driving','lane-junction']) await load(file);
      if(token!==selection)return;
      // A reserva pertence apenas a este observador; não se comunica com a IA.
      const point=model.node.point;
      const signalized=ROADS.includes(point.x)&&ROADS.includes(point.z);
      const priorityRoadIds=RUAS.porto.filter(r=>r.backbone).map(r=>r.map+':'+r.from+':'+r.to);
      pilot=LaneJunction.create(model.network,model.node.id,{
        signalState:signalized?axis=>lightState(axis):null,priorityRoadIds});
    }
    if(token!==selection)return;
    mode=value;
    timer=setInterval(()=>{if(!document.hidden)note();render();},period);
    render();
  }

  control.addEventListener('change',()=>{
    const task=selectMode(control.value), token=selection;
    task.catch(()=>{
      if(token!==selection)return;
      mode='off';control.value='off';summary.textContent='Falha ao carregar a comparação. O trânsito original não mudou.';
    });
  });
  render();
  return {report,note};
})();
