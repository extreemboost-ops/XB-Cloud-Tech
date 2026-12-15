import { useEffect, useState } from "react"
import { apiRequest } from "../../services/apiClient"
import { ShieldCheck } from "lucide-react"

export default function AdminMfaSettings() {
  const [enabled, setEnabled] = useState(false)
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [secret, setSecret] = useState<string | null>(null)
  const [provisioningUri, setProvisioningUri] = useState<string | null>(null)
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    apiRequest<{ enabled: boolean }>("/api/auth/mfa/status")
      .then((result) => setEnabled(result.enabled))
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load MFA status."))
  }, [])

  const beginEnrollment = async () => {
    setBusy(true); setError(""); setMessage("")
    try {
      const result = await apiRequest<{ secret: string; provisioningUri: string }>("/api/auth/mfa/enroll", {
        method: "POST", body: JSON.stringify({ password }),
      })
      setSecret(result.secret); setProvisioningUri(result.provisioningUri); setPassword("")
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not start MFA enrollment.") }
    finally { setBusy(false) }
  }

  const confirmEnrollment = async () => {
    setBusy(true); setError("")
    try {
      const result = await apiRequest<{ enabled: boolean; recoveryCodes: string[] }>("/api/auth/mfa/confirm", {
        method: "POST", body: JSON.stringify({ code }),
      })
      setEnabled(result.enabled); setRecoveryCodes(result.recoveryCodes); setSecret(null); setProvisioningUri(null); setCode("")
      setMessage("MFA is enabled. Save these recovery codes now; they will not be shown again.")
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not verify the authenticator code.") }
    finally { setBusy(false) }
  }

  const disableMfa = async () => {
    setBusy(true); setError(""); setMessage("")
    try {
      await apiRequest("/api/auth/mfa/disable", { method: "POST", body: JSON.stringify({ password, code }) })
      setEnabled(false); setPassword(""); setCode(""); setRecoveryCodes([]); setMessage("MFA has been disabled for this account.")
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not disable MFA.") }
    finally { setBusy(false) }
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-blue-600"/><div><h2 className="font-bold text-slate-900">Multi-factor authentication</h2><p className="mt-1 text-xs text-slate-500">Use an authenticator app for an additional sign-in step.</p></div></div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    {enabled ? <div className="mt-5 space-y-3">
      <p className="text-sm font-semibold text-emerald-700">MFA is enabled on this account.</p>
      <label className="block text-xs font-semibold text-slate-700">Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
      <label className="block text-xs font-semibold text-slate-700">Authenticator or recovery code<input value={code} onChange={(event) => setCode(event.target.value)} autoComplete="one-time-code" className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
      <button type="button" disabled={busy || !password || !code} onClick={disableMfa} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50">{busy ? "Working..." : "Disable MFA"}</button>
    </div> : secret ? <div className="mt-5 space-y-4">
      <p className="text-sm text-slate-700">Add this account to your authenticator app using the setup key or URI, then enter its current six-digit code.</p>
      <div><p className="text-xs font-semibold text-slate-500">Setup key</p><code className="mt-1 block break-all rounded-lg bg-slate-50 p-3 text-sm">{secret}</code></div>
      <details><summary className="cursor-pointer text-xs font-semibold text-blue-700">Show provisioning URI</summary><code className="mt-2 block break-all rounded-lg bg-slate-50 p-3 text-xs">{provisioningUri}</code></details>
      <label className="block text-xs font-semibold text-slate-700">6-digit authenticator code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
      <div className="flex gap-3"><button type="button" disabled={busy || code.length !== 6} onClick={confirmEnrollment} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Confirm and enable</button><button type="button" onClick={() => { setSecret(null); setProvisioningUri(null); setCode("") }} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button></div>
    </div> : <div className="mt-5 space-y-3">
      <label className="block text-xs font-semibold text-slate-700">Confirm your password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
      <button type="button" disabled={busy || !password} onClick={beginEnrollment} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Working..." : "Set up MFA"}</button>
    </div>}
    {recoveryCodes.length > 0 && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><h3 className="font-bold text-amber-900">Recovery codes — save them now</h3><p className="mt-1 text-xs text-amber-800">Each code works once. Store them somewhere private and secure.</p><ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm">{recoveryCodes.map((item) => <li key={item}>{item}</li>)}</ul><button type="button" onClick={() => setRecoveryCodes([])} className="mt-3 text-xs font-semibold text-amber-900 underline">I saved these codes</button></div>}
  </section>
}
