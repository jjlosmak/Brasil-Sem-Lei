'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(process.argv[2] ?? path.join(__dirname, '..'));
const seed = 20261201;
const warmup = 60;
const samples = 240;

async function main() {
  const server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    try {
      const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream';
      const bytes = await fs.readFile(file);
      res.setHeader('Content-Type', type);
      res.end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.on('listening', resolve));

  let browser;
  try {
    const browserPath = process.env.BROWSER_PATH;
    browser = await chromium.launch({
      ...(browserPath ? { executablePath: browserPath } : process.platform === 'win32' ? { channel: 'msedge' } : {}),
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = new Set();
    page.on('pageerror', error => errors.add(error.message));
    await page.addInitScript(initialSeed => {
      window.requestAnimationFrame = () => 0;
      let state = initialSeed >>> 0;
      Math.random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
    }, seed);
    await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', route =>
      route.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'text/javascript' }));
    await page.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'networkidle', timeout: 50000 });
    await page.waitForFunction(() => document.querySelector('#loading').style.display === 'none', null, { timeout: 40000, polling: 100 });

    const metrics = await page.evaluate(({ warmup, samples }) => {
      const dt = 1 / 30;
      const originalUpdate = updateVehicles;
      const originalResolve = resolveCar;
      let vehicleMs = 0;
      let resolveMs = 0;
      let resolveCalls = 0;
      updateVehicles = function (dt) {
        const start = performance.now();
        try { return originalUpdate(dt); }
        finally { vehicleMs += performance.now() - start; }
      };
      resolveCar = function (vehicle) {
        const start = performance.now();
        try { return originalResolve(vehicle); }
        finally { resolveMs += performance.now() - start; resolveCalls++; }
      };

      function summarize(values) {
        const sorted = values.slice().sort((a, b) => a - b);
        const round = value => Number(value.toFixed(3));
        return {
          mean: round(values.reduce((sum, time) => sum + time, 0) / values.length),
          p95: round(sorted[Math.ceil(sorted.length * 0.95) - 1]),
        };
      }
      started = true;
      paused = false;
      story = 42;
      ST.intro = true;
      mission = null;
      wanted = 0;
      uiMode = null;
      tod = 12;
      setWeather(0);
      Wc.rain = 0;
      const maps = [];
      try {
        for (const map of ['porto', 'vila', 'sertao']) {
          setMap(map);
          const start = MAPS[map].arriveFoot;
          player.pos.set(start.x, groundY(start.x, start.z), start.z);
          player.vel.set(0, 0, 0);
          camera.position.copy(player.pos).add(new THREE.Vector3(0, 4, 8));
          for (let i = 0; i < warmup; i++) { T += dt; step(dt); }

          const stepTimes = [], vehicleTimes = [], resolveTimes = [];
          let calls = 0;
          for (let i = 0; i < samples; i++) {
            vehicleMs = resolveMs = resolveCalls = 0;
            T += dt;
            const start = performance.now();
            step(dt);
            stepTimes.push(performance.now() - start);
            vehicleTimes.push(vehicleMs);
            resolveTimes.push(resolveMs);
            calls += resolveCalls;
          }
          const graph = RUAS_GRAFOS[map];
          maps.push({
            map,
            localVehicles: vehicles.filter(vehicle => regionOf(vehicle.pos.x, vehicle.pos.z) === map).length,
            allVehicles: vehicles.length,
            colliders: colliders.length,
            roads: RUAS[map].length,
            graphNodes: graph.size,
            graphArcs: [...graph.values()].reduce((sum, arcs) => sum + arcs.length, 0),
            meanResolveCalls: Number((calls / samples).toFixed(2)),
            stepMs: summarize(stepTimes),
            updateVehiclesMs: summarize(vehicleTimes),
            resolveCarMs: summarize(resolveTimes),
          });
        }
      } finally {
        updateVehicles = originalUpdate;
        resolveCar = originalResolve;
      }
      return {
        maps,
        grid: { nodes: NODES.length, arcs: NODES.reduce((sum, node) => sum + node.n.length, 0) },
        recovery: typeof TR2 === 'undefined' ? null : { ...TR2.stats },
      };
    }, { warmup, samples });
    console.log(JSON.stringify({ seed, warmup, samples, dt: 1 / 30, ...metrics, errors: [...errors] }, null, 2));
    if (errors.size) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
