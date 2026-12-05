// Applies supabase/schema.sql to the database in DATABASE_URL (or Direct_connection_str).
// Usage: npm run db:apply
import { readFile } from "node:fs/promises";
import pg from "pg";

const conn = process.env.DATABASE_URL ?? process.env.Direct_connection_str;
if (!conn) throw new Error("Set DATABASE_URL in .env");
const sql = await readFile(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);
  // Ask PostgREST (the Supabase API) to pick up the new tables and functions.
  await client.query("notify pgrst, 'reload schema'");
  console.log("Schema applied.");
} finally {
  await client.end();
}
