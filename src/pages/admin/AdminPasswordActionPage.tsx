import { FormEvent, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, KeyRound, Mail, Shield } from "lucide-react"
import { apiRequest } from "../../services/apiClient"

export default function AdminPasswordActionPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mode = params.get("mode") === "invite" ? "invite" : "reset"
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token") || ""
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(""); setError(""); setBusy(true)
    try {
      if (!token) {
        await apiRequest("/api/auth/password-reset", {method: "POST", body: JSON.stringify({email})})
        setMessage("If an active account matches that email, reset instructions will be sent.")
      } else {
        if (password.length < 14) throw new Error("Use a password with at least 14 characters.")
        if (password !== confirmPassword) throw new Error("The passwords do not match.")
        const path = mode === "invite" ? "/api/auth/accept-invitation" : "/api/auth/password-reset/confirm"
        await apiRequest(path, {method: "POST", body: JSON.stringify({token, password})})
        setMessage(mode === "invite" ? "Invitation accepted. You can now sign in." : "Password updated. You can now sign in.")
        window.history.replaceState(null, "", window.location.pathname + window.location.search)
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The request could not be completed.")
    } finally { setBusy(false) }
  }

  const hasActionToken = Boolean(token)
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
      <main className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-7 sm:p-9">
        <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-5"><Shield className="w-6 h-6" /></div>
        <h1 className="text-2xl font-bold text-slate-900">{hasActionToken ? (mode === "invite" ? "Accept your invitation" : "Set a new password") : mode === "invite" ? "Invitation link incomplete" : "Reset your password"}</h1>
        <p className="mt-2 mb-6 text-sm text-slate-600">{hasActionToken ? "Choose a strong password with at least 14 characters." : mode === "invite" ? "Ask your administrator to send a new invitation link." : "Enter your admin email. If an active account matches, we will email you a reset link."}</p>
        {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {message && <div role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}{hasActionToken && <button className="ml-2 font-semibold underline" onClick={() => navigate("/admin/login", {replace: true})}>Sign in</button>}</div>}
        {mode === "reset" && (!message || !hasActionToken) && (
          <form onSubmit={submit} className="space-y-4">
            {!hasActionToken ? <label className="block text-sm font-medium text-slate-700">Admin email
              <span className="relative mt-1 block"><Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3" /></span>
            </label> : <>
              <label className="block text-sm font-medium text-slate-700">New password
                <span className="relative mt-1 block"><KeyRound className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input required minLength={14} maxLength={256} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3" /></span>
              </label>
              <label className="block text-sm font-medium text-slate-700">Confirm password
                <input required minLength={14} maxLength={256} type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5" />
              </label>
            </>}
            <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Please wait..." : hasActionToken ? "Save password" : "Send reset link"}</button>
          </form>
        )}
        {mode === "invite" && hasActionToken && !message && (
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">New password<input required minLength={14} maxLength={256} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5" /></label>
            <label className="block text-sm font-medium text-slate-700">Confirm password<input required minLength={14} maxLength={256} type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5" /></label>
            <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Please wait..." : "Accept invitation"}</button>
          </form>
        )}
        <Link to="/admin/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft className="w-4 h-4" />Back to sign in</Link>
      </main>
    </div>
  )
}
