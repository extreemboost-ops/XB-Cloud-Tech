import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { db } from "./db.js"

const migrationsPath = fileURLToPath(new URL("./migrations/", import.meta.url))

async function migrate() {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`)

  const files = (await readdir(migrationsPath))
    .filter((name) => name.endsWith(".sql"))
    .sort()

  for (const name of files) {
    const alreadyApplied = await db.query(
      "SELECT 1 FROM schema_migrations WHERE name = $1",
      [name],
    )
    if (alreadyApplied.rowCount) continue

    const sql = await readFile(join(migrationsPath, name), "utf8")
    const client = await db.connect()
    try {
      await client.query("BEGIN")
      await client.query(sql)
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name])
      await client.query("COMMIT")
      console.info(`Applied migration ${name}`)
    } catch (error) {
      await client.query("ROLLBACK")
      throw error
    } finally {
      client.release()
    }
  }
}

migrate()
  .catch((error) => {
    console.error("Database migration failed", error)
    process.exitCode = 1
  })
  .finally(() => db.end())
