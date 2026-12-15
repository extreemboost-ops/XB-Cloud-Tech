import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto"

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

function encodeBase32(input: Buffer) {
  let bits = 0
  let value = 0
  let output = ""
  for (const byte of input) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits) output += alphabet[(value << (5 - bits)) & 31]
  return output
}

function decodeBase32(input: string) {
  let bits = 0
  let value = 0
  const bytes: number[] = []
  for (const char of input.toUpperCase().replace(/=+$/g, "")) {
    const index = alphabet.indexOf(char)
    if (index < 0) throw new Error("Invalid MFA secret.")
    value = (value << 5) | index
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(bytes)
}

function encryptionKey() {
  const configured = process.env.MFA_ENCRYPTION_KEY
  if (!configured) {
    throw new Error("MFA_ENCRYPTION_KEY must encode exactly 32 random bytes.")
  }
  if (/^[a-f0-9]{64}$/i.test(configured)) return Buffer.from(configured, "hex")
  if (/^[A-Za-z0-9+/]{43}=?$/.test(configured)) {
    const decoded = Buffer.from(configured, "base64")
    if (decoded.length === 32) return decoded
  }
  throw new Error("MFA_ENCRYPTION_KEY must be a 64-character hex or 32-byte base64 key.")
}

export function createTotpSecret() {
  return encodeBase32(randomBytes(20))
}

export function totpProvisioningUri(secret: string, email: string) {
  const label = encodeURIComponent(`XB Cloud Tech:${email}`)
  const query = new URLSearchParams({
    secret,
    issuer: "XB Cloud Tech",
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  })
  return `otpauth://totp/${label}?${query.toString()}`
}

function totpAt(secret: string, step: number) {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const digest = createHmac("sha1", decodeBase32(secret)).update(counter).digest()
  const offset = digest[digest.length - 1] & 0x0f
  const binary = digest.readUInt32BE(offset) & 0x7fffffff
  return String(binary % 1_000_000).padStart(6, "0")
}

export function verifyTotp(secret: string, code: string, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return false
  const currentStep = Math.floor(now / 30_000)
  const provided = Buffer.from(code)
  for (const drift of [-1, 0, 1]) {
    const expected = Buffer.from(totpAt(secret, currentStep + drift))
    if (timingSafeEqual(provided, expected)) return true
  }
  return false
}

export function encryptTotpSecret(secret: string) {
  const nonce = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), nonce)
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return [nonce, tag, ciphertext].map((part) => part.toString("base64url")).join(".")
}

export function decryptTotpSecret(encrypted: string) {
  const [nonceText, tagText, ciphertextText] = encrypted.split(".")
  if (!nonceText || !tagText || !ciphertextText) throw new Error("Stored MFA secret is invalid.")
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(nonceText, "base64url"))
  decipher.setAuthTag(Buffer.from(tagText, "base64url"))
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextText, "base64url")),
    decipher.final(),
  ]).toString("utf8")
}

export function createRecoveryCodes(count = 10) {
  return Array.from({ length: count }, () => {
    const raw = randomBytes(8).toString("hex").toUpperCase()
    return `${raw.slice(0, 8)}-${raw.slice(8)}`
  })
}

export function normalizeRecoveryCode(code: string) {
  return code.toUpperCase().replace(/[^A-F0-9]/g, "")
}
