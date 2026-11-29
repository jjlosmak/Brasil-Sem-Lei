'use strict';
// ===================== VIDA NOS BAIRROS NOVOS =====================
// Alto da Saudade: pedestres subindo e descendo a calçada da ladeira (com volta no balão), gente na Escadaria do Rosário
// e na Rua das Lavadeiras. Beira-Mar: caminhada no calçadão e na calçada dos prédios.
const VIDA={peds:[],cars:[]};
// pontos da calçada (lado +1 = direita de quem sobe), a cada ~6 m
function vidaWalk(S,i0,i1,side){const out=[],st=i1>=i0?1:-1,o=LAD.HW+0.8;/* longe dos postes (ficam na beira de fora da calçada) */for(let i=i0;st>0?i<=i1:i>=i1;i+=st*6){const p=S[i];out.push({x:p.x-p.tz*side*o,z:p.z+p.tx*side*o});}return out;}
function vidaSpawn(){if(typeof LAD==='undefined'||!LAD.road2)return;const rnd=ladRand(4411),S=LAD.road.S,Q=LAD.road2.S,E=S.length-1,B=LAD.balao;
  // ladeira: sobe por um lado, contorna o balão pelo anel de calçada e desce pelo outro
  const ring=[];const a0=Math.atan2(S[E-12].z-B.z,S[E-12].x-B.x);for(let k=0;k<=10;k++){const a=a0-0.5-k*(Math.PI*2-1)/10;ring.push({x:B.x+Math.cos(a)*(B.r+LAD.SW*0.55),z:B.z+Math.sin(a)*(B.r+LAD.SW*0.55)});}
  const half=vidaWalk(S,8,E-14,1).concat(ring,vidaWalk(S,E-14,8,-1)),loop=half.concat(half.slice(1,-1).reverse());// vai e volta, sem atravessar a rua lá embaixo
  for(let k=0;k<7;k++){const ri=Math.floor(rnd()*loop.length),r=loop.slice(ri).concat(loop.slice(0,ri)),p=spawnPed(r[0].x,r[0].z,{route:r});p.ri=0;p.tgt=r[0];VIDA.peds.push(p);}
  // escadaria: sobe todos os lances (atravessando as voltas da ladeira) e desce de novo
  const up=[];for(const st of LAD.stairs){up.push({x:st.x+0.52,z:st.zs-0.2},{x:st.x+0.52,z:st.ze+0.2});}const down=up.slice().reverse().map(q=>({x:q.x-1.04,z:q.z}));/* entre os balizadores */
  for(let k=0;k<4;k++){const r=up.concat(down),ri=Math.floor(rnd()*r.length),rr=r.slice(ri).concat(r.slice(0,ri)),p=spawnPed(rr[0].x,rr[0].z,{route:rr});VIDA.peds.push(p);}
  // Rua das Lavadeiras: vai e volta pela calçada
  {const h=vidaWalk(Q,8,Q.length-8,1),r=h.concat(h.slice(1,-1).reverse());for(let k=0;k<2;k++){const ri=Math.floor(rnd()*r.length),rr=r.slice(ri).concat(r.slice(0,ri));VIDA.peds.push(spawnPed(rr[0].x,rr[0].z,{route:rr}));}}
  // Beira-Mar: calçadão e calçada dos prédios
  if(typeof AVB!=='undefined'){for(let k=0;k<6;k++){const x=156+rnd()*9;VIDA.peds.push(spawnPed(x,AVB.ZS+4+rnd()*(AVB.ZE-AVB.ZS),{line:{x,z1:AVB.ZS+2,z2:AVB.ZE+4}}));}
    for(let k=0;k<3;k++){const x=126.4;VIDA.peds.push(spawnPed(x,AVB.ZS+4+rnd()*(AVB.ZE-AVB.ZS),{line:{x,z1:AVB.ZS+2,z2:AVB.ZE+4}}));}}}
{const sm0=spawnMapLife;spawnMapLife=function(){const r=sm0.apply(this,arguments);vidaSpawn();return r;};}
