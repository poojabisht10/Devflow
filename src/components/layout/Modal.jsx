import { useEffect } from 'react'
import { X } from 'lucide-react'
import * as S from '@/styles/tokens'

export default function Modal({ open, onClose, title, children, width=520 }) {
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.75)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(2px)' }}
      onClick={onClose}
    >
      <div
        role="dialog" aria-modal="true" aria-label={title}
        style={{ background:'#141414', border:'1px solid #2a2a2a', borderRadius:12, padding:28, width, maxWidth:'95vw', maxHeight:'90vh', overflowY:'auto', animation:'fadeIn .15s ease' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h2 style={S.h2}>{title}</h2>
          <button onClick={onClose} style={{ ...S.btnGhost, padding:'4px 8px' }}><X size={14} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
