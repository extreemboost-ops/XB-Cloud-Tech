import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { neonAuthClient } from "../services/neonAuthClient"

type NeonUser = {
  email: string
  name: string
  emailVerified: boolean
}

export default function NeonAuthPage() {
  const [user, setUser] = useState<NeonUser | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isSignUp, setIsSignUp] = useState(true)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (!neonAuthClient) {
      setError("Authentication is not configured for this deployment.")
      setLoading(false)
      return
    }
    let active = true
    neonAuthClient.getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError
        if (active && data?.user) setUser(data.user as NeonUser)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not check your sign-in session.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!neonAuthClient) {
      setError("Authentication is not configured for this deployment.")
      return
    }
    setError("")
    setNotice("")
    setSubmitting(true)
    try {
      const result = isSignUp
        ? await neonAuthClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await neonAuthClient.signIn.email({ email: email.trim(), password })
      if (result.error) throw new Error(result.error.message || "Authentication request failed.")

      const sessionResult = await neonAuthClient.getSession()
      if (sessionResult.error) throw new Error(sessionResult.error.message || "Could not read your new session.")
      if (sessionResult.data?.user) {
        setUser(sessionResult.data.user as NeonUser)
        setPassword("")
      } else if (isSignUp) {
        setNotice("Account created. Check your email for any verification step, then sign in.")
        setIsSignUp(false)
        setPassword("")
      } else {
        throw new Error("Sign-in succeeded, but no current user session was returned.")
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Authentication request failed.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSignOut() {
    if (!neonAuthClient) return
    setError("")
    const result = await neonAuthClient.signOut()
    if (result.error) {
      setError(result.error.message || "Could not sign out.")
      return
    }
    setUser(null)
    setNotice("You have signed out.")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-7 shadow-2xl shadow-black/30 sm:p-9">
        <Link to="/" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">XB Cloud Tech</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">Neon Managed Better Auth</p>
        <h1 className="mt-2 text-3xl font-bold">{user ? "Your account" : isSignUp ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          {user ? "Your Neon Auth session is active." : "Sign up or sign in with your email and password."}
        </p>

        {loading ? <p className="mt-8 text-sm text-slate-400">Checking your session…</p> : user ? (
          <div className="mt-8 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs text-slate-400">Signed in as</p>
              <p className="mt-1 break-all font-semibold">{user.email}</p>
              <p className="mt-2 text-xs text-slate-400">{user.emailVerified ? "Email verified" : "Email not verified"}</p>
            </div>
            <button onClick={handleSignOut} className="w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold hover:bg-white/10">Sign out</button>
          </div>
        ) : (
          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {isSignUp && <label className="block text-sm font-medium text-slate-300">Name<input autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400" /></label>}
            <label className="block text-sm font-medium text-slate-300">Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400" /></label>
            <label className="block text-sm font-medium text-slate-300">Password<input type="password" autoComplete={isSignUp ? "new-password" : "current-password"} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400" /><span className="mt-1 block text-xs text-slate-500">At least 8 characters.</span></label>
            {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
            {notice && <p role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">{notice}</p>}
            <button disabled={submitting} className="w-full rounded-xl bg-blue-500 px-4 py-3 text-sm font-bold text-white hover:bg-blue-400 disabled:cursor-wait disabled:opacity-60">{submitting ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}</button>
            <p className="text-center text-sm text-slate-400">{isSignUp ? "Already have an account?" : "New to XB Cloud Tech?"}{" "}<button type="button" onClick={() => { setIsSignUp(!isSignUp); setError(""); setNotice("") }} className="font-semibold text-cyan-300 hover:text-cyan-200">{isSignUp ? "Sign in" : "Sign up"}</button></p>
          </form>
        )}

        {!loading && !user && (error || notice) && <div className="sr-only">Authentication status updated</div>}
        <p className="mt-7 border-t border-white/10 pt-5 text-xs leading-5 text-slate-500">This account signs in to Neon Auth. CMS administrator access is managed separately.</p>
      </section>
    </main>
  )
}
