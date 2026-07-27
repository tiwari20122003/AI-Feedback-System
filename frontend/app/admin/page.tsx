import Brand from '@/app/components/Brand'
import AdminPanel from '@/app/components/AdminPanel'

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const params = await searchParams
  const key = params.key || ''
  return (
    <main className="app-shell">
      <div className="topbar">
        <Brand />
        <a className="pill" href="/">User dashboard</a>
      </div>
      {key ? <AdminPanel accessKey={key} /> : <div className="card card-pad">Missing admin key. Open this page as <strong>/admin?key=your_admin_access_key</strong>.</div>}
    </main>
  )
}
