'use strict';
// Monta o jogo.
//   npm run montar     carimba os arquivos no index.html e cria dist/, a pasta pronta para mandar a alguém
//   npm run carimbar   só carimba o index.html
// O carimbo (?v=) sai do conteúdo do arquivo: mudou o arquivo, mudou o carimbo, e o navegador não usa versão velha.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const raiz=path.resolve(__dirname,'..'),index=path.join(raiz,'index.html');
const carimbo=arquivo=>createHash('sha256').update(fs.readFileSync(arquivo,'utf8').replace(/\r\n/g,'\n')).digest('hex').slice(0,8);
function carimbar(html){
  return html.replace(/(<script\b[^>]*\bsrc=")((?:js|assets)\/[^"?]+)(?:\?v=[^"]*)?(")/g,(_,a,nome,b)=>a+nome+'?v='+carimbo(path.join(raiz,nome))+b);
}
module.exports={carimbar};
if(require.main===module){
  const antes=fs.readFileSync(index,'utf8'),depois=carimbar(antes);
  if(antes!==depois)fs.writeFileSync(index,depois);
  console.log(antes===depois?'Carimbos já estavam certos.':'Carimbos atualizados no index.html.');
  if(!process.argv.includes('--so-carimbo')){
    const dist=path.join(raiz,'dist');fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
    fs.copyFileSync(index,path.join(dist,'index.html'));
    for(const pasta of ['js','assets'])fs.cpSync(path.join(raiz,pasta),path.join(dist,pasta),{recursive:true});
    const tamanho=fs.readdirSync(dist,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).reduce((s,f)=>s+fs.statSync(path.join(f.parentPath,f.name)).size,0);
    console.log('Jogo montado em dist/, '+(tamanho/1e6).toFixed(1).replace('.',',')+' MB. Abra dist/index.html para jogar.');
  }
}
