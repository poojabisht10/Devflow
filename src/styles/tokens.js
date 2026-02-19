export const card = { background:'#141414', border:'1px solid #1e1e1e', borderRadius:10, padding:'20px 24px' }
export const input = { background:'#0a0a0a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 12px', color:'#f0f0f0', fontSize:13, outline:'none', width:'100%', boxSizing:'border-box', fontFamily:'inherit' }
export const textarea = { ...input, resize:'vertical', lineHeight:1.7 }
export const select = { background:'#0a0a0a', border:'1px solid #2a2a2a', borderRadius:6, padding:'8px 12px', color:'#f0f0f0', fontSize:13, outline:'none', cursor:'pointer', fontFamily:'inherit' }
export const btn = { background:'#a3ff70', color:'#0a0a0a', border:'none', borderRadius:6, padding:'8px 16px', fontSize:13, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:6, whiteSpace:'nowrap', fontFamily:'inherit' }
export const btnGhost = { background:'transparent', color:'#888', border:'1px solid #2a2a2a', borderRadius:6, padding:'7px 14px', fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontFamily:'inherit' }
export const label = { fontSize:11, color:'#888', fontWeight:600, marginBottom:4, display:'block', letterSpacing:.5 }
export const h1 = { fontSize:22, fontWeight:800, color:'#f0f0f0', margin:0, letterSpacing:-.5 }
export const h2 = { fontSize:16, fontWeight:700, color:'#f0f0f0', margin:0 }
export const muted = { color:'#888', fontSize:13 }
export const statNum = { fontSize:28, fontWeight:800, color:'#f0f0f0', letterSpacing:-1, margin:0 }
export const tag = (color='#a3ff70') => ({ background:color+'22', color, border:`1px solid ${color}44`, borderRadius:4, padding:'2px 8px', fontSize:11, fontWeight:600, display:'inline-flex', alignItems:'center' })
export const divider = { border:'none', borderTop:'1px solid #1e1e1e', margin:'20px 0' }
