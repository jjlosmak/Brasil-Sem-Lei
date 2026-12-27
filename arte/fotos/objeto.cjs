// Vê um modelo exportado dentro do jogo, sem mexer no jogo. node arte/fotos/objeto.cjs arquivo.js CONSTANTE peca prefixo nivel cinema
const fs=require('fs');const [,,arq,constante,peca,pre,nivel,cin]=process.argv;process.argv.splice(2,9,pre,nivel,cin);
let s=fs.readFileSync(__dirname+'/lucas.cjs','utf8');const a=s.indexOf(" agir({});corpo('corpo')"),z=s.indexOf(' return out;});');
s=s.slice(0,a)+` (0,eval)(MODELO_FONTE);const M=abrirModelo((0,eval)('${constante}'));for(let i=0;i<100&&!M.pronto;i++)await new Promise(r=>setTimeout(r,50));
 const fosco=new THREE.MeshLambertMaterial({map:M.textura,vertexColors:true}),mats=new Proxy({},{get:()=>fosco}),g=montarPeca(M,'${peca}',mats,scene,X,.15,Z);
 let t=0;g.traverse(m=>{if(m.geometry)t+=m.geometry.index.count/3;});const c=new THREE.Box3().setFromObject(g),k=c.getSize(new THREE.Vector3()),d=Math.max(k.x,k.y,k.z)*1.5+.7,h=k.y/2;
 out.info={triangulos:t,malhas:g.children.length,tamanho:k.toArray().map(v=>+v.toFixed(2))};player.group.visible=false;
 foto('frente',[-d*.55,h+d*.45,-d],[0,h,0],40);foto('costas',[d*.6,h+d*.4,d],[0,h,0],40);foto('perto',[-d*.3,h+d*.25,-d*.5],[0,h,0],36);
`.replace('MODELO_FONTE',()=>JSON.stringify(fs.readFileSync(arq,'utf8').replace(/^const /m,'var ').replace("'use strict';",'')))+s.slice(z);
const t=__dirname+'/_tmp_o.cjs';fs.writeFileSync(t,s);require(t);fs.unlinkSync(t);
