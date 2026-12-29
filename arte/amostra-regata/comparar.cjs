// node comparar.cjs saida.jpg altura ref.jpg=render.png ...  -> print à esquerda, Blender à direita, mesma escala
const nav=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,o,W,...f]=process.argv,w=+W,h=Math.round(w*1.55),b=await chromium.launch(nav),p=await b.newPage({viewport:{width:w*2,height:400}});
const u=a=>`data:image/${a.endsWith('png')?'png':'jpeg'};base64,${fs.readFileSync(a).toString('base64')}`;
const cel=(x,l)=>`<div>${x}<span>${l}</span></div>`;const pares=f.map(x=>x.split('='));
// recorte do print: x 160..960 , y 385..1935 dos 1159x2576
const k=w/1000;
await p.setContent(`<style>body{margin:0;background:#232120;display:grid;grid-template-columns:repeat(2,${w}px)}div{position:relative;height:${h}px;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#6a6560,#232120 70%)}img{position:absolute}span{position:absolute;left:12px;top:10px;color:#fff;font:600 ${w*.05}px Segoe UI,Arial;text-shadow:0 2px 6px #000}</style>`+
pares.map(([a,c])=>cel(`<img src="${u(a)}" style="width:${1159*k}px;left:${-75*k}px;top:${-390*k}px">`,'Teu modelo')+cel(`<img src="${u(c)}" style="height:${h*1.055}px;left:50%;transform:translateX(-50%);top:${-h*.025}px">`,'No Blender')).join(''));
await p.waitForTimeout(900);await p.screenshot({path:o,fullPage:true,type:'jpeg',quality:92});await b.close();})();
