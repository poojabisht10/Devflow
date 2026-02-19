import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartTooltip, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { TIMER_MODES } from '@/constants'
import { useTable } from '@/hooks/useTable'
import { useStreak } from '@/hooks/useStreak'
import { today, getDayName, getLastNDays, formatDate } from '@/utils/helpers'

const C = 2 * Math.PI * 90

export default function FocusTimer() {
  const { data:sessions, loading, add } = useTable('focus_sessions', { orderBy:'created_at' })
  const { updateStreak } = useStreak()

  const [mode,      setMode]      = useState('pomodoro')
  const [customMins,setCustomMins]= useState(30)
  const [seconds,   setSeconds]   = useState(TIMER_MODES.pomodoro.minutes*60)
  const [running,   setRunning]   = useState(false)
  const [label,     setLabel]     = useState('Work Session')
  const [completed, setCompleted] = useState(0)
  const ref = useRef(null)

  const totalSecs = (mode==='custom'?customMins:TIMER_MODES[mode].minutes)*60
  const pct   = ((totalSecs-seconds)/totalSecs)*100
  const mins  = Math.floor(seconds/60).toString().padStart(2,'0')
  const secs  = (seconds%60).toString().padStart(2,'0')

  const reset = (m, cm) => {
    setRunning(false); clearInterval(ref.current)
    const dur = (m||mode)==='custom'?(cm??customMins):TIMER_MODES[m||mode].minutes
    setSeconds(dur*60)
  }

  useEffect(() => {
    if (!running) { clearInterval(ref.current); return }
    ref.current = setInterval(() => {
      setSeconds(s => {
        if (s<=1) {
          clearInterval(ref.current); setRunning(false); setCompleted(c=>c+1)
          const dur = Math.round((totalSecs-1)/60)
          add({ label, duration:dur, type:mode, date:today() })
          updateStreak(today())
          return 0
        }
        return s-1
      })
    }, 1000)
    return () => clearInterval(ref.current)
  }, [running])

  if (loading) return <LoadingPage />

  const weekData = getLastNDays(7).map(ds=>({
    day:  getDayName(ds),
    mins: sessions.filter(s=>s.date===ds).reduce((a,s)=>a+s.duration,0),
  }))
  const todayMins  = sessions.filter(s=>s.date===today()).reduce((a,s)=>a+s.duration,0)
  const todayCount = sessions.filter(s=>s.date===today()).length
  const recent     = [...sessions].slice(0,8)

  return (
    <div className="page">
      <h1 style={{ ...S.h1, marginBottom:28 }}>Focus Timer</h1>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24 }}>
        <div style={S.card}>
          <div style={{ display:'flex', gap:8, marginBottom:32, flexWrap:'wrap' }}>
            {Object.entries(TIMER_MODES).map(([m,{label:lbl}])=>(
              <button key={m} onClick={()=>{ setMode(m); reset(m) }}
                style={{ ...S.btnGhost, background:mode===m?'#a3ff7022':'transparent', color:mode===m?'#a3ff70':'#888', border:`1px solid ${mode===m?'#a3ff70':'#2a2a2a'}` }}>
                {lbl}
              </button>
            ))}
          </div>

          {mode==='custom' && (
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
              <label style={{ ...S.label, margin:0 }}>DURATION</label>
              <input type="number" min={1} max={240} style={{ ...S.input, width:80 }} value={customMins}
                onChange={e=>{ setCustomMins(+e.target.value); if(!running) setSeconds(+e.target.value*60) }} />
              <span style={S.muted}>minutes</span>
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:28 }}>
            <div style={{ position:'relative' }}>
              <svg width={220} height={220}>
                <circle cx={110} cy={110} r={90} fill="none" stroke="#1e1e1e" strokeWidth={8} />
                <circle cx={110} cy={110} r={90} fill="none"
                  stroke={running?'#a3ff70':seconds===totalSecs?'#333':'#f5a623'}
                  strokeWidth={8} strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C*(1-pct/100)}
                  transform="rotate(-90 110 110)"
                  style={{ transition:'stroke-dashoffset 1s linear, stroke .3s' }}
                />
              </svg>
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <p style={{ margin:0, fontSize:42, fontWeight:800, color:'#f0f0f0', fontFamily:'var(--font-mono)', letterSpacing:2 }}>{mins}:{secs}</p>
                <p style={{ margin:'4px 0 0', fontSize:12, color:'#888' }}>{running?'FOCUS':seconds===0?'DONE ✓':'READY'}</p>
              </div>
            </div>

            <div>
              <label style={{ ...S.label, textAlign:'center' }}>SESSION LABEL</label>
              <input style={{ ...S.input, textAlign:'center', width:200 }} value={label} onChange={e=>setLabel(e.target.value)} />
            </div>

            <div style={{ display:'flex', gap:12 }}>
              <button style={{ ...S.btn, background:running?'#ff6b6b':'#a3ff70', padding:'12px 28px', fontSize:15 }} onClick={()=>setRunning(r=>!r)}>
                {running?<Pause size={16}/>:<Play size={16}/>} {running?'Pause':'Start'}
              </button>
              <button style={{ ...S.btnGhost, padding:'12px 16px' }} onClick={()=>reset()}><RotateCcw size={16}/></button>
            </div>

            <div style={{ display:'flex', gap:28 }}>
              {[{v:completed,l:'This session',c:'#a3ff70'},{v:`${todayMins}m`,l:'Today total',c:'#f5a623'},{v:todayCount,l:'Sessions today',c:'#8b5cf6'}].map(({v,l,c})=>(
                <div key={l} style={{ textAlign:'center' }}>
                  <p style={{ margin:0, fontSize:22, fontWeight:800, color:c }}>{v}</p>
                  <p style={{ ...S.muted, fontSize:11 }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={S.card}>
            <h2 style={{ ...S.h2, marginBottom:16 }}>Weekly Focus</h2>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={weekData}>
                <defs>
                  <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#a3ff70" stopOpacity={.25}/>
                    <stop offset="95%" stopColor="#a3ff70" stopOpacity={0}  />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'#666',fontSize:10}} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="mins" name="mins" stroke="#a3ff70" fill="url(#wg)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={S.card}>
            <h2 style={{ ...S.h2, marginBottom:14 }}>Recent Sessions</h2>
            {recent.length===0?<p style={{ ...S.muted, fontSize:12 }}>No sessions yet</p>
            :recent.map(s=>(
              <div key={s.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #1e1e1e' }}>
                <div>
                  <p style={{ margin:0, fontSize:13, color:'#e0e0e0' }}>{s.label||'Session'}</p>
                  <p style={{ margin:0, fontSize:11, color:'#666' }}>{formatDate(s.date)}</p>
                </div>
                <span style={S.tag('#a3ff70')}>{s.duration}m</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
