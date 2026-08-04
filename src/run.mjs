import { randomUUID } from "node:crypto";
import { assertConfig, config } from "./config.mjs";
import { createPool, createRun, finishRun, insertAds } from "./db.mjs";
import { fetchOlxPlp } from "./geckoapi.mjs";
import { normalizePlpResponse } from "./normalize.mjs";

const runId = randomUUID();
const startedAt = new Date().toISOString();
const pool = createPool(config.databaseUrl);
let client;

function summary(details) {
  return JSON.stringify({
    run_id: runId,
    status: details.status,
    rows_received: details.rows_received ?? 0,
    rows_inserted: details.rows_inserted ?? 0,
    delivery_true: details.delivery_true ?? 0,
    api_sort: details.api_sort ?? null,
    api_request_id: details.api_request_id ?? null,
    error: details.error_message ?? null
  });
}

try {
  assertConfig();
  client = await pool.connect();
  await createRun(client, {
    run_id: runId,
    started_at: startedAt,
    request_url: config.olxListingUrl
  });

  const payload = await fetchOlxPlp();
  const observedAt = new Date().toISOString();
  const normalized = normalizePlpResponse(payload, {
    runId,
    observedAt,
    expectedUrl: config.olxListingUrl
  });

  const details = {
    run_id: runId,
    finished_at: new Date().toISOString(),
    status: normalized.rows.length > 0 ? "success" : "empty",
    api_request_id: payload.requestId || null,
    api_sort: normalized.data.sort || null,
    api_results: normalized.data.primaryResults ?? normalized.rows.length,
    delivery_true: normalized.deliveryTrue,
    rows_received: normalized.data.items.length,
    rows_inserted: 0,
    error_message: null
  };

  await client.query("BEGIN");
  details.rows_inserted = await insertAds(client, normalized.rows);
  await finishRun(client, details);
  await client.query("COMMIT");
  console.log(summary(details));
} catch (error) {
  const details = {
    run_id: runId,
    finished_at: new Date().toISOString(),
    status: "failed",
    api_request_id: null,
    api_sort: null,
    api_results: null,
    delivery_true: 0,
    rows_received: 0,
    rows_inserted: 0,
    error_message: error instanceof Error ? error.message : String(error)
  };

  if (client) {
    try {
      await client.query("ROLLBACK");
      await finishRun(client, details);
    } catch {
      // Mantém o erro original no stdout/stderr.
    }
  }

  console.error(summary(details));
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
