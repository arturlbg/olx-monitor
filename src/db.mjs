import pg from "pg";

const { Pool } = pg;

export function createPool(connectionString) {
  return new Pool({
    connectionString,
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000
  });
}

export async function createRun(client, run) {
  await client.query(
    `INSERT INTO iphone_poc.collection_runs
      (run_id, started_at, status, request_url)
     VALUES ($1, $2, 'running', $3)`,
    [run.run_id, run.started_at, run.request_url]
  );
}

export async function insertAds(client, rows) {
  if (rows.length === 0) return 0;

  const columns = [
    "run_id", "listing_url", "title", "price", "model", "internal_storage",
    "color", "battery_health", "condition", "description", "published_at",
    "delivery", "city", "state", "observed_at"
  ];
  const values = [];
  const placeholders = rows.map((row, rowIndex) => {
    const rowPlaceholders = columns.map((column, columnIndex) => {
      values.push(row[column]);
      return `$${rowIndex * columns.length + columnIndex + 1}`;
    });
    return `(${rowPlaceholders.join(", ")})`;
  });

  const result = await client.query(
    `INSERT INTO iphone_poc.olx_ads (${columns.join(", ")})
     VALUES ${placeholders.join(", ")}
     ON CONFLICT (run_id, listing_url) DO NOTHING`,
    values
  );

  return result.rowCount;
}

export async function finishRun(client, details) {
  await client.query(
    `UPDATE iphone_poc.collection_runs
        SET finished_at = $2,
            status = $3,
            api_request_id = $4,
            api_sort = $5,
            api_results = $6,
            delivery_true = $7,
            rows_received = $8,
            rows_inserted = $9,
            error_message = $10
      WHERE run_id = $1`,
    [
      details.run_id,
      details.finished_at,
      details.status,
      details.api_request_id,
      details.api_sort,
      details.api_results,
      details.delivery_true,
      details.rows_received,
      details.rows_inserted,
      details.error_message
    ]
  );
}
