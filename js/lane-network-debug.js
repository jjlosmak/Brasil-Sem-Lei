'use strict';

function drawLaneDebug(canvas, network, showConnections) {
  const g = canvas.getContext('2d'), { width, height } = canvas;
  const map = MAPC.porto;
  const display = p => posiçãoTraçada('porto', p.x, p.z);
  const points = network.roads.flatMap(road => road.points.map(display));
  if (!points.length) return;
  const minX = Math.min(...points.map(p => p.x)) - 11, maxX = Math.max(...points.map(p => p.x)) + 11;
  const minZ = Math.min(...points.map(p => p.z)) - 11, maxZ = Math.max(...points.map(p => p.z)) + 11;
  const scale = Math.min(width / (maxX - minX), height / (maxZ - minZ));
  const x0 = (minX + maxX - width / scale) / 2, z0 = (minZ + maxZ - height / scale) / 2;
  const pixel = p => {
    const { x, z } = display(p);
    return [(x - x0) * scale, (z - z0) * scale];
  };
  g.drawImage(map.c, (x0 - map.x0) * MAP_S, (z0 - map.z0) * MAP_S,
    width * MAP_S / scale, height * MAP_S / scale, 0, 0, width, height);
  g.fillStyle = '#0f172747';
  g.fillRect(0, 0, width, height);

  function path(points, color, dashed) {
    g.beginPath();
    points.forEach((point, i) => g[i ? 'lineTo' : 'moveTo'](...pixel(point)));
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = 7;
    g.strokeStyle = '#101c28';
    g.stroke();
    g.setLineDash(dashed ? [7, 6] : []);
    g.lineWidth = dashed ? 3 : 4;
    g.strokeStyle = color;
    g.stroke();
    g.setLineDash([]);
    const i = Math.floor(points.length / 2);
    const [x, y] = pixel(points[i]), [a, b] = pixel(points[i - 1]);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(y - b, x - a));
    g.beginPath();
    g.moveTo(8, 0); g.lineTo(-5, -5); g.lineTo(-5, 5); g.closePath();
    g.fillStyle = color;
    g.fill();
    g.restore();
  }
  if (showConnections) {
    for (const connection of network.connections) path(connection.points, '#f8c87d', true);
  }
  const pilotId = network.roads.find(road => road.pilot)?.id;
  for (const lane of network.lanes) path(lane.points, lane.roadId === pilotId ? '#79f4bc' : '#b8dbff', false);
  for (const junction of network.junctions) {
    g.beginPath();
    g.arc(...pixel(junction.point), 6, 0, 2 * Math.PI);
    g.fillStyle = '#f8c87d';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#101c28';
    g.stroke();
  }
}

if (window.THREE && !labMode && new URLSearchParams(location.search).get('lane-debug') === '1') {
  const network = marketLaneNetwork();
  const style = document.createElement('style');
  style.textContent = `
    #laneDebug { color: #edf4f9; background: #14222d; border: 1px solid #506574; border-radius: 12px;
      width: min(760px, 92vw); max-height: 90vh; padding: clamp(12px, 2vw, 24px); box-sizing: border-box;
      font: 15px/1.45 system-ui, sans-serif; }
    #laneDebug::backdrop { background: #08121cce; }
    #laneDebug header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    #laneDebug h2 { font-size: clamp(18px, 3.2vw, 26px); margin: 0; }
    #laneDebug button { background: #edf4f9; color: #14222d; border: 0; border-radius: 5px;
      font: inherit; font-weight: 650; padding: 7px 12px; cursor: pointer; }
    #laneDebug p { margin: 10px 0; }
    #laneDebug canvas { display: block; width: 100%; height: auto; border-radius: 6px; background: #263843; }
    #laneDebug canvas[hidden] { display: none; }
    #laneDebugIssues { overflow-wrap: anywhere; }
    #laneDebug .legend { display: flex; gap: 6px 18px; flex-wrap: wrap; margin: 10px 0; padding: 0; list-style: none; }
    #laneDebug .legend span { display: inline-block; width: 14px; height: 4px; margin: 0 6px 3px 0; background: var(--line); }
    #laneDebug label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
  `;
  document.head.append(style);
  const panel = document.createElement('dialog');
  panel.id = 'laneDebug';
  panel.setAttribute('aria-labelledby', 'laneDebugTitle');
  panel.innerHTML = `
    <header><h2 id="laneDebugTitle">Faixas da Travessa do Mercado</h2>
      <form method="dialog"><button>Fechar</button></form>
    </header>
    <p id="laneDebugSummary" role="status"></p>
    <canvas width="760" height="430" role="img" aria-label="Mapa de Porto Dourado com as faixas e seus sentidos"></canvas>
    <ul class="legend">
      <li><span style="--line:#79f4bc"></span>Travessa · mão única</li>
      <li><span style="--line:#b8dbff"></span>Faixas de acesso</li>
      <li><span style="--line:#f8c87d"></span>Conexões e interseções</li>
    </ul>
    <label><input type="checkbox" checked> Mostrar conexões</label>
    <ul id="laneDebugIssues" hidden></ul>
  `;
  document.body.append(panel);
  const summary = panel.querySelector('#laneDebugSummary');
  const canvas = panel.querySelector('canvas');
  const checkbox = panel.querySelector('input');
  if (network) {
    const pilotId = network.roads.find(road => road.pilot)?.id;
    const pilot = network.lanes.find(lane => lane.roadId === pilotId);
    const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
    const hill = pilot ? Math.max(...pilot.points.map(p => p.y)) - Math.min(...pilot.points.map(p => p.y)) : null;
    summary.textContent = `${network.lanes.length} faixas · ${network.connections.length} conexões · ${network.issues.length} alertas`
      + (hill === null ? '' : ` · ${format.format(hill)} m de variação de altura na Travessa`);
    const issues = panel.querySelector('#laneDebugIssues');
    issues.hidden = network.issues.length === 0;
    for (const { id, reason } of network.issues) {
      const item = document.createElement('li');
      item.textContent = `${reason} (${id})`;
      issues.append(item);
    }
    const draw = () => drawLaneDebug(canvas, network, checkbox.checked);
    checkbox.addEventListener('change', draw);
    draw();
  } else {
    summary.textContent = 'A Travessa do Mercado não está disponível neste mapa.';
    canvas.hidden = true;
    checkbox.disabled = true;
  }
  panel.showModal();
}
