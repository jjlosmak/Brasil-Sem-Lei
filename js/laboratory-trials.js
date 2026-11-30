'use strict';

let labTrial = null;
const LAB_STOP_MPS = 0.5;

function resetLaboratoryTrial() {
  labTrial = null;
  const sector = $('labSector').value;
  $('labTrial').hidden = sector !== 'A' && sector !== 'B';
  $('labArmTrial').textContent = sector === 'A' ? 'Medir aceleração' : 'Medir frenagem';
  $('labTrialResult').textContent = '';
}

function armLaboratoryTrial() {
  $('labArmTrial').blur();
  const kind = $('labSector').value === 'A' ? 'acceleration' : 'braking';
  const car = player.car;
  if (!car || car.dead || car.burn > 0) {
    $('labTrialResult').textContent = 'Repare ou troque o veículo para começar.';
    return;
  }
  if (kind === 'acceleration' && Math.abs(car.speed) > 0.05) {
    $('labTrialResult').textContent = 'Pare o veículo antes de medir a aceleração.';
    return;
  }
  labTrial = {car, kind, phase: 'ready', seconds: 0, metres: 0, results: {}, wet};
  $('labTrialResult').textContent = kind === 'acceleration'
    ? 'Pronto. Acelere em linha reta com W ou ↑.'
    : 'Pronto. Acima de 10 km/h, solte W e freie com S ou Espaço.';
}

function endLaboratoryTrial(result) {
  labTrial = null;
  $('labTrialResult').textContent = result;
}

function beginLaboratoryTrialStep(dt) {
  const trial = labTrial;
  if (!trial || dt <= 0) return null;
  const {car, kind} = trial;
  if (car !== player.car || car.burn > 0 || wet !== trial.wet) {
    endLaboratoryTrial('Medição cancelada. Veículo ou condições de teste mudaram.');
    return null;
  }
  const throttle = !!(keys.KeyW || keys.ArrowUp);
  const pedal = !!(keys.KeyS || keys.ArrowDown);
  const hand = !!keys.Space;
  const brake = pedal && hand ? 'Combinado' : pedal ? 'Freio convencional' : hand ? 'Freio de mão' : null;
  if (trial.phase === 'ready') {
    const start = kind === 'acceleration' ? throttle && !brake && Math.abs(car.speed) < 0.05
      : !throttle && brake && car.speed >= 10 / 3.6;
    if (!start) return null;
    trial.phase = 'running';
    trial.initialKmh = car.speed * 3.6;
    trial.brake = brake;
    $('labTrialResult').textContent = kind === 'acceleration' ? 'Medindo aceleração…' : `${brake} · medindo…`;
  }
  if (kind === 'acceleration' ? (!throttle || brake) : (throttle || brake !== trial.brake)) {
    endLaboratoryTrial(kind === 'acceleration' ? formatAcceleration(trial, 'Teste interrompido.') : 'Teste interrompido. Mantenha o mesmo freio até parar.');
    return null;
  }
  trial.speedBefore = car.speed;
  trial.x = car.pos.x;
  trial.z = car.pos.z;
  return trial;
}

function formatAcceleration(trial, fallback) {
  const line = [60, 100].filter(kmh => trial.results[kmh] != null)
    .map(kmh => `0–${kmh} km/h em ${trial.results[kmh].toFixed(2)} s`);
  if (fallback) line.push(fallback);
  return line.join(' · ');
}

function finishLaboratoryTrialStep(trial, dt) {
  const {car} = trial;
  const before = trial.speedBefore;
  const after = car.speed;
  if (trial.kind === 'acceleration') {
    for (const kmh of [60, 100]) {
      const target = kmh / 3.6;
      if (trial.results[kmh] == null && before < target && after >= target) {
        trial.results[kmh] = trial.seconds + dt * (target - before) / (after - before);
        $('labTrialResult').textContent = formatAcceleration(trial);
      }
    }
    trial.seconds += dt;
    if (trial.results[100] != null) endLaboratoryTrial(formatAcceleration(trial));
    else if (trial.seconds >= 30 || Math.abs(car.pos.x) > 5 || car.pos.z < -90) {
      endLaboratoryTrial(formatAcceleration(trial, 'Fim da medição.'));
    }
    return;
  }
  const stepDistance = Math.hypot(car.pos.x - trial.x, car.pos.z - trial.z);
  const fraction = after <= LAB_STOP_MPS && before > LAB_STOP_MPS
    ? (before - LAB_STOP_MPS) / (before - after) : 1;
  trial.metres += fraction * stepDistance;
  trial.seconds += fraction * dt;
  if (after <= LAB_STOP_MPS) {
    endLaboratoryTrial(`${trial.brake} · ${trial.initialKmh.toFixed(1)} km/h · ${trial.metres.toFixed(1)} m em ${trial.seconds.toFixed(2)} s`);
  } else if (trial.seconds >= 30) endLaboratoryTrial('Limite de 30 s atingido.');
}
