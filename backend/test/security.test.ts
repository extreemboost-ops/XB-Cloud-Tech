import assert from "node:assert/strict"
import test from "node:test"
import {
  csrfTokenForSession,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../src/security.js"
import { hasPermission, requirePermission } from "../src/permissions.js"

process.env.SESSION_SECRET = "unit-test-session-secret-with-more-than-32-chars"

const roles = ["super_admin", "admin", "editor", "marketing", "viewer"] as const

test("password hashes are salted, verifiable, and reject malformed formats", async () => {
  const password = "A-long-test-passphrase-with-14+"
  const encoded = await hashPassword(password)
  assert.match(encoded, /^scrypt\$131072\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/)
  assert.equal(await verifyPassword(password, encoded), true)
  assert.equal(await verifyPassword(`${password}!`, encoded), false)
  assert.equal(await verifyPassword(password, "scrypt$999999999$8$1$00$00"), false)
  await assert.rejects(hashPassword("short"), /14 and 256 characters/)
})

test("session and CSRF tokens use stable one-way digests", () => {
  const tokenHash = hashToken("opaque-session-token")
  assert.equal(tokenHash.length, 64)
  assert.notEqual(tokenHash, "opaque-session-token")
  assert.equal(csrfTokenForSession(tokenHash), csrfTokenForSession(tokenHash))
  assert.notEqual(csrfTokenForSession(tokenHash), csrfTokenForSession(hashToken("another-token")))
})

test("role permissions follow the defined RBAC matrix", () => {
  const expected: Record<(typeof roles)[number], string[]> = {
    super_admin: ["manageUsers", "manageDesignTokens", "publishContent", "manageProducts", "managePages", "manageLandingPages", "manageBlog", "manageMedia", "manageNavigation", "manageSEO", "viewSubmissions", "manageSettings"],
    admin: ["manageDesignTokens", "publishContent", "manageProducts", "managePages", "manageLandingPages", "manageBlog", "manageMedia", "manageNavigation", "manageSEO", "viewSubmissions", "manageSettings"],
    editor: ["manageProducts", "managePages", "manageBlog", "manageMedia", "manageSEO"],
    marketing: ["manageLandingPages", "manageBlog", "manageMedia", "manageSEO", "viewSubmissions"],
    viewer: [],
  }
  for (const role of roles) {
    for (const permission of ["manageUsers", "manageDesignTokens", "viewSubmissions", "publishContent", "manageSettings", "manageProducts", "managePages", "manageBlog", "manageMedia", "manageNavigation", "manageLandingPages", "manageSEO"] as const) {
      assert.equal(hasPermission(role, permission), expected[role].includes(permission), `${role} -> ${permission}`)
    }
  }
})

test("permission prehandler rejects anonymous and unauthorized callers", async () => {
  const guard = requirePermission("manageUsers")
  let status = 0
  let payload: unknown
  const reply = {
    code(value: number) { status = value; return this },
    send(value: unknown) { payload = value; return this },
  }
  await guard({} as never, reply as never)
  assert.equal(status, 401)
  assert.deepEqual(payload, { error: "Authentication required." })

  status = 0; payload = undefined
  await guard({admin: {id: "admin-1", role: "admin"}} as never, reply as never)
  assert.equal(status, 403)
  assert.deepEqual(payload, { error: "You do not have permission to perform this action." })

  status = 0; payload = undefined
  await guard({admin: {id: "root-1", role: "super_admin"}} as never, reply as never)
  assert.equal(status, 0)
  assert.equal(payload, undefined)
})
