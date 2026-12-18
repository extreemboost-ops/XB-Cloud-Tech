import React, { useState } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { useAdminAuth } from "../../context/AdminAuthContext"
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
} from "lucide-react"

export const AdminLoginPage: React.FC = () => {
  const { login, completeMfa, cancelMfa, mfaPending, isAuthenticated } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState("suhailabas5560@gmail.com")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [verificationCode, setVerificationCode] = useState("")

  const rawDest = (location.state as any)?.from?.pathname
  const destination =
    !rawDest || rawDest === "/admin/login" || rawDest === "/admin"
      ? "/admin/dashboard"
      : rawDest

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true })
    }
  }, [isAuthenticated, destination, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = mfaPending
        ? await completeMfa(verificationCode)
        : await login(email, password)
      if (res.success) {
        if ("mfaRequired" in res && res.mfaRequired) {
          setVerificationCode("")
        } else {
          navigate(destination, { replace: true })
        }
      } else {
        setError(
          res.error ||
            "Authentication failed. Please verify your administrative email.",
        )
      }
    } catch {
      setError("An unexpected network or service error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Shield className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900">
          XB Cloud Tech CMS Portal
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600">
          Enterprise Content Management & Visual Administration
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-200 sm:px-10">
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mfaPending ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Authenticator code or recovery code</label>
                <input autoFocus required value={verificationCode} onChange={(event) => setVerificationCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className="block w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg tracking-[0.3em] text-center focus:outline-none focus:ring-2 focus:ring-blue-600" />
                <p className="mt-2 text-xs text-slate-500">Enter the six-digit code from your authenticator app, or one unused recovery code.</p>
              </div>
            ) : <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Administrative Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="suhailabas5560@gmail.com"
                  className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>
            </>}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition-all shadow-md shadow-blue-500/25 disabled:opacity-50"
              >
                {loading ? "Authenticating..." : mfaPending ? "Verify and Sign In" : "Sign In to Administration"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {!mfaPending && <div className="mt-4 text-right">
            <Link to="/admin/password-action?mode=reset" className="text-xs font-semibold text-blue-600 hover:underline">Forgot password?</Link>
          </div>}
          {mfaPending && <button type="button" onClick={() => { cancelMfa(); setVerificationCode(""); setError(null) }} className="mt-4 w-full text-center text-xs font-semibold text-slate-500 hover:text-blue-600">Start sign-in again</button>}

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
            >
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage
