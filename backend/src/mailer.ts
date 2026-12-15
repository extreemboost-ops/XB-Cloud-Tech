const apiUrl = "https://api.resend.com/emails"

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!)
}

export function mailIsConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM && process.env.PUBLIC_APP_URL)
}

export function publicActionUrl(path: string) {
  const base = process.env.PUBLIC_APP_URL
  if (!base) throw new Error("PUBLIC_APP_URL is not configured.")
  const baseUrl = new URL(base)
  if (baseUrl.username || baseUrl.password || (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:")) {
    throw new Error("PUBLIC_APP_URL must be an HTTPS website URL without credentials in production.")
  }
  return new URL(path, baseUrl.origin).toString()
}

export async function sendActionEmail(options: {
  to: string
  subject: string
  intro: string
  actionLabel: string
  actionUrl: string
  idempotencyKey: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.MAIL_FROM
  if (!apiKey || !from) throw new Error("Transactional email is not configured.")
  const intro = escapeHtml(options.intro)
  const actionLabel = escapeHtml(options.actionLabel)
  const actionUrl = escapeHtml(options.actionUrl)
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": options.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [options.to],
      subject: options.subject,
      text: `${options.intro}\n\n${options.actionLabel}: ${options.actionUrl}\n\nIf you did not request this, ignore this email.`,
      html: `<p>${intro}</p><p><a href="${actionUrl}">${actionLabel}</a></p><p>If you did not request this, ignore this email.</p>`,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Transactional email delivery failed (${response.status}).`)
  }
}
