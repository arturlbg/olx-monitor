import { config } from "../src/config.mjs";
import { createPool } from "../src/db.mjs";

if (!config.databaseUrl) {
  throw new Error("DATABASE_URL não está configurado no arquivo .env ou no ambiente do processo.");
}

const pool = createPool(config.databaseUrl);

try {
  const result = await pool.query(`
    SELECT
      current_database() AS database_name,
      current_user AS database_user,
      current_schema() AS current_schema,
      now() AS server_time
  `);

  console.log(JSON.stringify({ status: "ok", ...result.rows[0] }));
} finally {
  await pool.end();
}
