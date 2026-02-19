import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { CheckSquare, Code2, Flame, Target } from 'lucide-react'
import { StatCard, ChartTooltip, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { useTable } from '@/hooks/useTable'
import { useStreak } from '@/hooks/useStreak'
import { today, getDayName, getLastNDays, formatDate } from '@/utils/helpers'

export default function Dashboard() {
  const { data: todos,    loading: l1 } = useTable('todos',           { orderBy:'date' })
  const { data: questions,loading: l2 } = useTable('questions',       { orderBy:'created_at' })
  const { data: goals,    loading: l3 } = useTable('goals',           { orderBy:'created_at' })
  const { data: apps,     loading: l4 } = useTable('job_applications',{ orderBy:'created_at' })
  const { data: sessions, loading: l5 } = useTable('focus_sessions',  { orderBy:'created_at' })
  const { streak, loading: l6 }          = useStreak()

  if (l1||l2||l3||l4||l5||l6) return <LoadingPage />

  const todayStr   = today()
  const doneTodos  = todos.filter(t => t.date === todayStr && t.done).length
  const totalTodos = todos.filter(t => t.date === todayStr).length
  const recentQs   = questions.filter(q => (new Date() - new Date(q.date)) < 7*86400000).length
  const activeGoals= goals.filter(g => (g.current||0) < g.target).length
  const pendingApps= apps.filter(a => !['Offer','Rejected','Withdrawn'].includes(a.status)).length
  const activeDates= streak.active_dates || []

  const last14 = getLastNDays(14).map(ds => ({
    date: getDayName(ds), full: ds,
    count: questions.filter(q => q.date === ds).length,
  }))

  const easy = questions.filter(q=>q.difficulty==='Easy').length
  const med  = questions.filter(q=>q.difficulty==='Medium').length
  const hard = questions.filter(q=>q.difficulty==='Hard').length
  const pieData = [
    { name:'Easy',   value:easy, color:'#a3ff70' },
    { name:'Medium', value:med,  color:'#f5a623' },
    { name:'Hard',   value:hard, color:'#ff6b6b' },
  ].filter(d=>d.value>0)

  const weekSessions = getLastNDays(7).map(ds => ({
    day:  getDayName(ds),
    mins: sessions.filter(s=>s.date===ds).reduce((a,s)=>a+s.duration,0),
  }))

  const topicMap = {}
  questions.forEach(q => { topicMap[q.topic||'Other']=(topicMap[q.topic||'Other']||0)+1 })
  const topTopics = Object.entries(topicMap).sort((a,b)=>b[1]-a[1]).slice(0,6)
    .map(([topic,count])=>({topic,count}))

  return (
    <div className="page">
      <div style={{ marginBottom:28 }}>
        <h1 style={S.h1}>Dashboard</h1>
        <p style={{ ...S.muted, marginTop:4 }}>
          {new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}
        </p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <StatCard label="Today's Tasks"    value={`${doneTodos}/${totalTodos}`} sub={totalTodos?`${Math.round(doneTodos/totalTodos*100)}% done`:'No tasks set'} accent="#a3ff70" icon={CheckSquare} />
        <StatCard label="Questions Solved" value={questions.length}             sub={`+${recentQs} this week`}  accent="#f5a623" icon={Code2}    />
        <StatCard label="Current Streak"   value={`${streak.current_streak}d`} sub={`Best: ${streak.longest_streak}d`} accent="#ff6b6b" icon={Flame}  />
        <StatCard label="Active Goals"     value={activeGoals}                  sub={`${pendingApps} apps pending`}    accent="#8b5cf6" icon={Target} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:14, marginBottom:14 }}>
        <div style={S.card}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h2 style={S.h2}>Questions — Last 14 Days</h2>
            <span style={S.tag('#a3ff70')}>{questions.length} total</span>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={last14} barCategoryGap="30%">
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill:'#666',fontSize:10}} />
              <YAxis hide />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {last14.map((d,i)=>(
                  <Cell key={i} fill={d.full===todayStr?'#fff':d.count>0?'#a3ff70':'#1e1e1e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={S.card}>
          <h2 style={{ ...S.h2, marginBottom:16 }}>Difficulty Split</h2>
          {pieData.length>0 ? (
            <>
              <ResponsiveContainer width="100%" height={100}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={48} dataKey="value" paddingAngle={3}>
                    {pieData.map((d,i)=><Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{background:'#1a1a1a',border:'1px solid #2a2a2a',borderRadius:6,fontSize:12}} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', justifyContent:'center', gap:14 }}>
                {[['Easy',easy,'#a3ff70'],['Med',med,'#f5a623'],['Hard',hard,'#ff6b6b']].map(([l,v,c])=>(
                  <div key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
                    <div style={{ width:8,height:8,borderRadius:2,background:c }} />
                    <span style={{ fontSize:11,color:'#888' }}>{l} <b style={{color:'#f0f0f0'}}>{v}</b></span>
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ ...S.muted, textAlign:'center', marginTop:24 }}>No questions yet</p>}
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
        <div style={S.card}>
          <h2 style={{ ...S.h2, marginBottom:16 }}>Focus Time — This Week</h2>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={weekSessions}>
              <defs>
                <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#a3ff70" stopOpacity={.3} />
                  <stop offset="95%" stopColor="#a3ff70" stopOpacity={0}  />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'#666',fontSize:10}} />
              <YAxis hide />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="mins" name="mins" stroke="#a3ff70" fill="url(#fg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={S.card}>
          <h2 style={{ ...S.h2, marginBottom:16 }}>Top Topics</h2>
          {topTopics.length>0 ? topTopics.map(({topic,count})=>(
            <div key={topic} style={{ marginBottom:8 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                <span style={{ fontSize:12,color:'#ccc' }}>{topic}</span>
                <span style={{ fontSize:12,color:'#888' }}>{count}</span>
              </div>
              <div style={{ background:'#1e1e1e',borderRadius:3,height:4 }}>
                <div style={{ background:'#a3ff70',height:4,borderRadius:3,width:`${Math.min(100,count/(topTopics[0]?.count||1)*100)}%` }} />
              </div>
            </div>
          )) : <p style={{ ...S.muted,fontSize:12 }}>Log questions to see topics</p>}
        </div>
      </div>

      {/* Streak heatmap */}
      <div style={S.card}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h2 style={S.h2}>Activity Streak</h2>
          <div style={{ display:'flex', gap:20 }}>
            <div style={{ textAlign:'center' }}>
              <p style={{ ...S.muted,fontSize:10 }}>CURRENT</p>
              <p style={{ fontSize:20,fontWeight:800,color:'#ff6b6b',margin:0 }}>{streak.current_streak} 🔥</p>
            </div>
            <div style={{ textAlign:'center' }}>
              <p style={{ ...S.muted,fontSize:10 }}>LONGEST</p>
              <p style={{ fontSize:20,fontWeight:800,color:'#f5a623',margin:0 }}>{streak.longest_streak} ⚡</p>
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
          {getLastNDays(84).map(ds=>{
            const active  = activeDates.includes(ds)
            const isToday = ds === todayStr
            return (
              <div key={ds} title={formatDate(ds)} style={{
                width:12,height:12,borderRadius:2,
                background:isToday?'#fff':active?'#a3ff70':'#1a1a1a',
                border:isToday?'1px solid #a3ff70':'none',
              }} />
            )
          })}
        </div>
        <p style={{ ...S.muted,fontSize:11,marginTop:8 }}>Last 12 weeks of activity</p>
      </div>
    </div>
  )
}
