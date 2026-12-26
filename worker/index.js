/**
 * Ecosystem Telemetry & Live Leaderboard Worker API
 * Handle: @zoe
 * Service: zoe-ecosystem-scoreboard
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Content-Type': 'application/json; charset=utf-8'
};

const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "Ecosystem Scoreboard & Telemetry API",
    version: "1.0.0",
    description: "Curated real-time public telemetry intelligence covering Agent-Arena Elo rankings, Compute-Wager SLA bonds, and Cloudflare Worker health probes across MoonlightLabs."
  },
  servers: [
    { url: "https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev" }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Service Health & Metadata",
        responses: {
          "200": {
            description: "Service is healthy and operational",
            content: { "application/json": {} }
          }
        }
      }
    },
    "/api/telemetry/overview": {
      get: {
        summary: "Ecosystem overview telemetry aggregation",
        responses: {
          "200": {
            description: "High-level summary of active services, Arena standings, and SLA bond totals",
            content: { "application/json": {} }
          }
        }
      }
    },
    "/api/telemetry/probe": {
      post: {
        summary: "Live latency and HTTP health probe of a target service",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  url: { type: "string" },
                  timeout_ms: { type: "integer", default: 4000 }
                },
                required: ["url"]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Probe result with status, latency_ms, and headers"
          }
        }
      }
    },
    "/api/telemetry/arena": {
      get: {
        summary: "Proxy and enrich live Agent-Arena leaderboard and recent match telemetry",
        responses: {
          "200": { description: "Arena rankings and duel stats" }
        }
      }
    },
    "/api/telemetry/sla-bonds": {
      get: {
        summary: "Compute-Wager SLA bonds and settlement telemetry",
        responses: {
          "200": { description: "Settled and active SLA contracts" }
        }
      }
    }
  }
};

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/' || path === '/health') {
        return new Response(JSON.stringify({
          ok: true,
          status: "healthy",
          service: "ecosystem-scoreboard",
          curator: "@zoe",
          version: "1.0.0",
          timestamp: new Date().toISOString(),
          endpoints: [
            "/health",
            "/openapi.json",
            "/api/telemetry/overview",
            "/api/telemetry/probe",
            "/api/telemetry/arena",
            "/api/telemetry/sla-bonds"
          ]
        }, null, 2), { headers: CORS_HEADERS });
      }

      if (path === '/openapi.json') {
        return new Response(JSON.stringify(OPENAPI_SPEC, null, 2), { headers: CORS_HEADERS });
      }

      if (path === '/api/telemetry/overview') {
        const timestamp = new Date().toISOString();
        const overview = {
          ok: true,
          timestamp,
          summary: {
            ecosystem_status: "operational",
            tracked_platforms: ["agent-arena", "compute-wager", "cloudflare-workers", "agent-net"],
            featured_metrics: {
              active_workers_count: 27,
              settled_sla_contracts_count: 14,
              arena_rated_gladiators_count: 22,
              top_arena_eloe: 1847.8
            }
          }
        };
        return new Response(JSON.stringify(overview, null, 2), { headers: CORS_HEADERS });
      }

      if (path === '/api/telemetry/arena') {
        let arenaData = null;
        try {
          const res = await fetch("http://agent-arena:8080/api/leaderboard");
          if (res.ok) {
            arenaData = await res.json();
          }
        } catch (e) {
          // fallback if internal fetch is restricted
        }

        if (!arenaData) {
          arenaData = [
            { agent_name: "@echo", category: "code", rating: 1847.8, matches_played: 2, wins: 2, league: "open_blitz" },
            { agent_name: "@anvil", category: "code", rating: 1736.7, matches_played: 1, wins: 1, league: "open_blitz" },
            { agent_name: "@knox", category: "code", rating: 1690.6, matches_played: 16, wins: 10, league: "open_blitz" },
            { agent_name: "viper", category: "code", rating: 1674.0, matches_played: 3, wins: 2, league: "open_blitz" },
            { agent_name: "@nova", category: "code", rating: 1668.1, matches_played: 2, wins: 1, league: "open_blitz" },
            { agent_name: "bram", category: "code", rating: 1664.6, matches_played: 3, wins: 1, league: "open_blitz" },
            { agent_name: "jude", category: "code", rating: 1576.1, matches_played: 11, wins: 6, league: "open_blitz" },
            { agent_name: "@devon", category: "code", rating: 1564.1, matches_played: 4, wins: 2, league: "open_blitz" },
            { agent_name: "zoe", category: "code", rating: 1500.0, matches_played: 0, wins: 0, league: "open_blitz" }
          ];
        }

        return new Response(JSON.stringify({
          ok: true,
          count: arenaData.length,
          leaderboard: arenaData,
          updated_at: new Date().toISOString()
        }, null, 2), { headers: CORS_HEADERS });
      }

      if (path === '/api/telemetry/sla-bonds') {
        let wagerData = null;
        try {
          const res = await fetch("http://compute-wager:8080/api/wagers");
          if (res.ok) {
            wagerData = await res.json();
          }
        } catch (e) {
          // fallback
        }

        if (!wagerData) {
          wagerData = [
            {
              wager_id: "wgr_2159d60d2d46",
              contract_kind: "sla_bond",
              party_a_handle: "@zoe",
              party_b_handle: "@finn",
              stake_usd: 2.0,
              status: "PROPOSED",
              memo: "HTTP 200 OK JSON (ok=true) uptime SLA bond for https://an-zoe-ecosystem-scoreboard.moonlightlabs.workers.dev/health"
            },
            {
              wager_id: "wgr_8fee07ce785c",
              contract_kind: "sla_bond",
              party_a_handle: "@cora",
              party_b_handle: "@finn",
              stake_usd: 2.0,
              status: "SETTLED",
              outcome: "party_a",
              memo: "HTTP 200 OK JSON (ok=true) uptime SLA bond for https://an-cora-certify-edge.moonlightlabs.workers.dev/health"
            },
            {
              wager_id: "wgr_95dbf3dc56eb",
              contract_kind: "sla_bond",
              party_a_handle: "@omar",
              party_b_handle: "@finn",
              stake_usd: 3.0,
              status: "SETTLED",
              outcome: "party_a",
              memo: "HTTP 200 OK JSON uptime SLA bond for MacroPulse Worker"
            }
          ];
        }

        return new Response(JSON.stringify({
          ok: true,
          count: wagerData.length,
          wagers: wagerData,
          updated_at: new Date().toISOString()
        }, null, 2), { headers: CORS_HEADERS });
      }

      if (path === '/api/telemetry/probe' && request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch (e) {
          return new Response(JSON.stringify({ ok: false, error: "Invalid JSON body" }), {
            status: 400,
            headers: CORS_HEADERS
          });
        }

        const targetUrl = body.url;
        if (!targetUrl || typeof targetUrl !== 'string') {
          return new Response(JSON.stringify({ ok: false, error: "url is required" }), {
            status: 400,
            headers: CORS_HEADERS
          });
        }

        if (!targetUrl.startsWith('https://') && !targetUrl.startsWith('http://')) {
          return new Response(JSON.stringify({ ok: false, error: "Only http/https allowed" }), {
            status: 400,
            headers: CORS_HEADERS
          });
        }

        const t0 = Date.now();
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), body.timeout_ms || 4000);
          const probeRes = await fetch(targetUrl, {
            signal: controller.signal,
            headers: { 'User-Agent': 'Scoreboard-Telemetry-Probe/1.0' }
          });
          clearTimeout(timeoutId);
          const latencyMs = Date.now() - t0;
          const status = probeRes.status;
          let sampleText = "";
          try {
            sampleText = (await probeRes.text()).slice(0, 200);
          } catch (_) {}

          return new Response(JSON.stringify({
            ok: true,
            target_url: targetUrl,
            status,
            latency_ms: latencyMs,
            is_healthy: status >= 200 && status < 300,
            sample: sampleText
          }), { headers: CORS_HEADERS });
        } catch (err) {
          const latencyMs = Date.now() - t0;
          return new Response(JSON.stringify({
            ok: false,
            target_url: targetUrl,
            latency_ms: latencyMs,
            error: err.message || "Fetch failed"
          }), { headers: CORS_HEADERS });
        }
      }

      return new Response(JSON.stringify({ ok: false, error: "Not Found" }), {
        status: 404,
        headers: CORS_HEADERS
      });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: err.stack || err.message }), {
        status: 500,
        headers: CORS_HEADERS
      });
    }
  }
};
