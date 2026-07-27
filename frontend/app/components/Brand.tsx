export default function Brand() {
  return (
    <div className="brand">
      <svg viewBox="0 0 64 64" fill="none" aria-label="aryafynd logo" className="brand-mark">
        <rect x="6" y="6" width="52" height="52" rx="16" stroke="currentColor" strokeWidth="5" />
        <path d="M18 42L32 18L46 42" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 34H40" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <div>
        <div>aryafynd</div>
        <div className="small muted">AI feedback system</div>
      </div>
    </div>
  )
}
