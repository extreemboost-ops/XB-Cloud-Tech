import AdminMfaSettings from "../../components/admin/AdminMfaSettings"

export default function AdminSecurityPage() {
  return <div className="mx-auto max-w-3xl space-y-6"><header><h1 className="text-2xl font-black text-slate-900">Account Security</h1><p className="mt-1 text-sm text-slate-500">Manage sign-in verification for your administrator account.</p></header><AdminMfaSettings /></div>
}
