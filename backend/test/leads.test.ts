import assert from "node:assert/strict"
import { test } from "node:test"
import Fastify from "fastify"

test("pricing lead accepts and persists product, package and intent attribution", async () => {
  process.env.DATABASE_URL ??= "postgres://127.0.0.1/xb_cloud_test"
  process.env.SESSION_SECRET ??= "local-test-session-secret-not-for-production"

  const [{ db }, { registerLeadRoutes }] = await Promise.all([
    import("../src/db.js"),
    import("../src/routes/leads.js"),
  ])
  const queries: Array<{ sql: string; params: unknown[] }> = []
  db.query = (async (sql: string, params: unknown[] = []) => {
    queries.push({ sql: String(sql), params })
    if (String(sql).includes("api_rate_limits")) {
      return { rows: [{ hits: 1 }], rowCount: 1 } as never
    }
    return { rows: [{ id: "test-lead-id", created_at: new Date() }], rowCount: 1 } as never
  }) as typeof db.query

  const app = Fastify()
  await registerLeadRoutes(app)
  const response = await app.inject({
    method: "POST",
    url: "/api/public/leads",
    payload: {
      formId: "form_contact",
      name: "Test Prospect",
      email: "lead-test@example.invalid",
      product: "storex-erp",
      package: "starter",
      service: "storex-erp",
      intent: "pricing",
      sourcePath: "/contact?product=storex-erp&package=starter&intent=pricing&utm_source=qa",
      consent: true,
    },
  })

  assert.equal(response.statusCode, 201)
  const insert = queries.find(({ sql }) => sql.includes("INSERT INTO leads"))
  assert.ok(insert, "lead INSERT query should be issued")
  assert.match(insert.sql, /product, product_package, service, intent, business_type/)
  assert.equal(insert.params[5], "storex-erp")
  assert.equal(insert.params[6], "starter")
  assert.equal(insert.params[8], "pricing")
  assert.equal(insert.params[11], "/contact?product=storex-erp&package=starter&intent=pricing&utm_source=qa")
  await app.close()
  await db.end()
})
