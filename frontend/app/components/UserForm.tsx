'use client'

import { useState } from 'react'

type ApiResponse = {
  ok: boolean
  data?: {
    id: string
    user_rating: number
    user_review: string
    ai_user_response: string
    ai_summary: string
    ai_recommended_action: string
    llm_status: string
    created_at: string
  }
  error?: { code: string; message: string }
}

export default function UserForm() {
  const [rating, setRating] = useState<number>(5)
  const [review, setReview] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{type:'success'|'error',message:string}|null>(null)
  const [result, setResult] = useState<ApiResponse['data'] | null>(null)

  async function submitForm(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setStatus(null)
    setResult(null)
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, review })
      })
      const payload: ApiResponse = await response.json()
      if (!response.ok || !payload.ok || !payload.data) {
        setStatus({ type: 'error', message: payload.error?.message || 'Submission failed' })
      } else {
        setStatus({ type: 'success', message: 'Feedback submitted successfully' })
        setResult(payload.data)
        setReview('')
        setRating(5)
      }
    } catch {
      setStatus({ type: 'error', message: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card card-pad stack">
      <div>
        <h1 className="heading-xl">Share feedback</h1>
        <p className="muted">Select a rating, write a review and receive an AI-generated response instantly.</p>
      </div>
      <form className="stack" onSubmit={submitForm}>
        <div className="field">
          <label>Star rating</label>
          <div className="rating-row">
            {[1,2,3,4,5].map((value) => (
              <button type="button" key={value} className={`rating-btn ${rating===value ? 'active' : ''}`} onClick={() => setRating(value)}>{value}★</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="review">Review</label>
          <textarea id="review" className="textarea" value={review} onChange={(e) => setReview(e.target.value)} placeholder="Write your review here" maxLength={3000} />
          <div className="small muted">{review.length}/3000</div>
        </div>
        {status && <div className={`status ${status.type === 'success' ? 'status-success' : 'status-error'}`}>{status.message}</div>}
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit feedback'}</button>
      </form>
      {result && (
        <div className="card card-pad" style={{background:'#fbfbf9'}}>
          <h2 className="heading-lg">AI response</h2>
          <p>{result.ai_user_response}</p>
          <div className="footer-note">Submission stored successfully. LLM status: {result.llm_status}</div>
        </div>
      )}
    </div>
  )
}
