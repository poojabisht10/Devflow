import { useState } from 'react'
import { Plus, Search, Edit3, Trash2, ArrowUpRight, ChevronDown, Briefcase } from 'lucide-react'
import Modal from '@/components/layout/Modal'
import { EmptyState, PageHeader, LoadingPage } from '@/components/ui'
import * as S from '@/styles/tokens'
import { APP_STATUSES, APP_STATUS_COLORS } from '@/constants'
import { useTable } from '@/hooks/useTable'
import { today, formatDate } from '@/utils/helpers'

const EMPTY = { company:'', role:'', status:'Applied', date:today(), link:'', notes:'', location:'', type:'Full-time' }

export default function Applications() {
  const { data:apps, loading, add, update, remove } = useTable('job_applications', { orderBy:'created_at' })
  const [modal,        setModal]        = useState(false)
  const [form,         setForm]         = useState(EMPTY)
  const [editId,       setEditId]       = useState(null)
  const [filterStatus, setFilterStatus] = useState('All')
  const [search,       setSearch]       = useState('')
  const [expandId,     setExpandId]     = useState(null)

  if (loading) return <LoadingPage />

  const filtered = apps
    .filter(a=>filterStatus==='All'||a.status===filterStatus)
    .filter(a=>!search||a.company.toLowerCase().includes(search.toLowerCase())||a.role.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>new Date(b.date)-new Date(a.date))

  const counts = APP_STATUSES.reduce((acc,s)=>({...acc,[s]:apps.filter(x=>x.status===s).length}),{})

  const save = async () => {
    if (!form.company||!form.role) return
    if (editId) { await update(editId,form) } else { await add(form) }
    setForm(EMPTY); setEditId(null); setModal(false)
  }

  return (
    <div className="page">
      <PageHeader title="Job Applications" subtitle={`${apps.length} total`}
        action={<button style={S.btn} onClick={()=>{ setEditId(null); setForm(EMPTY); setModal(true) }}><Plus size={14}/> Add Application</button>}
      />

      {/* Pipeline */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:20 }}>
        {APP_STATUSES.map(s=>(
          <div key={s} onClick={()=>setFilterStatus(filterStatus===s?'All':s)}
            style={{ ...S.card, padding:'10px 16px', cursor:'pointer', flex:'0 0 auto', border:`1px solid ${filterStatus===s?APP_STATUS_COLORS[s]:'#1e1e1e'}`, background:filterStatus===s?APP_STATUS_COLORS[s]+'15':'#141414' }}>
            <p style={{ margin:'0 0 2px', fontSize:10, color:'#888', fontWeight:600 }}>{s.toUpperCase()}</p>
            <p style={{ margin:0, fontSize:22, fontWeight:800, color:APP_STATUS_COLORS[s] }}>{counts[s]||0}</p>
          </div>
        ))}
      </div>

      <div style={{ position:'relative', marginBottom:16, maxWidth:300 }}>
        <Search size={13} style={{ position:'absolute',left:10,top:10,color:'#666' }} />
        <input style={{ ...S.input, paddingLeft:30 }} placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {filtered.length===0 ? <EmptyState icon={Briefcase} message="No applications yet. Start tracking!" />
      : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {filtered.map(a=>(
            <div key={a.id} style={S.card}>
              <div style={{ display:'flex', alignItems:'center', gap:12, justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, flex:1, cursor:'pointer' }} onClick={()=>setExpandId(expandId===a.id?null:a.id)}>
                  <div style={{ width:36,height:36,borderRadius:8,background:'#1e1e1e',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,fontWeight:800,color:'#f0f0f0',flexShrink:0 }}>
                    {a.company[0].toUpperCase()}
                  </div>
                  <div>
                    <p style={{ margin:0,fontWeight:700,fontSize:14,color:'#f0f0f0' }}>{a.company}</p>
                    <p style={{ margin:0,fontSize:12,color:'#888' }}>{a.role}{a.location?` · ${a.location}`:''}{a.type?` · ${a.type}`:''}</p>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:11,color:'#666' }}>{formatDate(a.date)}</span>
                  <select style={{ ...S.select,fontSize:12,padding:'4px 8px',color:APP_STATUS_COLORS[a.status] }}
                    value={a.status} onChange={e=>update(a.id,{status:e.target.value})} onClick={e=>e.stopPropagation()}>
                    {APP_STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                  {a.link&&<a href={a.link} target="_blank" rel="noreferrer" style={{ color:'#a3ff70' }} onClick={e=>e.stopPropagation()}><ArrowUpRight size={13}/></a>}
                  <button style={{ ...S.btnGhost,padding:'4px 8px' }} onClick={e=>{ e.stopPropagation(); setForm({company:a.company,role:a.role,status:a.status,date:a.date,link:a.link||'',notes:a.notes||'',location:a.location||'',type:a.type||'Full-time'}); setEditId(a.id); setModal(true) }}><Edit3 size={12}/></button>
                  <button style={{ ...S.btnGhost,padding:'4px 8px',color:'#ff6b6b' }} onClick={e=>{ e.stopPropagation(); remove(a.id) }}><Trash2 size={12}/></button>
                  <ChevronDown size={14} color="#666" style={{ transform:expandId===a.id?'rotate(180deg)':'none',transition:'transform .2s' }} />
                </div>
              </div>
              {expandId===a.id&&a.notes&&(
                <div style={{ marginTop:12,padding:'10px 12px',background:'#0a0a0a',borderRadius:6 }}>
                  <p style={{ margin:0,fontSize:13,color:'#aaa',lineHeight:1.6 }}>{a.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={()=>setModal(false)} title={editId?'Edit Application':'Add Application'}>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div><label style={S.label}>COMPANY</label><input style={S.input} placeholder="Google, Amazon…" value={form.company} onChange={e=>setForm(f=>({...f,company:e.target.value}))} /></div>
            <div><label style={S.label}>ROLE</label><input style={S.input} placeholder="SDE-1, Backend…" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} /></div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
            <div><label style={S.label}>STATUS</label><select style={{ ...S.select,width:'100%' }} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{APP_STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
            <div><label style={S.label}>TYPE</label><select style={{ ...S.select,width:'100%' }} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{['Full-time','Internship','Contract','Part-time'].map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label style={S.label}>DATE</label><input type="date" style={S.input} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} /></div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div><label style={S.label}>LOCATION</label><input style={S.input} placeholder="Bangalore, Remote…" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} /></div>
            <div><label style={S.label}>JOB LINK</label><input style={S.input} placeholder="https://…" value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} /></div>
          </div>
          <div><label style={S.label}>NOTES</label><textarea style={{ ...S.textarea,minHeight:80 }} placeholder="Interview rounds, prep notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} /></div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button style={S.btnGhost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn} onClick={save}>{editId?'Update':'Add'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
