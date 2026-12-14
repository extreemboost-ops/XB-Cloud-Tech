type ApiErrorBody = { error?: string }

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

let csrfToken: string | null = null

export function setApiCsrfToken(token: string | null) {
  csrfToken = token
}

function getApiBaseUrl() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "")
  if (!baseUrl) {
    throw new Error("The website API is not configured.")
  }
  return baseUrl
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method || "GET").toUpperCase()
  const headers = new Headers(options.headers)
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(method) &&
    path !== "/api/auth/login" &&
    csrfToken
  ) {
    headers.set("X-CSRF-Token", csrfToken)
  }

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    })
  } catch {
    throw new ApiError("Could not reach the website API. Please try again.", 0)
  }

  if (response.status === 204) return undefined as T
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(
      (payload as ApiErrorBody).error || "The request could not be completed.",
      response.status,
    )
  }
  return payload as T
}
