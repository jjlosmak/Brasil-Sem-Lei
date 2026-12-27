// node arte/fotos/grade.cjs saida.png colunas largura fotos...
const navegador=process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'msedge'};
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,o,c,w,...f]=process.argv,b=await chromium.launch(navegador),p=await b.newPage({viewport:{width:c*w,height:Math.ceil(f.length/c)*w}});
await p.setContent('<body style="margin:0;font-size:0">'+f.map(f=>`<img width=${w} height=${w} src="data:image/${f.endsWith('png')?'png':'jpeg'};base64,${fs.readFileSync(f).toString('base64')}">`).join(''));await p.waitForTimeout(400);await p.screenshot({path:o});await b.close();})();
