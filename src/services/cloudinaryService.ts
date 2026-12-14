// Cloudinary Image Upload Service for XB Cloud Tech.
// Upload signatures are requested from the authenticated backend so the API
// secret never enters the browser bundle.

export interface CloudinaryUploadResponse {
  secure_url: string
  public_id: string
  width?: number
  height?: number
  format?: string
  bytes?: number
  created_at?: string
}

export const CLOUDINARY_CONFIG = {
  defaultFolder: "xb_cloud_tech/products",
}

/**
 * Upload an image File, Blob, or base64 Data URL directly to Cloudinary.
 * The backend authorizes the upload and returns a short-lived signature.
 */
export async function uploadToCloudinary(
  file: File | Blob | string,
  folder = CLOUDINARY_CONFIG.defaultFolder,
): Promise<CloudinaryUploadResponse> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "")
  if (!apiBaseUrl) {
    throw new Error("Media uploads are unavailable until the API is configured.")
  }

  const csrfResponse = await fetch(`${apiBaseUrl}/api/auth/csrf`, {
    credentials: "include",
  })
  const csrfData = await csrfResponse.json().catch(() => ({}))
  if (!csrfResponse.ok || !csrfData.csrfToken) {
    throw new Error(csrfData.error || "Sign in to the admin area before uploading media.")
  }

  const signatureResponse = await fetch(`${apiBaseUrl}/api/media/signature`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfData.csrfToken,
    },
    body: JSON.stringify({ folder }),
  })

  const signatureData = await signatureResponse.json().catch(() => ({}))
  if (!signatureResponse.ok) {
    throw new Error(
      signatureData.error || `Upload authorization failed (${signatureResponse.status}).`,
    )
  }

  const { cloudName, apiKey, timestamp, signature, folder: signedFolder } =
    signatureData as {
      cloudName: string
      apiKey: string
      timestamp: string
      signature: string
      folder: string
    }

  const formData = new FormData()
  formData.append("file", file)
  formData.append("api_key", apiKey)
  formData.append("timestamp", timestamp)
  formData.append("folder", signedFolder)
  formData.append("signature", signature)

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    throw new Error(
      errorBody.error?.message ||
        `Cloudinary upload failed with status ${response.status}`,
    )
  }

  const data = await response.json()
  return {
    secure_url: data.secure_url,
    public_id: data.public_id,
    width: data.width,
    height: data.height,
    format: data.format,
    bytes: data.bytes,
    created_at: data.created_at,
  }
}
