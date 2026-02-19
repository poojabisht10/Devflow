import { useState } from 'react'
import { Plus, Edit3, Trash2, ArrowUpRight, Link2 } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { PLATFORMS } from '@/constants'
import { useTable } from '@/hooks/useTable'

const EMPTY = { platform:'LeetCode', url:'', handle:'' }

export default function Profiles() {
  const { data:profiles, loading, add, update, remove } = useTable('coding_profiles', { orderBy:'created_at', ascending:true })
  const [modal,  setModal]  = useState(false)
  const [form,   setForm]   = useState(EMPTY)
  const [editId, setEditId] = useState(null)

  if (loading) return <LoadingPage />

  const save = async () => {
    if (!form.url.trim()) return
    if (editId) { await update(editId, { platform:form.platform, url:form.url, handle:form.handle }) }
    else        { await add(form) }
    setModal(false); setEditId(null); setForm(EMPTY)
  }

  return (
    <div className="page">
      <PageHeader
        title="Coding Profiles" subtitle="All your platform links in one place"
        action={<button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setModal(true) }}><Plus size={14}/> Add Profile</button>}
      />

      {profiles.length===0 ? (
        <EmptyState icon={Link2} message="No profiles yet. Add your first coding profile!" />
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
          {profiles.map(p => {
            const plat = PLATFORMS.find(x=>x.name===p.platform)||PLATFORMS[PLATFORMS.length-1]
            return (
              <div key={p.id} style={S.card}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:22 }}>{plat.icon}</span>
                    <div>
                      <p style={{ margin:0, fontWeight:700, color:plat.color, fontSize:14 }}>{p.platform}</p>
                      {p.handle && <p style={{ margin:0, color:'#888', fontSize:12 }}>@{p.handle}</p>}
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:6 }}>
                    <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={()=>{ setForm({platform:p.platform,url:p.url,handle:p.handle||''}); setEditId(p.id); setModal(true) }}><Edit3 size={12}/></button>
                    <button style={{ ...S.btnGhost, padding:'4px 8px' }} onClick={()=>p.url&&window.open(p.url,'_blank')}><ArrowUpRight size={12}/></button>
                    <button style={{ ...S.btnGhost, padding:'4px 8px', color:'#ff6b6b' }} onClick={()=>remove(p.id)}><Trash2 size={12}/></button>
                  </div>
                </div>
                <div style={{ marginTop:12, background:'#0a0a0a', borderRadius:6, padding:'6px 10px' }}>
                  <p style={{ margin:0, fontSize:11, color:'#555', wordBreak:'break-all' }}>{p.url||'No URL set'}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Profile':'Add Profile'}>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={S.label}>PLATFORM</label>
            <select style={{ ...S.select, width:'100%' }} value={form.platform} onChange={e=>setForm(f=>({...f,platform:e.target.value}))}>
              {PLATFORMS.map(p=><option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>PROFILE URL</label>
            <input style={S.input} placeholder="https://leetcode.com/yourusername" value={form.url} onChange={e=>setForm(f=>({...f,url:e.target.value}))} />
          </div>
          <div>
            <label style={S.label}>HANDLE (optional)</label>
            <input style={S.input} placeholder="yourusername" value={form.handle} onChange={e=>setForm(f=>({...f,handle:e.target.value}))} />
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
