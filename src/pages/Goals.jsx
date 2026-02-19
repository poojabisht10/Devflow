import { useState } from 'react'
import { Plus, Edit3, Trash2, Target } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, Tag, ProgressBar, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { GOAL_CATEGORIES, GOAL_CATEGORY_COLORS } from '@/constants'
import { useTable } from '@/hooks/useTable'
import { formatDate } from '@/utils/helpers'

const EMPTY = { title:'', category:'DSA', target:'', current:'', unit:'', deadline:'', description:'' }

export default function Goals() {
  const { data:goals, loading, add, update, remove } = useTable('goals', { orderBy:'created_at' })
  const [modal, setModal] = useState(false)
  const [form,  setForm]  = useState(EMPTY)
  const [editId,setEditId]= useState(null)

  if (loading) return <LoadingPage />

  const save = async () => {
    if (!form.title||!form.target) return
    const g = { ...form, target:+form.target, current:+form.current||0 }
    if (editId) { await update(editId,g) } else { await add(g) }
    setForm(EMPTY); setEditId(null); setModal(false)
  }

  const nudge = (goal, delta) =>
    update(goal.id, { current: Math.max(0, Math.min(goal.target, (goal.current||0)+delta)) })

  const active    = goals.filter(g=>(g.current||0)<g.target)
  const completed = goals.filter(g=>(g.current||0)>=g.target)

  const GoalCard = ({ g }) => {
    const pct  = Math.min(100,Math.round(((g.current||0)/g.target)*100))
    const done = (g.current||0)>=g.target
    const c    = GOAL_CATEGORY_COLORS[g.category]||'#888'
    return (
      <div style={{ ...S.card, border:done?`1px solid ${c}44`:'1px solid #1e1e1e' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
          <div>
            <div style={{ display:'flex', gap:8, marginBottom:6 }}>
              <Tag color={c}>{g.category}</Tag>
              {done && <Tag color="#a3ff70">✓ Done</Tag>}
            </div>
            <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:'#f0f0f0' }}>{g.title}</h3>
            {g.description && <p style={{ margin:'2px 0 0', fontSize:12, color:'#666' }}>{g.description}</p>}
          </div>
          <div style={{ display:'flex', gap:6 }}>
            <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={()=>{ setForm({title:g.title,category:g.category,target:String(g.target),current:String(g.current||0),unit:g.unit||'',deadline:g.deadline||'',description:g.description||''}); setEditId(g.id); setModal(true) }}><Edit3 size={12}/></button>
            <button style={{ ...S.btnGhost, padding:'4px 8px', color:'#ff6b6b' }} onClick={()=>remove(g.id)}><Trash2 size={12}/></button>
          </div>
        </div>
        <div style={{ marginBottom:10 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
            <span style={{ fontSize:13, color:'#f0f0f0', fontWeight:600 }}>{g.current||0} / {g.target} {g.unit}</span>
            <span style={{ fontSize:13, fontWeight:800, color:done?'#a3ff70':c }}>{pct}%</span>
          </div>
          <ProgressBar value={g.current||0} max={g.target} color={done?'#a3ff70':c} />
        </div>
        {g.deadline && <p style={{ ...S.muted, fontSize:11, marginBottom:10 }}>📅 Due {formatDate(g.deadline)}</p>}
        {!done && (
          <div style={{ display:'flex', gap:8 }}>
            {[-1,1,5,10].map(d=>(
              <button key={d} style={{ ...S.btnGhost, padding:'5px 12px', fontSize:12 }} onClick={()=>nudge(g,d)}>
                {d>0?`+${d}`:d}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader title="Goals" subtitle={`${active.length} active · ${completed.length} completed`}
        action={<button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setModal(true) }}><Plus size={14}/> New Goal</button>}
      />

      {active.length===0&&completed.length===0 ? <EmptyState icon={Target} message="No goals yet. Set your first goal!" />
      : (
        <>
          {active.length>0 && (
            <><p style={{ ...S.muted, fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:12 }}>ACTIVE</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14, marginBottom:28 }}>
              {active.map(g=><GoalCard key={g.id} g={g}/>)}
            </div></>
          )}
          {completed.length>0 && (
            <><p style={{ ...S.muted, fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:12 }}>COMPLETED</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
              {completed.map(g=><GoalCard key={g.id} g={g}/>)}
            </div></>
          )}
        </>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Goal':'New Goal'}>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div><label style={S.label}>TITLE</label><input style={S.input} placeholder="Solve 200 LeetCode problems…" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} /></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div><label style={S.label}>CATEGORY</label><select style={{ ...S.select,width:'100%' }} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{GOAL_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
            <div><label style={S.label}>UNIT</label><input style={S.input} placeholder="problems, hours…" value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))} /></div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
            <div><label style={S.label}>TARGET</label><input type="number" style={S.input} placeholder="100" value={form.target} onChange={e=>setForm(f=>({...f,target:e.target.value}))} /></div>
            <div><label style={S.label}>CURRENT</label><input type="number" style={S.input} placeholder="0" value={form.current} onChange={e=>setForm(f=>({...f,current:e.target.value}))} /></div>
            <div><label style={S.label}>DEADLINE</label><input type="date" style={S.input} value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))} /></div>
          </div>
          <div><label style={S.label}>DESCRIPTION</label><input style={S.input} placeholder="Why this matters…" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>{editId?'Update':'Create Goal'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
