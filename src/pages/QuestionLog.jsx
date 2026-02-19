import { useState } from 'react'
import { Plus, Search, Edit3, Trash2, ArrowUpRight, Code2 } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, Tag, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { DIFFICULTY_COLORS } from '@/constants'
import { useTable } from '@/hooks/useTable'
import { useStreak } from '@/hooks/useStreak'
import { today, formatDate } from '@/utils/helpers'

const EMPTY = { title:'', platform:'LeetCode', difficulty:'Medium', topic:'', link:'', status:'Solved', notes:'' }
const PLATS  = ['LeetCode','Codeforces','CodeChef','HackerRank','GeeksForGeeks','AtCoder','Other']

export default function QuestionLog() {
  const { data:questions, loading, add, update, remove } = useTable('questions', { orderBy:'created_at' })
  const { updateStreak } = useStreak()
  const [modal,       setModal]       = useState(false)
  const [form,        setForm]        = useState(EMPTY)
  const [editId,      setEditId]      = useState(null)
  const [search,      setSearch]      = useState('')
  const [filterDiff,  setFilterDiff]  = useState('All')
  const [filterTopic, setFilterTopic] = useState('All')
  const [filterPlat,  setFilterPlat]  = useState('All')
  const [sort,        setSort]        = useState('newest')

  if (loading) return <LoadingPage />

  const topics = [...new Set(questions.map(q=>q.topic).filter(Boolean))]
  const plats  = [...new Set(questions.map(q=>q.platform).filter(Boolean))]

  let filtered = questions
    .filter(q=>!search||q.title.toLowerCase().includes(search.toLowerCase())||(q.topic||'').toLowerCase().includes(search.toLowerCase()))
    .filter(q=>filterDiff==='All'||q.difficulty===filterDiff)
    .filter(q=>filterTopic==='All'||q.topic===filterTopic)
    .filter(q=>filterPlat==='All'||q.platform===filterPlat)

  if (sort==='newest') filtered=[...filtered].sort((a,b)=>new Date(b.date)-new Date(a.date))
  if (sort==='oldest') filtered=[...filtered].sort((a,b)=>new Date(a.date)-new Date(b.date))
  if (sort==='diff')   filtered=[...filtered].sort((a,b)=>['Easy','Medium','Hard'].indexOf(a.difficulty)-['Easy','Medium','Hard'].indexOf(b.difficulty))

  const save = async () => {
    if (!form.title.trim()) return
    if (editId) { await update(editId, form) }
    else        { await add({ ...form, date:today() }); updateStreak(today()) }
    setForm(EMPTY); setEditId(null); setModal(false)
  }

  return (
    <div className="page">
      <PageHeader title="Question Log" subtitle={`${questions.length} questions logged`}
        action={<button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setModal(true) }}><Plus size={14}/> Log Question</button>}
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        {[['Easy','#a3ff70'],['Medium','#f5a623'],['Hard','#ff6b6b']].map(([d,c])=>(
          <div key={d} style={S.card}>
            <p style={{ ...S.muted, fontSize:11, margin:'0 0 4px' }}>{d.toUpperCase()}</p>
            <p style={{ margin:0, fontSize:28, fontWeight:800, color:c }}>{questions.filter(q=>q.difficulty===d).length}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:'0 0 220px' }}>
          <Search size={12} style={{ position:'absolute',left:10,top:10,color:'#666' }} />
          <input style={{ ...S.input, paddingLeft:30 }} placeholder="Search questions…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select style={S.select} value={filterDiff} onChange={e=>setFilterDiff(e.target.value)}>
          <option>All</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
        <select style={S.select} value={filterTopic} onChange={e=>setFilterTopic(e.target.value)}>
          <option value="All">All Topics</option>
          {topics.map(t=><option key={t}>{t}</option>)}
        </select>
        <select style={S.select} value={filterPlat} onChange={e=>setFilterPlat(e.target.value)}>
          <option value="All">All Platforms</option>
          {plats.map(p=><option key={p}>{p}</option>)}
        </select>
        <select style={S.select} value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="diff">By Difficulty</option>
        </select>
      </div>

      {filtered.length===0 ? <EmptyState icon={Code2} message="No questions yet. Start logging!" />
      : (
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {filtered.map(q=>(
            <div key={q.id} style={{ ...S.card, padding:'12px 18px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12, justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, flex:1, minWidth:0 }}>
                  <Tag color={DIFFICULTY_COLORS[q.difficulty]}>{q.difficulty}</Tag>
                  <p style={{ margin:0, fontSize:14, color:'#f0f0f0', fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{q.title}</p>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center', flexShrink:0 }}>
                  {q.topic && <Tag color="#8b5cf6">{q.topic}</Tag>}
                  <span style={{ ...S.muted, fontSize:11 }}>{q.platform}</span>
                  <span style={{ ...S.muted, fontSize:11 }}>{formatDate(q.date)}</span>
                  {q.link && <a href={q.link} target="_blank" rel="noreferrer" style={{ color:'#a3ff70' }}><ArrowUpRight size={13}/></a>}
                  <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={()=>{ setForm({title:q.title,platform:q.platform,difficulty:q.difficulty,topic:q.topic||'',link:q.link||'',status:q.status||'Solved',notes:q.notes||''}); setEditId(q.id); setModal(true) }}><Edit3 size={12}/></button>
                  <button style={{ ...S.btnGhost, padding:'4px 8px', color:'#ff6b6b' }} onClick={()=>remove(q.id)}><Trash2 size={12}/></button>
                </div>
              </div>
              {q.notes && <p style={{ margin:'6px 0 0', fontSize:12, color:'#666' }}>{q.notes}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Question':'Log Question'}>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div>
            <label style={S.label}>TITLE</label>
            <input style={S.input} placeholder="Two Sum, Merge K Sorted Lists…" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
            <div><label style={S.label}>PLATFORM</label><select style={{ ...S.select,width:'100%' }} value={form.platform} onChange={e=>setForm(f=>({...f,platform:e.target.value}))}>{PLATS.map(p=><option key={p}>{p}</option>)}</select></div>
            <div><label style={S.label}>DIFFICULTY</label><select style={{ ...S.select,width:'100%' }} value={form.difficulty} onChange={e=>setForm(f=>({...f,difficulty:e.target.value}))}><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
            <div><label style={S.label}>STATUS</label><select style={{ ...S.select,width:'100%' }} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}><option>Solved</option><option>Attempted</option><option>To Review</option></select></div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div><label style={S.label}>TOPIC</label><input style={S.input} placeholder="Arrays, DP, Graphs…" value={form.topic} onChange={e=>setForm(f=>({...f,topic:e.target.value}))} /></div>
            <div><label style={S.label}>LINK</label><input style={S.input} placeholder="https://leetcode.com/…" value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} /></div>
          </div>
          <div><label style={S.label}>NOTES</label><textarea style={{ ...S.textarea,minHeight:60 }} placeholder="Approach, complexity…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} /></div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>{editId?'Update':'Log'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
