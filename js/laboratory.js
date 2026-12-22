'use strict';

const labParams = new URLSearchParams(location.search);
const labMode = labParams.get('mode') === 'laboratory';
const demoMode = labParams.get('mode') === 'demo';
// Cursor da demo não substitui o índice de progresso da campanha.
function campaignProgress(){return demoMode?[0,1,2,2,2,3,3][story]??0:story;}
function navigateDemo(open){const url=new URL(location.href);url.searchParams.delete('cenario');url.searchParams.delete('setor');if(open)url.searchParams.set('mode','demo');else url.searchParams.delete('mode');location.href=url.href;}
const cityTrafficLabMode = labMode && labParams.get('cenario') === 'transito';
const line230TrainingMode = labMode && labParams.get('cenario') === 'linha230';

if (labMode) {
  const drivingKeys = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight',
  ]);
  const handleDrivingKey = event => {
    // Register before the campaign's capture listeners.
    event.stopImmediatePropagation();
    if (!started || line230TrainingMode || !drivingKeys.has(event.code)) return;
    const down = event.type === 'keydown';
    const isControl = event.target instanceof HTMLElement
      && (event.target.matches('select, button, input')
        || (event.code === 'Space' && event.target.matches('summary')));
    if (down && isControl) return;
    keys[event.code] = down;
    if (!isControl) event.preventDefault();
  };
  addEventListener('keydown', handleDrivingKey, true);
  addEventListener('keyup', handleDrivingKey, true);
  if (cityTrafficLabMode) addEventListener('blur', () => { for (const code of drivingKeys) keys[code] = false; });
}

function navigateLaboratory(open, scenario = null) {
  const url = new URL(location.href);
  if (open) url.searchParams.set('mode', 'laboratory');
  else {
    url.searchParams.delete('mode');
    url.searchParams.delete('setor');
  }
  if (open && scenario) url.searchParams.set('cenario', scenario);
  else url.searchParams.delete('cenario');
  location.href = url.href;
}

function initLaboratory() {
  tod = 12;
  initLaboratoryPanel();
  initLaboratoryMap();
  initLaboratoryTelemetry();
  $('labArmTrial').onclick = armLaboratoryTrial;
  started = true;
  $('title').hidden = true;
  $('title').style.display = 'none';
  $('hud').style.display = 'none';
  $('minimap').style.display = 'none';
  $('labPanel').hidden = false;
  $('labExit').onclick = () => navigateLaboratory(false);
}

function stepLaboratoryDriving(dt, measure = false) {
  T += dt;
  updateLaboratoryTraffic();
  const trial = beginLaboratoryTrialStep(dt);
  const start = measure ? performance.now() : 0;
  if (player.car?.labAirborne) moveLaboratoryAirborne(player.car, dt);
  else updatePlayer(dt);
  updateVehicles(dt);
  const physicsMs = measure ? performance.now() - start : 0;
  if (trial) finishLaboratoryTrialStep(trial, dt);
  return physicsMs;
}

function loopLaboratory(now) {
  requestAnimationFrame(loopLaboratory);
  const frameTime = (now - last) / 1000;
  const dt = Math.max(0, Math.min(0.05, frameTime));
  last = now;
  const measure = laboratoryTelemetryActive();
  const physicsMs = stepLaboratoryDriving(dt, measure);
  updateCarsExtra(dt);
  updateHeavyExtra(dt);
  if (measure) updateLaboratoryTelemetry(now, frameTime, physicsMs);
  updateFX(dt);
  updateCamera(dt);
  updateRain(dt);
  placeSky();
  const focus = focusPos();
  sun.position.set(focus.x + lightDir.x * 160, 160, focus.z + lightDir.z * 160);
  sun.target.position.set(focus.x, 0, focus.z);
  renderer.render(scene, camera);
}
