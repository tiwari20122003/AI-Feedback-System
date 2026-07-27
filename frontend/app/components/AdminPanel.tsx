'use client'

import { useEffect, useMemo, useState } from 'react'
import { formatDate } from '@/lib/utils'

type Submission = {
  id: string
  user_rating: number
  user_review: string
  ai_user_response: string
  ai_summary: string
  ai_recommended_action: string
  llm_status: string
  error_message: string | null
  created_at: string
}

type ApiPayload = {
  ok: boolean
  data?: {
    metrics: {
      total_submissions: number
      average_rating: number
      llm_success_count: number
      low_rating_count: number
      rating_breakdown: Record<string, number>
    }
    submissions: Submission[]
  }
}

export default function AdminPanel({ accessKey }: { accessKey: string }) {
  const [loading, setLoading] = useState(true)
  const [payload, setPayload] = useState<ApiPayload | null>(null)
  const [ratingFilter, setRatingFilter] = useState('all')

  async function load() {
    setLoading(true)
    const response = await fetch(`/api/submissions?admin_key=${encodeURIComponent(accessKey)}`, { cache: 'no-store' })
    const json = await response.json()
    setPayload(json)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [accessKey])

  const filtered = useMemo(() => {
    const items = payload?.data?.submissions || []
    if (ratingFilter === 'all') return items
    return items.filter((item) => String(item.user_rating) === ratingFilter)
  }, [payload, ratingFilter])

  if (loading && !payload) return <div className="card card-pad">Loading admin dashboard...</div>
  if (!payload?.ok || !payload.data) return <div className="card card-pad">Admin access failed or data unavailable.</div>

  const { metrics } = payload.data

  return (
    <div className="grid admin-grid">
      <div className="stack">
        <div className="card card-pad stack">
          <h1 className="heading-lg">Admin controls</h1>
          <div className="field">
            <label>Filter by rating</label>
            <select className="select" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
              <option value="all">All ratings</option>
              <option value="1">1 star</option>
              <option value="2">2 stars</option>
              <option value="3">3 stars</option>
              <option value="4">4 stars</option>
              <option value="5">5 stars</option>
            </select>
          </div>
          <button className="btn btn-secondary" onClick={load}>Refresh now</button>
          <div className="footer-note">Auto-refresh every 15 seconds</div>
        </div>
        <div className="card card-pad stack">
          <h2 className="heading-lg">Rating counts</h2>
          <div className="table-mini">
            {Object.entries(metrics.rating_breakdown).map(([key, value]) => (
              <div className="row-mini" key={key}><span>{key} star</span><strong>{value}</strong></div>
            ))}
          </div>
        </div>
      </div>
      <div className="stack">
        <div className="kpi-grid">
          <div className="metric"><div className="metric-value">{metrics.total_submissions}</div><div className="metric-label">Total submissions</div></div>
          <div className="metric"><div className="metric-value">{metrics.average_rating.toFixed(2)}</div><div className="metric-label">Average rating</div></div>
          <div className="metric"><div className="metric-value">{metrics.llm_success_count}</div><div className="metric-label">LLM success count</div></div>
          <div className="metric"><div className="metric-value">{metrics.low_rating_count}</div><div className="metric-label">Low ratings 1-2</div></div>
        </div>
        <div className="card card-pad">
          <h2 className="heading-lg">Submissions</h2>
          <div className="admin-list submissions">
            {filtered.length === 0 ? <div className="empty">No submissions found.</div> : filtered.map((item) => (
              <div key={item.id} className="submission">
                <div className="submission-top">
                  <div>
                    <div className="pill">{item.user_rating}/5 stars</div>
                    <div className="small muted" style={{marginTop:8}}>{formatDate(item.created_at)}</div>
                  </div>
                  <div className={`pill ${item.llm_status === 'success' ? 'ok' : 'fail'}`}>{item.llm_status}</div>
                </div>
                <div className="stack">
                  <div><strong>User review:</strong><div className="muted">{item.user_review}</div></div>
                  <div><strong>AI summary:</strong><div className="muted">{item.ai_summary}</div></div>
                  <div><strong>Recommended action:</strong><div className="muted">{item.ai_recommended_action}</div></div>
                  <div><strong>User-facing response:</strong><div className="muted">{item.ai_user_response}</div></div>
                  {item.error_message ? <div className="status status-error">{item.error_message}</div> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
