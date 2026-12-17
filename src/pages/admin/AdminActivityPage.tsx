import React, { useEffect, useState } from "react"
import { apiRequest } from "../../services/apiClient"
import { Search, Clock, ChevronLeft, ChevronRight } from "lucide-react"

interface AuditEvent {
  id: string
  user_id: string | null
  user_name: string
  action: string
  entity_type: string
  entity_id: string | null
  summary: string | null
  details: Record<string, unknown>
  created_at: string
}

const PAGE_SIZE = 50

export default function AdminActivityPage() {
  const [events, setEvents] = useState<AuditEvent[]>([])
  const [search, setSearch] = useState("")
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) })
    if (search.trim()) query.set("search", search.trim())
    apiRequest<{ items: AuditEvent[] }>(`/api/admin/activity?${query}`)
      .then(({ items }) => { if (active) { setEvents(items); setError("") } })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Audit events could not be loaded.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [offset, search])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Audit Activity Log</h1>
        <p className="mt-1 text-xs text-slate-500">Administrative events recorded by the production API.</p>
      </div>
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(event) => { setSearch(event.target.value); setOffset(0) }} placeholder="Search administrator, action, or entity..." className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600" />
      </div>
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead><tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500"><th className="px-6 py-3">Timestamp</th><th className="px-4 py-3">Administrator</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Entity</th><th className="px-6 py-3">Details</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!loading && events.length === 0 && <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-500">No audit events found.</td></tr>}
            {events.map((event) => <tr key={event.id} className="hover:bg-slate-50/60">
              <td className="whitespace-nowrap px-6 py-4 text-slate-500"><Clock className="mr-1.5 inline h-3.5 w-3.5" />{new Date(event.created_at).toLocaleString()}</td>
              <td className="px-4 py-4 font-semibold text-slate-900">{event.user_name}</td>
              <td className="px-4 py-4"><span className="font-semibold text-slate-900">{event.action.split("_").join(" ")}</span></td>
              <td className="px-4 py-4"><span className="font-semibold text-slate-800">{event.entity_type}</span>{event.entity_id && <code className="mt-1 block max-w-40 truncate text-[10px] text-slate-400">{event.entity_id}</code>}</td>
              <td className="max-w-sm px-6 py-4 text-slate-500">{event.summary || "—"}</td>
            </tr>)}
          </tbody>
        </table>
        {loading && <p className="px-6 py-4 text-xs text-slate-500">Loading audit events…</p>}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <span className="text-xs text-slate-500">Showing {events.length ? offset + 1 : 0}–{offset + events.length}</span>
          <div className="flex gap-2"><button disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button><button disabled={events.length < PAGE_SIZE || loading} onClick={() => setOffset(offset + PAGE_SIZE)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button></div>
        </div>
      </div>
    </div>
  )
}
