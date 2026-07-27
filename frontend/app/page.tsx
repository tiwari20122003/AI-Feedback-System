import Brand from '@/app/components/Brand'
import UserForm from '@/app/components/UserForm'

export default function HomePage() {
  return (
    <main className="app-shell">
      <div className="topbar">
        <Brand />
        <a className="pill" href="/admin">Admin dashboard</a>
      </div>
      <div className="grid user-grid">
        <UserForm />
        <div className="stack">
          <div className="card card-pad">
            <h2 className="heading-lg">How it works</h2>
            <p className="muted">Your review is validated on the server, processed with a server-side LLM call and stored in a shared PostgreSQL database.</p>
          </div>
          <div className="card card-pad">
            <h2 className="heading-lg">Edge case handling</h2>
            <div className="stack muted">
              <div>Empty reviews return a structured validation error.</div>
              <div>Long reviews are limited using configurable environment rules.</div>
              <div>LLM failures fall back to safe responses while still storing the submission.</div>
            </div>
          </div>
          <div className="card card-pad">
            <h2 className="heading-lg">JSON contract</h2>
            <div className="muted">Request: {`{ "rating": 1-5, "review": "string" }`}</div>
            <div className="muted">Response: {`{ "ok": true|false, "data"|"error": ... }`}</div>
          </div>
        </div>
      </div>
    </main>
  )
}
