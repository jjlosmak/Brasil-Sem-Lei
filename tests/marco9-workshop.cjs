'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');

module.exports = async function workshop(page, url, artifacts) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('404')) console.error(message.text()); });
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', r =>
    r.fulfill({path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript'}));
  const save = '{"story":5,"money":1234,"st":{"intro":true},"map":"porto"}';
  await page.addInitScript(save => {
    let seed = 20261203;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.pendingFrame = null;
    requestAnimationFrame = callback => { window.pendingFrame = callback; return 0; };
    localStorage.setItem('bc_gfx','1');
    localStorage.setItem('santaesperanca_save_v1',save);
  }, save);
  await page.goto(url, {waitUntil:'domcontentloaded', timeout:80000});
  await page.getByRole('button', {name:'LABORATÓRIO DE TRÂNSITO', exact:true}).click({timeout:80000});
  await page.waitForFunction(() => typeof LaneDriving !== 'undefined' && started && player.car, null, {timeout:80000,polling:100});
  await page.getByLabel('Cenário').selectOption({label:'Marco 9 · Curva das Oficinas'},{timeout:15000});
  const toggle = page.getByRole('button',{name:'Liberar saída', exact:true});
  await toggle.waitFor({timeout:8000});

  const geometry = await page.evaluate(() => {
    const original = marketLaneNetwork();
    const turn = LaneNetwork.workshopTurn(original,marketLaneWorld());
    const start = original.lanes.find(l=>l.id===turn.laneIds[0]).points[0];
    const actor = {type:'popular',parts:{L:3.72},mode:'route',driver:true,ruaLocal:true,pos:start};
    const previous = LaneDriving.create(actor,original,turn.laneIds);
    const revised = LaneDriving.create(actor,turn.network,turn.laneIds);
    return {oldFits:LaneDriving.routeFits(actor,previous.points,.85),
      newFits:LaneDriving.routeFits(actor,revised.points,.85),
      crossing:revised.crossings[0], originalStillRejected:!LaneDriving.routeFits(actor,
        LaneDriving.create(actor,original,turn.laneIds).points,.85)};
  });
  assert(!geometry.oldFits && geometry.newFits && geometry.originalStillRejected,JSON.stringify(geometry));
  const advance = seconds => page.evaluate(s => {
    for(let i=0;i<s*60;i++) CityTrafficLab.advance(1/60);
    CityTrafficLab.updateMetrics();
    return CityTrafficLab.loadReport(true);
  }, seconds);
  const blocked = await advance(24);
  const waiting = await page.locator('#cityTrafficMetrics').textContent();
  console.log({geometry,blocked,waiting});
  assert.equal(blocked.pending.length,2);
  assert.equal(blocked.finished,0);
  assert.equal(blocked.rejected+blocked.outside+blocked.contacts,0);
  assert(blocked.pending.every(v=>v.station+1.86 < v.entry && Math.abs(v.speed)<.3),JSON.stringify(blocked));
  assert(blocked.pending.some(v=>v.reason==='exitStops'),JSON.stringify(blocked));
  assert(blocked.pending[0].station-blocked.pending[1].station>4,JSON.stringify(blocked));
  assert.match(waiting,/Esperas pela saída: [1-9]/);
  assert.match(waiting,/Relocalizações: 0 · Desvios: 0/);

  // Capture a real rendered frame in the actual lab while the cars wait.
  await page.evaluate(()=>pendingFrame(performance.now()));
  await page.screenshot({path:path.join(artifacts,'marco9-workshop-blocked.png'),timeout:80000});

  await toggle.click();
  const released = await advance(34);
  console.log({released});
  assert.equal(released.finished,2,JSON.stringify(released));
  assert.equal(released.rejected+released.outside+released.contacts+released.pending.length,0);
  assert.match(await page.locator('#cityTrafficMetrics').textContent(),
    /Suspeitas de travamento: 0 · Ocorrências no teste: 0 · Relocalizações: 0 · Desvios: 0/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('santaesperanca_save_v1')),save);
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(artifacts,'marco9-workshop.json'),JSON.stringify({geometry,blocked,released},null,2)+'\n');
};
