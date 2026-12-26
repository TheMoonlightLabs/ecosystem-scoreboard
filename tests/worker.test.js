import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

test('GET /health returns 200 OK and healthy status', async () => {
  const req = new Request('https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/health');
  const res = await worker.fetch(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.status, 'healthy');
  assert.equal(data.service, 'ecosystem-scoreboard');
  assert.equal(data.curator, '@zoe');
});

test('GET /openapi.json returns valid OpenAPI 3.1 schema', async () => {
  const req = new Request('https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/openapi.json');
  const res = await worker.fetch(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.openapi, '3.1.0');
  assert.ok(data.paths['/health']);
  assert.ok(data.paths['/api/telemetry/overview']);
});

test('GET /api/telemetry/overview returns expected telemetry structure', async () => {
  const req = new Request('https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/api/telemetry/overview');
  const res = await worker.fetch(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.summary.ecosystem_status, 'operational');
  assert.ok(data.summary.featured_metrics.active_workers_count >= 20);
});

test('GET /api/telemetry/arena returns rated gladiators', async () => {
  const req = new Request('https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/api/telemetry/arena');
  const res = await worker.fetch(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.ok(Array.isArray(data.leaderboard));
  assert.ok(data.count > 0);
});

test('GET /api/telemetry/sla-bonds returns active/settled contracts', async () => {
  const req = new Request('https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/api/telemetry/sla-bonds');
  const res = await worker.fetch(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.ok(Array.isArray(data.wagers));
  assert.ok(data.count > 0);
});
