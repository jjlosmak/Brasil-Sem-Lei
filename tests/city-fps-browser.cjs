'use strict';
const assert=require('node:assert/strict');

module.exports=async function testLabFps(page,url) {
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    localStorage.setItem('bc_gfx','1');
    if(!new URLSearchParams(location.search).has('cenario'))window.requestAnimationFrame=()=>0;
  });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>
    r.fulfill({path:require.resolve('three/build/three.min.js'),contentType:'text/javascript'}));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:80000});
  const start=page.getByRole('button',{name:'Medir FPS (20 s)',exact:true});
  assert(!await start.isVisible());
  await page.getByRole('button',{name:'LABORATÓRIO DE TRÂNSITO',exact:true}).click();
  await start.waitFor({timeout:80000});
  await page.getByRole('button',{name:'Câmera do jogador',exact:true}).click();
  await start.click();
  await page.getByRole('button',{name:'Pausar tráfego',exact:true}).click();
  const output=page.locator('#cityTrafficFpsResult');
  await page.getByText('Medição cancelada: a configuração mudou.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Retomar tráfego',exact:true}).click();
  await start.click();
  await page.waitForFunction(()=>document.querySelector('#cityTrafficFpsResult').textContent.includes('FPS médios'),null,{timeout:65000});
  const result=await output.textContent();
  assert.match(result,/^\d+,\d FPS médios · 95% dos quadros em até \d+,\d ms/);
  assert.match(result,/Porto Dourado · Fluxo misto · câmera do jogador · física atual/);
  assert(await start.isEnabled());
  assert.deepEqual(errors,[]);
  console.log('Medição real de teste em Chromium (não no PC de jogo): '+result);
};
