'use strict';
// ===================== MAPAS (base) =====================
// Base do sistema de regiões. As cidades Vila Aurora (z=+6000) e São Bento do Sertão (z=-6000)
// ainda serão construídas aqui — por enquanto só Porto Dourado existe.
const VZ=6000,SZ=-6000;
const MAPS={porto:{name:'Porto Dourado'},vila:{name:'Vila Aurora',oz:VZ},sertao:{name:'São Bento do Sertão',oz:SZ}};
let curMap='porto';
const portoGroup=new THREE.Group();scene.add(portoGroup);
const mapGroups={vila:new THREE.Group(),sertao:new THREE.Group()};scene.add(mapGroups.vila);scene.add(mapGroups.sertao);
function regionOf(x,z){return z>4000?'vila':z<-4000?'sertao':x>2500?'int':'porto';}
// morro da Vila Aurora: terraços de 2 m a cada 10 m, com escadaria no meio (|x|<3)
function vilaHeight(x,z){const lz=z-VZ;if(lz>=-40)return 0;if(Math.abs(x)<3)return clamp((-40-lz)*0.2,0,12);return Math.min(6,Math.floor((-40-lz)/10)+1)*2;}
// calçadão com ondas pretas e brancas
TEX.calcadao=canvasTex(32,32,(g)=>{g.fillStyle='#f2f0ea';g.fillRect(0,0,32,32);g.fillStyle='#1e1e22';
  for(let x=0;x<32;x++){const y=Math.round(8+Math.sin(x/32*Math.PI*2)*5);g.fillRect(x,y,1,6);g.fillRect(x,(y+16)%32,1,6);}});
