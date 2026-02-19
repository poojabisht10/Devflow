import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useStreak } from '@/hooks/useStreak'
import Sidebar from '@/components/layout/Sidebar'
import Auth         from '@/pages/Auth'
import Dashboard    from '@/pages/Dashboard'
import Profiles     from '@/pages/Profiles'
import TodayPlan    from '@/pages/TodayPlan'
import Notes        from '@/pages/Notes'
import FocusTimer   from '@/pages/FocusTimer'
import QuestionLog  from '@/pages/QuestionLog'
import Goals        from '@/pages/Goals'
import Applications from '@/pages/Applications'
import InterviewPrep from '@/pages/InterviewPrep'

const PAGES = {
  dashboard:    <Dashboard />,
  profiles:     <Profiles />,
  today:        <TodayPlan />,
  notes:        <Notes />,
  timer:        <FocusTimer />,
  questions:    <QuestionLog />,
  goals:        <Goals />,
  applications: <Applications />,
  prep:         <InterviewPrep />,
}

function AppShell() {
  const [view, setView]  = useState('dashboard')
  const { streak }       = useStreak()

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active={view} onChange={setView} streak={streak} />
      <main style={{ marginLeft:220, flex:1, minHeight:'100vh', background:'#0f0f0f' }}>
        {PAGES[view]}
      </main>
    </div>
  )
}

export default function App() {
  const { user, loading } = useAuth()

  // Global loading screen while session resolves
  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'#0a0a0a', flexDirection:'column', gap:16 }}>
        <div className="spinner" style={{ width:28, height:28 }} />
        <p style={{ color:'#555', fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>Loading DevFlow…</p>
      </div>
    )
  }

  // Not logged in — show auth page
  if (!user) return <Auth />

  // Logged in — show the app
  return <AppShell />
}
