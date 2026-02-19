import { useState } from 'react'
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export default function Auth() {
  const { signIn, signUp } = useAuth()
  const [mode,     setMode]     = useState('login') // 'login' | 'signup'
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setSuccess(''); setLoading(true)

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.'); setLoading(false); return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.'); setLoading(false); return
    }

    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email, password)
        if (err) throw err
      } else {
        const { error: err } = await signUp(email, password)
        if (err) throw err
        setSuccess('Account created! Check your email to confirm, then sign in.')
        setMode('login'); setPassword('')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'DM Sans', sans-serif",
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Background grid decoration */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(163,255,112,.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(163,255,112,.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
      }} />

      {/* Glow blobs */}
      <div style={{ position:'absolute', top:'-10%', left:'50%', transform:'translateX(-50%)', width:600, height:300, background:'radial-gradient(ellipse, rgba(163,255,112,.06) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div style={{
        width: '100%', maxWidth: 420,
        background: '#111',
        border: '1px solid #1e1e1e',
        borderRadius: 16,
        padding: '36px 40px',
        position: 'relative',
        animation: 'fadeIn .25s ease',
      }}>

        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
          <div style={{ width:36, height:36, background:'#a3ff70', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Zap size={18} color="#0a0a0a" />
          </div>
          <div>
            <p style={{ margin:0, fontSize:18, fontWeight:800, color:'#f0f0f0', letterSpacing:-.5 }}>DevFlow</p>
            <p style={{ margin:0, fontSize:10, color:'#555', fontWeight:600, letterSpacing:1 }}>PERSONAL PLANNER</p>
          </div>
        </div>

        {/* Heading */}
        <div style={{ marginBottom:28 }}>
          <h1 style={{ margin:'0 0 6px', fontSize:22, fontWeight:800, color:'#f0f0f0', letterSpacing:-.5 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ margin:0, fontSize:13, color:'#666' }}>
            {mode === 'login'
              ? 'Sign in to access your productivity dashboard'
              : 'Start tracking your dev journey today'}
          </p>
        </div>

        {/* Error / success banners */}
        {error && (
          <div style={{ display:'flex', gap:8, alignItems:'flex-start', background:'#3a1a1a', border:'1px solid #ff6b6b44', borderRadius:8, padding:'10px 14px', marginBottom:18 }}>
            <AlertCircle size={14} color="#ff6b6b" style={{ marginTop:1, flexShrink:0 }} />
            <p style={{ margin:0, fontSize:13, color:'#ff6b6b', lineHeight:1.4 }}>{error}</p>
          </div>
        )}
        {success && (
          <div style={{ background:'#1a2e1a', border:'1px solid #a3ff7044', borderRadius:8, padding:'10px 14px', marginBottom:18 }}>
            <p style={{ margin:0, fontSize:13, color:'#a3ff70', lineHeight:1.4 }}>✓ {success}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Email */}
          <div>
            <label style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, display:'block', letterSpacing:.5 }}>EMAIL</label>
            <div style={{ position:'relative' }}>
              <Mail size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#555' }} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                autoComplete="email"
                required
                style={{
                  background:'#0a0a0a', border:'1px solid #2a2a2a', borderRadius:8,
                  padding:'10px 12px 10px 36px', color:'#f0f0f0', fontSize:14,
                  width:'100%', boxSizing:'border-box', fontFamily:'inherit', outline:'none',
                  transition:'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor='#3a3a3a'}
                onBlur={e  => e.target.style.borderColor='#2a2a2a'}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, display:'block', letterSpacing:.5 }}>PASSWORD</label>
            <div style={{ position:'relative' }}>
              <Lock size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#555' }} />
              <input
                type={showPwd ? 'text' : 'password'}
                placeholder={mode === 'signup' ? 'Min 6 characters' : '••••••••'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError('') }}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                style={{
                  background:'#0a0a0a', border:'1px solid #2a2a2a', borderRadius:8,
                  padding:'10px 40px 10px 36px', color:'#f0f0f0', fontSize:14,
                  width:'100%', boxSizing:'border-box', fontFamily:'inherit', outline:'none',
                  transition:'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor='#3a3a3a'}
                onBlur={e  => e.target.style.borderColor='#2a2a2a'}
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#555', padding:0, display:'flex' }}
              >
                {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#6a9e45' : '#a3ff70',
              color: '#0a0a0a', border: 'none', borderRadius: 8,
              padding: '12px 20px', fontSize: 14, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 8, fontFamily: 'inherit', marginTop: 4,
              transition: 'background .2s',
            }}
          >
            {loading
              ? <><div className="spinner" style={{ width:16, height:16, borderTopColor:'#0a0a0a', borderColor:'#0a0a0a55' }} /> {mode === 'login' ? 'Signing in…' : 'Creating…'}</>
              : <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={15} /></>
            }
          </button>
        </form>

        {/* Toggle mode */}
        <div style={{ marginTop:24, textAlign:'center' }}>
          <p style={{ fontSize:13, color:'#666' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setSuccess('') }}
              style={{ background:'none', border:'none', color:'#a3ff70', fontWeight:700, cursor:'pointer', fontSize:13, fontFamily:'inherit', padding:0 }}
            >
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </div>

        {/* Bottom note */}
        <div style={{ marginTop:24, padding:'14px 16px', background:'#0a0a0a', borderRadius:8, border:'1px solid #1a1a1a' }}>
          <p style={{ margin:0, fontSize:11, color:'#555', lineHeight:1.6, textAlign:'center' }}>
            🔒 Your data is secured with Supabase and Row Level Security.<br/>
            Only you can access your account data.
          </p>
        </div>
      </div>
    </div>
  )
}
