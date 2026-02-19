import { useState } from 'react'
import { Plus, Search, Edit3, Trash2, Save, StickyNote } from 'lucide-react'
import * as S from '@/styles/tokens'
import { useTable } from '@/hooks/useTable'
import { LoadingPage } from '@/components/ui'
import { formatDate } from '@/utils/helpers'

export default function Notes() {
  const { data:notes, loading, add, update, remove } = useTable('notes', { orderBy:'updated_at' })
  const [active,   setActive]   = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [search,   setSearch]   = useState('')
  const [tagFilter,setTagFilter]= useState('')

  if (loading) return <LoadingPage />

  const allTags  = [...new Set(notes.flatMap(n=>n.tags||[]))]
  const filtered = notes
    .filter(n=>!search||n.title.toLowerCase().includes(search.toLowerCase())||n.content.toLowerCase().includes(search.toLowerCase()))
    .filter(n=>!tagFilter||(n.tags||[]).includes(tagFilter))

  const createNote = async () => {
    const n = await add({ title:'Untitled Note', content:'', tags:[] })
    if (n) { setActive(n.id); setEditForm({ ...n }) }
  }

  const saveNote = async () => {
    if (!editForm) return
    await update(editForm.id, { title:editForm.title, content:editForm.content, tags:editForm.tags })
    setEditForm(null)
  }

  const activeNote = notes.find(n=>n.id===active)
  const isEditing  = editForm && editForm.id===active

  return (
    <div className="page">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <h1 style={S.h1}>Notes</h1>
        <button style={S.btn} onClick={createNote}><Plus size={14}/> New Note</button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:16, minHeight:500 }}>
        {/* List */}
        <div>
          <div style={{ position:'relative', marginBottom:10 }}>
            <Search size={13} style={{ position:'absolute',left:10,top:10,color:'#666' }} />
            <input style={{ ...S.input, paddingLeft:30 }} placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
          {allTags.length>0 && (
            <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:10 }}>
              {['', ...allTags].map(t=>(
                <button key={t||'all'} onClick={()=>setTagFilter(t)} style={{ ...S.tag('#888'), cursor:'pointer', padding:'4px 10px', background:tagFilter===t?'#a3ff7022':'#1a1a1a', color:tagFilter===t?'#a3ff70':'#888', border:`1px solid ${tagFilter===t?'#a3ff70':'#2a2a2a'}` }}>
                  {t||'All'}
                </button>
              ))}
            </div>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:6, maxHeight:'62vh', overflowY:'auto' }}>
            {filtered.length===0 ? <p style={{ ...S.muted,textAlign:'center',padding:20 }}>No notes found</p>
            : filtered.map(n=>(
              <div key={n.id} onClick={()=>{ setActive(n.id); setEditForm(null) }}
                style={{ ...S.card, padding:'12px 14px', cursor:'pointer', border:`1px solid ${active===n.id?'#a3ff70':'#1e1e1e'}`, background:active===n.id?'#1a2a1a':'#141414' }}>
                <p style={{ margin:'0 0 4px',fontSize:13,fontWeight:600,color:'#f0f0f0',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{n.title}</p>
                <p style={{ margin:0,fontSize:11,color:'#666',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{n.content.slice(0,60)||'Empty note'}</p>
                <p style={{ margin:'4px 0 0',fontSize:10,color:'#555' }}>{formatDate(n.updated_at)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div style={S.card}>
          {!active ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:400 }}>
              <StickyNote size={40} color="#2a2a2a" style={{ marginBottom:12 }} />
              <p style={S.muted}>Select a note or create a new one</p>
            </div>
          ) : isEditing ? (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <input style={{ ...S.input, fontSize:18, fontWeight:700, background:'transparent', border:'none', borderBottom:'1px solid #2a2a2a', borderRadius:0, padding:'0 0 10px' }}
                value={editForm.title} onChange={e=>setEditForm(f=>({...f,title:e.target.value}))} placeholder="Title…" />
              <input style={S.input} placeholder="Tags (comma separated)" value={(editForm.tags||[]).join(', ')}
                onChange={e=>setEditForm(f=>({...f,tags:e.target.value.split(',').map(t=>t.trim()).filter(Boolean)}))} />
              <textarea style={{ ...S.textarea, flex:1, minHeight:340, lineHeight:1.7 }} placeholder="Write your note…"
                value={editForm.content} onChange={e=>setEditForm(f=>({...f,content:e.target.value}))} />
              <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
                <button style={S.btnGhost} onClick={()=>setEditForm(null)}>Cancel</button>
                <button style={S.btn} onClick={saveNote}><Save size={13}/> Save</button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
                <div>
                  <h2 style={{ ...S.h2, fontSize:20 }}>{activeNote?.title}</h2>
                  <p style={{ ...S.muted, fontSize:11, marginTop:4 }}>Updated {formatDate(activeNote?.updated_at)}</p>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <button style={S.btnGhost} onClick={()=>setEditForm({...activeNote})}><Edit3 size={12}/> Edit</button>
                  <button style={{ ...S.btnGhost, color:'#ff6b6b' }} onClick={()=>{ remove(active); setActive(null) }}><Trash2 size={12}/></button>
                </div>
              </div>
              {(activeNote?.tags||[]).length>0 && (
                <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap' }}>
                  {activeNote.tags.map(t=><span key={t} style={S.tag('#8b5cf6')}>{t}</span>)}
                </div>
              )}
              <div style={{ color:'#ccc', fontSize:14, lineHeight:1.8, whiteSpace:'pre-wrap', minHeight:300 }}>
                {activeNote?.content || <span style={{ color:'#555' }}>Empty note</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
