import { emitKeypressEvents } from "node:readline"
import { stdin, stdout } from "node:process"
import { db } from "./db.js"
import { hashPassword } from "./security.js"

function askHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY || !stdin.setRawMode) {
    throw new Error("Run this command in an interactive private terminal so the password stays hidden.")
  }
  emitKeypressEvents(stdin)
  stdin.setRawMode(true)
  stdin.resume()
  stdout.write(prompt)
  return new Promise((resolve, reject) => {
    let value = ""
    const onKeypress = (chunk: string, key: { name?: string; ctrl?: boolean; meta?: boolean }) => {
      if (key.ctrl && key.name === "c") {
        stdin.off("keypress", onKeypress)
        stdin.setRawMode(false)
        reject(new Error("Cancelled."))
      } else if (key.name === "return" || key.name === "enter") {
        stdin.off("keypress", onKeypress)
        stdin.setRawMode(false)
        stdout.write("\n")
        resolve(value)
      } else if (key.name === "backspace") {
        value = value.slice(0, -1)
      } else if (!key.ctrl && !key.meta && chunk) {
        value += chunk
      }
    }
    stdin.on("keypress", onKeypress)
  })
}

let password = ""
try {
  const input = await import("node:readline/promises")
  const reader = input.createInterface({ input: stdin, output: stdout })
  const name = (await reader.question("Admin name: ")).trim()
  const email = (await reader.question("Admin email: ")).trim().toLowerCase()
  reader.close()
  password = await askHidden("Admin password (hidden): ")
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 14 || password.length > 256) {
    throw new Error("Name/email invalid; password must be 14-256 characters.")
  }
  const passwordHash = await hashPassword(password)
  const result = await db.query(
    `INSERT INTO admin_users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'super_admin') ON CONFLICT (email) DO NOTHING RETURNING id`,
    [name, email, passwordHash],
  )
  if (!result.rowCount) throw new Error("An account with that email already exists; no changes made.")
  console.info(`Created initial super administrator ${email}.`)
} finally {
  password = ""
  await db.end()
}
