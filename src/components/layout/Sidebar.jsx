import { LayoutDashboard, Link2, CheckSquare, StickyNote, Timer, Code2, Target, Briefcase, BookOpen, Zap, Flame, LogOut } from 'lucide-react'
import { NAV_ITEMS } from '@/constants'
import { useAuth } from '@/context/AuthContext'

const ICONS = {
  dashboard:LayoutDashboard, profiles:Link2, today:CheckSquare, notes:StickyNote,
  timer:Timer, questions:Code2, goals:Target, applications:Briefcase, prep:BookOpen,
}

export default function Sidebar({ active, onChange, streak }) {
  const { user, signOut } = useAuth()
  const current = streak?.current_streak || 0
  const longest = streak?.longest_streak || 0

  return (
    <aside style={{ width:220, background:'#0a0a0a', borderRight:'1px solid #1e1e1e', display:'flex', flexDirection:'column', height:'100vh', position:'fixed', top:0, left:0, zIndex:100 }}>
      {/* Logo */}
      <div style={{ padding:'22px 20px 18px', borderBottom:'1px solid #1e1e1e' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:28, height:28, background:'#a3ff70', borderRadius:6, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Zap size={14} color="#0a0a0a" />
          </div>
          <div>
            <p style={{ margin:0, fontWeight:800, fontSize:15, color:'#f0f0f0', letterSpacing:-.3 }}>DevFlow</p>
            <p style={{ margin:0, fontSize:9, color:'#555', fontWeight:600, letterSpacing:1 }}>PERSONAL PLANNER</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'12px 10px', overflowY:'auto' }}>
        {NAV_ITEMS.map(({ id, label }) => {
          const Icon = ICONS[id]
          const on   = active === id
          return (
            <button
              key={id} onClick={() => onChange(id)}
              aria-current={on ? 'page' : undefined}
              style={{ display:'flex', alignItems:'center', gap:10, width:'100%', padding:'9px 12px', borderRadius:7, border:'none', cursor:'pointer', background:on?'rgba(163,255,112,.08)':'transparent', color:on?'#a3ff70':'#888', fontSize:13, fontWeight:on?600:500, fontFamily:'inherit', marginBottom:2, textAlign:'left', transition:'all .15s' }}
            >
              {Icon && <Icon size={15} />}{label}
            </button>
          )
        })}
      </nav>

      {/* Streak */}
      <div style={{ padding:'12px 16px', borderTop:'1px solid #1e1e1e' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
          <div style={{ width:26, height:26, borderRadius:6, background:'#1e1e1e', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Flame size={13} color="#ff6b6b" />
          </div>
          <div>
            <p style={{ margin:0, fontSize:12, fontWeight:700, color:'#f0f0f0' }}>{current} day streak</p>
            <p style={{ margin:0, fontSize:10, color:'#555' }}>Best: {longest}</p>
          </div>
        </div>

        {/* User + logout */}
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 10px', background:'#141414', borderRadius:7 }}>
          <div style={{ width:24, height:24, borderRadius:6, background:'#a3ff7022', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <span style={{ fontSize:11, color:'#a3ff70', fontWeight:700 }}>
              {user?.email?.[0]?.toUpperCase() || '?'}
            </span>
          </div>
          <p style={{ margin:0, fontSize:11, color:'#888', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 }}>
            {user?.email}
          </p>
          <button
            onClick={signOut}
            title="Sign out"
            style={{ background:'none', border:'none', cursor:'pointer', color:'#555', padding:2, display:'flex', alignItems:'center' }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}
