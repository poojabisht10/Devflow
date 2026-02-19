import * as S from '@/styles/tokens'

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 12px' }}>
      <p style={{ margin:0, fontSize:12, color:'#888' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin:'2px 0 0', fontSize:13, fontWeight:700, color:p.color||'#a3ff70' }}>
          {p.value} {p.name}
        </p>
      ))}
    </div>
  )
}

export function StatCard({ label, value, sub, accent='#a3ff70', icon:Icon }) {
  return (
    <div style={S.card}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <p style={{ ...S.muted, marginBottom:6 }}>{label}</p>
          <p style={{ ...S.statNum, color:accent }}>{value}</p>
          {sub && <p style={{ ...S.muted, fontSize:11, marginTop:4 }}>{sub}</p>}
        </div>
        {Icon && <div style={{ background:accent+'15', borderRadius:8, padding:8 }}><Icon size={18} color={accent} /></div>}
      </div>
    </div>
  )
}

export function EmptyState({ icon:Icon, message }) {
  return (
    <div style={{ ...S.card, textAlign:'center', padding:60 }}>
      {Icon && <Icon size={32} color="#333" style={{ marginBottom:12 }} />}
      <p style={S.muted}>{message}</p>
    </div>
  )
}

export function ProgressBar({ value, max, color='#a3ff70', height=8 }) {
  const pct = max > 0 ? Math.min(100, Math.round((value/max)*100)) : 0
  return (
    <div style={{ background:'#1e1e1e', borderRadius:6, height }}>
      <div style={{ background:color, height, borderRadius:6, width:`${pct}%`, transition:'width .3s ease' }} />
    </div>
  )
}

export function Tag({ children, color='#a3ff70' }) {
  return <span style={S.tag(color)}>{children}</span>
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
      <div>
        <h1 style={S.h1}>{title}</h1>
        {subtitle && <p style={{ ...S.muted, marginTop:4 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function LoadingPage() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
      <div className="spinner" />
      <p style={{ color:'#555', fontSize:13 }}>Loading…</p>
    </div>
  )
}

export function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <div style={{ background:'#3a1a1a', border:'1px solid #ff6b6b44', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#ff6b6b' }}>
      ⚠️ {message}
    </div>
  )
}
