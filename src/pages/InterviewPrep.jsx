import { useState } from 'react'
import { Plus, Search, Edit3, Trash2, Star, ChevronDown, BookOpen } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, Tag, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { DIFFICULTY_COLORS, PREP_TOPICS } from '@/constants'
import { useTable } from '@/hooks/useTable'

const EMPTY = { topic:'', question:'', answer:'', difficulty:'Medium', tags:[], starred:false }

export default function InterviewPrep() {
  const { data:prep, loading, add, update, remove } = useTable('prep_questions', { orderBy:'created_at' })
  const [modal,       setModal]       = useState(false)
  const [form,        setForm]        = useState(EMPTY)
  const [tagsInput,   setTagsInput]   = useState('')
  const [editId,      setEditId]      = useState(null)
  const [search,      setSearch]      = useState('')
  const [filterTopic, setFilterTopic] = useState('All')
  const [expandId,    setExpandId]    = useState(null)

  if (loading) return <LoadingPage />

  const allTopics = [...new Set([...prep.map(p=>p.topic).filter(Boolean), ...PREP_TOPICS])]
  const filtered  = prep
    .filter(p=>!search||p.question.toLowerCase().includes(search.toLowerCase())||(p.topic||'').toLowerCase().includes(search.toLowerCase()))
    .filter(p=>filterTopic==='All'||p.topic===filterTopic)

  const openEdit = (p,e) => {
    e.stopPropagation()
    setForm({ topic:p.topic||'', question:p.question, answer:p.answer||'', difficulty:p.difficulty, tags:p.tags||[], starred:p.starred||false })
    setTagsInput((p.tags||[]).join(', '))
    setEditId(p.id); setModal(true)
  }

  const save = async () => {
    if (!form.question.trim()) return
    const tags = tagsInput.split(',').map(t=>t.trim()).filter(Boolean)
    if (editId) { await update(editId,{...form,tags}) }
    else        { await add({...form,tags}) }
    setForm(EMPTY); setTagsInput(''); setEditId(null); setModal(false)
  }

  return (
    <div className="page">
      <PageHeader title="Interview Prep" subtitle={`${prep.length} questions banked`}
        action={<button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setTagsInput(''); setModal(true) }}><Plus size={14}/> Add Question</button>}
      />

      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:14 }}>
        {['All',...allTopics].map(t=>(
          <button key={t} onClick={()=>setFilterTopic(t)}
            style={{ ...S.btnGhost, padding:'5px 12px', fontSize:12, background:filterTopic===t?'#a3ff7022':'transparent', color:filterTopic===t?'#a3ff70':'#888', border:`1px solid ${filterTopic===t?'#a3ff70':'#2a2a2a'}` }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ position:'relative', marginBottom:16, maxWidth:300 }}>
        <Search size={13} style={{ position:'absolute',left:10,top:10,color:'#666' }} />
        <input style={{ ...S.input, paddingLeft:30 }} placeholder="Search questions…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {filtered.length===0 ? <EmptyState icon={BookOpen} message="No questions yet. Build your prep bank!" />
      : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {filtered.map(p=>(
            <div key={p.id} style={S.card}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:10, cursor:'pointer' }} onClick={()=>setExpandId(expandId===p.id?null:p.id)}>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', gap:8, marginBottom:6, flexWrap:'wrap', alignItems:'center' }}>
                    {p.topic && <Tag color="#4a9eff">{p.topic}</Tag>}
                    <Tag color={DIFFICULTY_COLORS[p.difficulty]}>{p.difficulty}</Tag>
                    {(p.tags||[]).map(t=><Tag key={t} color="#8b5cf6">{t}</Tag>)}
                    {p.starred && <span style={{ fontSize:12 }}>⭐</span>}
                  </div>
                  <p style={{ margin:0, fontSize:14, color:'#f0f0f0', fontWeight:500, lineHeight:1.5 }}>{p.question}</p>
                </div>
                <div style={{ display:'flex', gap:6, flexShrink:0, alignItems:'center' }}>
                  <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={e=>openEdit(p,e)}><Edit3 size={12}/></button>
                  <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={e=>{ e.stopPropagation(); update(p.id,{starred:!p.starred}) }}>
                    <Star size={12} color={p.starred?'#f5a623':'#888'} fill={p.starred?'#f5a623':'none'} />
                  </button>
                  <button style={{ ...S.btnGhost, padding:'4px 8px', color:'#ff6b6b' }} onClick={e=>{ e.stopPropagation(); remove(p.id) }}><Trash2 size={12}/></button>
                  <ChevronDown size={14} color="#666" style={{ transform:expandId===p.id?'rotate(180deg)':'none',transition:'transform .2s' }} />
                </div>
              </div>
              {expandId===p.id && (
                <div style={{ marginTop:12 }}>
                  {p.answer ? (
                    <div style={{ padding:'14px 16px', background:'#0a0a0a', borderRadius:8, borderLeft:'3px solid #a3ff70' }}>
                      <p style={{ margin:'0 0 6px', fontSize:11, color:'#a3ff70', fontWeight:700 }}>ANSWER</p>
                      <p style={{ margin:0, fontSize:13, color:'#ccc', lineHeight:1.7, whiteSpace:'pre-wrap' }}>{p.answer}</p>
                    </div>
                  ) : <p style={{ ...S.muted, fontSize:12, marginTop:4 }}>No answer recorded.</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Question':'Add Question'} width={560}>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
            <div>
              <label style={S.label}>TOPIC</label>
              <input style={S.input} placeholder="HR, System Design…" list="prep-topics" value={form.topic} onChange={e=>setForm(f=>({...f,topic:e.target.value}))} />
              <datalist id="prep-topics">{PREP_TOPICS.map(t=><option key={t} value={t}/>)}</datalist>
            </div>
            <div><label style={S.label}>DIFFICULTY</label><select style={{ ...S.select,width:'100%' }} value={form.difficulty} onChange={e=>setForm(f=>({...f,difficulty:e.target.value}))}><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
            <div><label style={S.label}>TAGS (comma sep.)</label><input style={S.input} placeholder="behavioral, STAR…" value={tagsInput} onChange={e=>setTagsInput(e.target.value)} /></div>
          </div>
          <div><label style={S.label}>QUESTION</label><textarea style={{ ...S.textarea,minHeight:80 }} placeholder="Tell me about yourself…" value={form.question} onChange={e=>setForm(f=>({...f,question:e.target.value}))} /></div>
          <div><label style={S.label}>ANSWER (optional)</label><textarea style={{ ...S.textarea,minHeight:120 }} placeholder="Key points to cover…" value={form.answer} onChange={e=>setForm(f=>({...f,answer:e.target.value}))} /></div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>{editId?'Update':'Add'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
