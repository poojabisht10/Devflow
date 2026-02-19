import { useState } from 'react'
import { Plus, Edit3, Trash2, CheckCircle2, Circle, CheckSquare } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, Tag, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { useTable } from '@/hooks/useTable'
import { useStreak } from '@/hooks/useStreak'
import { today } from '@/utils/helpers'

const EMPTY = { text:'', priority:'Medium', tag:'', note:'' }
const PRIO_COLORS = { High:'#ff6b6b', Medium:'#f5a623', Low:'#a3ff70' }

export default function TodayPlan() {
  const { data:todos, loading, add, update, remove } = useTable('todos', { orderBy:'created_at' })
  const { updateStreak } = useStreak()
  const todayStr = today()
  const [modal,    setModal]    = useState(false)
  const [form,     setForm]     = useState(EMPTY)
  const [editId,   setEditId]   = useState(null)
  const [filter,   setFilter]   = useState('All')
  const [viewDate, setViewDate] = useState(todayStr)

  if (loading) return <LoadingPage />

  const dayTodos = todos.filter(t => t.date === viewDate)
  const filtered = filter==='All'?dayTodos:filter==='Done'?dayTodos.filter(t=>t.done):dayTodos.filter(t=>!t.done)
  const done = dayTodos.filter(t=>t.done).length
  const pct  = dayTodos.length ? Math.round(done/dayTodos.length*100) : 0

  const save = async () => {
    if (!form.text.trim()) return
    if (editId) { await update(editId, form) }
    else        { await add({ ...form, date:viewDate, done:false }); updateStreak(viewDate) }
    setForm(EMPTY); setEditId(null); setModal(false)
  }

  const toggle = (t) => update(t.id, { done:!t.done })

  return (
    <div className="page">
      <PageHeader
        title="Today's Plan" subtitle="Plan your day, crush your goals"
        action={
          <div style={{ display:'flex', gap:10 }}>
            <input type="date" style={{ ...S.input, width:'auto' }} value={viewDate} onChange={e=>setViewDate(e.target.value)} />
            <button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setModal(true) }}><Plus size={14}/> Add Task</button>
          </div>
        }
      />

      {dayTodos.length>0 && (
        <div style={{ ...S.card, marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
            <span style={{ fontSize:13,fontWeight:600,color:'#ccc' }}>{done}/{dayTodos.length} tasks completed</span>
            <span style={{ fontSize:14,fontWeight:800,color:pct===100?'#a3ff70':'#f0f0f0' }}>{pct}%</span>
          </div>
          <div style={{ background:'#1e1e1e',borderRadius:6,height:8 }}>
            <div style={{ background:pct===100?'#a3ff70':'linear-gradient(90deg,#a3ff70,#f5a623)',height:8,borderRadius:6,width:`${pct}%`,transition:'width .3s' }} />
          </div>
          {pct===100&&<p style={{ margin:'8px 0 0',color:'#a3ff70',fontSize:12,fontWeight:600 }}>🎉 All tasks done!</p>}
        </div>
      )}

      <div style={{ display:'flex', gap:8, marginBottom:16 }}>
        {['All','Pending','Done'].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{ ...S.btnGhost, background:filter===f?'#a3ff7022':'transparent', color:filter===f?'#a3ff70':'#888', border:`1px solid ${filter===f?'#a3ff70':'#2a2a2a'}` }}>{f}</button>
        ))}
      </div>

      {filtered.length===0 ? (
        <EmptyState icon={CheckSquare} message={`No tasks yet for ${viewDate===todayStr?'today':viewDate}!`} />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {filtered.map(t=>(
            <div key={t.id} style={{ ...S.card, padding:'14px 18px', opacity:t.done?.7:1 }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
                <button style={{ background:'none',border:'none',cursor:'pointer',padding:0,marginTop:1 }} onClick={()=>toggle(t)}>
                  {t.done ? <CheckCircle2 size={18} color="#a3ff70"/> : <Circle size={18} color="#444"/>}
                </button>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                    <p style={{ margin:0,fontSize:14,color:t.done?'#666':'#f0f0f0',textDecoration:t.done?'line-through':'none',fontWeight:500 }}>{t.text}</p>
                    <Tag color={PRIO_COLORS[t.priority]}>{t.priority}</Tag>
                    {t.tag && <Tag color="#8b5cf6">{t.tag}</Tag>}
                  </div>
                  {t.note && <p style={{ margin:'4px 0 0',fontSize:12,color:'#666' }}>{t.note}</p>}
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={()=>{ setForm({text:t.text,priority:t.priority,tag:t.tag||'',note:t.note||''}); setEditId(t.id); setModal(true) }}><Edit3 size={12}/></button>
                  <button style={{ ...S.btnGhost, padding:'4px 8px', color:'#ff6b6b' }} onClick={()=>remove(t.id)}><Trash2 size={12}/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Task':'Add Task'}>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={S.label}>TASK</label>
            <textarea style={{ ...S.textarea, minHeight:60 }} placeholder="What needs to be done?" value={form.text} onChange={e=>setForm(f=>({...f,text:e.target.value}))} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={S.label}>PRIORITY</label>
              <select style={{ ...S.select, width:'100%' }} value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div>
              <label style={S.label}>TAG</label>
              <input style={S.input} placeholder="DSA, System Design…" value={form.tag} onChange={e=>setForm(f=>({...f,tag:e.target.value}))} />
            </div>
          </div>
          <div>
            <label style={S.label}>NOTE (optional)</label>
            <input style={S.input} placeholder="Extra details…" value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))} />
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>{editId?'Update':'Add Task'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
