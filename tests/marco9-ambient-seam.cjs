'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');

module.exports=async function seam(first,url,artifacts){
  const seed=Number(process.env.BSL_QA_SEED??20261203);
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff);
  const save='{"story":5,"money":1234,"st":{"intro":true},"map":"sertao"}';
  const browser=first.context().browser(),errors=[],cases=[];
  async function boot(page,ambient){
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
      r=>r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
    await page.addInitScript(({seed,save})=>{
      let s=seed;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      requestAnimationFrame=()=>0;localStorage.setItem('santaesperanca_save_v1',save);
    },{seed,save});
    await page.goto(url+'/?marco9=campanha'+(ambient?'&ambient=sertao':''),{waitUntil:'domcontentloaded',timeout:80000});
    await page.evaluate(()=>{requestLock=()=>{};initAudio=()=>{};});
    await page.getByRole('button',{name:/CONTINUAR/}).waitFor({timeout:80000});
  }

  // Igual aos limites conservadores de retomada do piloto. Isto avalia
  // apenas uma emenda reta para o mesmo alvo físico, não procura retorno.
  function survey(v,course){
    const {x,z}=v.pos,fx=-Math.sin(v.heading),fz=-Math.cos(v.heading);
    const foot=(px,pz,dx,dz)=>{
      const l=vLen(v)/2,w=vHalfW(v);
      for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
        const f=(i-6)*l/6,b=(j-3)*w/3;
        if(!trafficRoad(px+f*dx-b*dz,pz+f*dz+b*dx))return false;
      }
      // Replica os dois discos de carCircles na pose hipotética.
      const o=v.parts.L/2-.9;
      return ![-o,o].some(d=>colliders.some(k=>circleAABB(px+d*dx,pz+d*dz,1.05,k)));
    };
    let nearest=null,near=0,heading=0,target=0,eligible=null;
    for(const e of course.edges){
      const {a,b,i,strand}=e,dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz);
      if(n<.1)continue;
      const rx=x-a.x,rz=z-a.z,ux=dx/n,uz=dz/n;
      const along=Math.max(0,Math.min(n,rx*ux+rz*uz));
      const dist=Math.hypot(rx-along*ux,rz-along*uz);
      const yaw=Math.abs(wrapAng(Math.atan2(-dx,-dz)-v.heading));
      const view={i,strand,dist,yaw};
      if(!nearest||dist<nearest.dist)nearest=view;
      if(dist>.55)continue;
      near++;
      if(yaw>.22)continue;
      heading++;
      const ax=(b.x-x)*fx+(b.z-z)*fz,lat=Math.abs((b.x-x)*fz-(b.z-z)*fx);
      if(ax<.85||ax>4.5||lat>.55)continue;
      target++;
      if(!foot(x,z,fx,fz)||!foot(b.x,b.z,ux,uz)||!foot((b.x+x)/2,(b.z+z)/2,ux,uz))continue;
      eligible??={...view,ax,lat};
    }
    return {nearest,near,heading,target,eligible};
  }

  let reference;
  try{
    await boot(first,true);
    reference=await first.evaluate(`(() => {
      const survey=${survey};
      return Marco9Ambient.report().filter(([v])=>v.type==='pickup'||v.type==='fusca').map(([v,meta])=>{
        const route=v.route,edges=[];
        for(const leg of RUAS_LOOP_STEPS.get(route)??[]){
          for(let i=leg.start+1;i<leg.turn-1;i++){
            const a=route[i-1],b=route[i];
            if(!a.turn&&!b.turn&&!a.stop&&!b.stop)
              edges.push({a,b,i,strand:leg.inArc.road.name+'/'+leg.inArc.dir});
          }
        }
        const course={type:v.type,edges,arcs:meta.arcs};
        return {...course,birth:{x:v.pos.x,z:v.pos.z,heading:v.heading,ri:v.ri,
          state:survey(v,course)},neighborhoodSize:vehicles.length};
      });
    })()`);
  }finally{await first.close();}
  assert.deepEqual(reference.map(x=>x.type).sort(),['fusca','pickup']);
  assert(reference.every(x=>x.arcs.length>=3&&x.edges.length>2&&x.birth.state.eligible&&x.neighborhoodSize>20),
    'Nascimento de referência sem alvo compatível: '+JSON.stringify(reference.map(x=>[x.type,x.birth,x.edges.length])));

  for(const weather of [0,2])for(const dwell of [0,4]){
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    try{
      await boot(page,false);
      await page.evaluate(({weather,dwell})=>{
        setWeather(weather,true);T=0;TL.t=0;
        for(let f=0;f<dwell*60;f++){T+=1/60;updateTrafficLights(1/60);updateVehicles(1/60);updatePeds(1/60);}
      },{weather,dwell});
      await page.getByRole('button',{name:/CONTINUAR/}).click({timeout:80000});
      const result=await page.evaluate(`(() => {
        const survey=${survey},reference=${JSON.stringify(reference)},dwell=${dwell},weather=${weather};
        if(curMap!=='sertao'||Marco9Ambient.enabled||Marco9Campaign.report().wanted)
          throw Error('Amostra legada não pode usar a variante nem o piloto');
        setWeather(weather,true);
        const stock=vehicles.slice(),legacy=MAPS.sertao.route,routeBefore=JSON.stringify(legacy);
        const classic=stock.filter(v=>v.route===legacy&&reference.some(r=>r.type===v.type));
        const records=classic.map(v=>({v,course:reference.find(r=>r.type===v.type),initial:null,minDist:null,
          near:0,aligned:0,target:0,eligible:0,firstEligible:null,minYawAtNear:null,segments:[],stillOnRoute:true}));
        const sample=()=>{
          for(const a of records){
            const s=survey(a.v,a.course),v=a.v;
            a.initial??={x:v.pos.x,z:v.pos.z,h:v.heading,ri:v.ri,reading:s};
            if(s.nearest&&(!a.minDist||s.nearest.dist<a.minDist.dist))
              a.minDist={...s.nearest,t:T,x:v.pos.x,z:v.pos.z};
            if(s.nearest&&s.nearest.dist<=.55)
              a.minYawAtNear=Math.min(a.minYawAtNear??Infinity,s.nearest.yaw);
            a.near+=Number(s.near>0);a.aligned+=Number(s.heading>0);a.target+=Number(s.target>0);
            a.stillOnRoute&&=v.route===legacy;
            if(s.eligible){
              a.eligible++;a.firstEligible??={t:T,x:v.pos.x,z:v.pos.z,speed:v.speed,ri:v.ri,...s.eligible};
              let segment=a.segments.at(-1);
              if(!segment||T-segment.end>.025){segment={start:T,end:T,frames:0};a.segments.push(segment);}
              segment.end=T;segment.frames++;
            }
          }
        };
        sample();
        for(let f=0;f<24*60;f++){T+=1/60;step(1/60);sample();}
        return {weather,dwell,wet,originals:stock.length,allPresent:stock.every(v=>vehicles.includes(v)),
          sameRoute:routeBefore===JSON.stringify(MAPS.sertao.route),
          save:localStorage.getItem('santaesperanca_save_v1'),
          actors:records.map(({v,course,...r})=>({type:v.type,...r,
            final:{x:v.pos.x,z:v.pos.z,h:v.heading,ri:v.ri,speed:v.speed}}))};
      })()`);
      cases.push(result);
    }finally{await page.close();}
  }
  await fs.writeFile(path.join(artifacts,`marco9-ambient-seam-${seed}.json`),JSON.stringify({seed,reference,cases,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  assert.equal(cases.length,4);
  for(const c of cases){
    assert(c.allPresent&&c.sameRoute&&c.save===save&&(c.weather?c.wet>.05:c.wet===0));
    assert.deepEqual(c.actors.map(x=>x.type).sort(),['fusca','pickup']);
    assert(c.actors.every(v=>v.stillOnRoute&&v.minDist&&Number.isFinite(v.minDist.dist)));
  }
  console.log(JSON.stringify({seed,cases:cases.map(c=>({...c,save:undefined}))}));
};
