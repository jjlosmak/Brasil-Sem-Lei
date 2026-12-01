'use strict';

const labTelemetry = {
  recording: false, rows: [], startedAt: 0, nextSample: 0, previous: null,
  frameCount: 0, frameSeconds: 0, physicsMs: 0,
};
const LAB_SAMPLE_LIMIT = 6000;

function laboratoryTelemetryActive() {
  return labTelemetry.recording || $('labTelemetry').open;
}

function updateLaboratoryTelemetry(now, frameTime, physicsMs) {
  const data = labTelemetry;
  if (frameTime > 0) {
    data.frameCount++;
    data.frameSeconds += frameTime;
    data.physicsMs += physicsMs;
  }
  if (now < data.nextSample) return;
  data.nextSample = now + 100;

  const car = player.car;
  const v2 = laboratoryVehicleV2 ? car?.physicsV2 : null;
  const previous = data.previous;
  const interval = previous?.car === car && previous.v2 === !!v2 ? T - previous.time : 0;
  const wheel = car?.parts.wheels.find((w, i) => (w.steerRatio ?? (i < 2 ? 1 : 0)) !== 0);
  const degrees = 180 / Math.PI;
  const speed = car?.speed;
  const sample = {
    time_s: data.recording ? (now - data.startedAt) / 1000 : null,
    sector: $('labSector').value,
    vehicle: car?.type ?? null,
    physics: v2 ? 'v2' : 'legacy',
    weather: WEATHERS[wIdx].name,
    hour: tod,
    surface: car ? ruaSurface(car.pos.x, car.pos.z) : null,
    speed_kmh: car ? (v2 ? Math.hypot(speed, v2.lateral) : Math.abs(speed)) * 3.6 : null,
    longitudinal_mps: speed ?? null,
    lateral_mps: v2?.lateral ?? null,
    acceleration_mps2: interval > 0 && car ? (speed - previous.speed) / interval : null,
    steering_deg: wheel ? wheel.pv.rotation.y * degrees : null,
    yaw_rate_deg_s: v2 ? v2.yaw * degrees : interval > 0 && car ? wrapAng(car.heading - previous.heading) / interval * degrees : null,
    drive_range: car ? (speed < -0.5 ? 'R' : Math.abs(speed) < 0.3 ? 'N' : 'D') : null,
    rpm: null,
    torque_nm: null,
    grip: v2?.grip ?? null,
    slip_angle_deg: v2 && Math.abs(speed) > 1 ? Math.atan2(v2.lateral, Math.abs(speed)) * degrees : null,
    wheel_contact_height_m: car?.roadWheels?.map(w => w.roadHeight ?? null) ?? null,
    suspension_offset_m: car?.roadWheels?.map(w => w.pv.position.y - w.roadRest) ?? null,
    airborne: car ? !!car.labAirborne : null,
    last_airtime_s: car?.labLastAirTime ?? null,
    axle_load_n: null,
    damage_pct: car ? clamp((1 - car.hp / car.maxHp) * 100, 0, 100) : null,
    fps: data.frameSeconds > 0 ? data.frameCount / data.frameSeconds : null,
    physics_ms: data.frameCount > 0 ? data.physicsMs / data.frameCount : null,
  };
  data.previous = {time: T, car, speed, heading: car?.heading, v2: !!v2};
  data.frameCount = data.frameSeconds = data.physicsMs = 0;

  if ($('labTelemetry').open) showLaboratoryReadings(sample);
  if (!data.recording) return;
  data.rows.push(sample);
  $('labRecordingStatus').textContent = `Gravando · ${data.rows.length} amostras`;
  if (data.rows.length >= LAB_SAMPLE_LIMIT) {
    stopLaboratoryRecording('Limite de 6.000 amostras atingido.');
  }
}

function showLaboratoryReadings(sample) {
  const format = (n, digits = 1) => Number.isFinite(n) ? n.toFixed(digits) : '—';
  const wheels = values => values?.map(n => format(n, 3)).join(' / ') || '—';
  $('labReadings').textContent = [
    `${format(sample.speed_kmh)} km/h · ${sample.drive_range ?? '—'} · ${sample.physics === 'v2' ? 'Nova' : 'Atual'}`,
    `Longitudinal: ${format(sample.longitudinal_mps)} m/s · Lateral: ${format(sample.lateral_mps)} m/s`,
    `Aceleração: ${format(sample.acceleration_mps2)} m/s²`,
    `Esterço: ${format(sample.steering_deg)}° · Giro: ${format(sample.yaw_rate_deg_s)}°/s`,
    `Piso sob as rodas: ${wheels(sample.wheel_contact_height_m)} m`,
    `Curso das rodas: ${wheels(sample.suspension_offset_m)} m`,
    sample.airborne ? 'Veículo no ar' : `Último voo: ${format(sample.last_airtime_s, 2)} s`,
    `Dano: ${format(sample.damage_pct)}% · ${format(sample.fps, 0)} FPS · Física: ${format(sample.physics_ms, 2)} ms`,
    sample.physics === 'v2'
      ? `Deriva: ${format(sample.slip_angle_deg)}° · Limite de aderência: ${format(sample.grip, 2)}`
      : 'Deriva e limite de aderência: indisponíveis.',
    'Marcha física, RPM, torque e carga dos eixos: indisponíveis.',
  ].join('\n');
}

function stopLaboratoryRecording(message) {
  labTelemetry.recording = false;
  $('labRecord').textContent = 'Gravar';
  $('labRecordingStatus').textContent = message ?? `${labTelemetry.rows.length} amostras gravadas.`;
  $('labJson').disabled = $('labCsv').disabled = !labTelemetry.rows.length;
}

function downloadLaboratoryRecording(format) {
  const {rows} = labTelemetry;
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const cell = value => {
    if (value == null) return '';
    if (typeof value === 'number') return String(value);
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const content = format === 'json'
    ? JSON.stringify({schema_version: 1, physics: rows.every(row => row.physics === rows[0].physics) ? rows[0].physics : 'mixed', samples: rows}, null, 2)
    : [keys.join(','), ...rows.map(row => keys.map(key => cell(row[key])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([content], {
    type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
  }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `brasil-sem-lei-telemetria.${format}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initLaboratoryTelemetry() {
  $('labRecord').onclick = () => {
    if (labTelemetry.recording) stopLaboratoryRecording();
    else {
      if (labTelemetry.rows.length && !confirm('Substituir a gravação anterior?')) return;
      Object.assign(labTelemetry, {
        recording: true, rows: [], startedAt: performance.now(), nextSample: 0, previous: null,
        frameCount: 0, frameSeconds: 0, physicsMs: 0,
      });
      $('labRecord').textContent = 'Parar gravação';
      $('labRecordingStatus').textContent = 'Gravando…';
      $('labJson').disabled = $('labCsv').disabled = true;
    }
    $('labRecord').blur();
  };
  $('labJson').onclick = () => downloadLaboratoryRecording('json');
  $('labCsv').onclick = () => downloadLaboratoryRecording('csv');
}
