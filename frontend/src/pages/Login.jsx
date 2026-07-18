// import { useEffect, useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { Shield, AlertCircle, Eye, EyeOff, KeyRound } from 'lucide-react'

// import api from '../services/api'
// import { useAuth } from '../context/AuthContext'

// export default function Login() {
//   const navigate = useNavigate()
//   const { user, setUser } = useAuth()

//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [showPassword, setShowPassword] = useState(false)

//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')

//   useEffect(() => {
//     if (user) {
//       navigate('/', { replace: true })
//     }
//   }, [user, navigate])

//   const fillDemoCredentials = () => {
//     setEmail('analyst@sentinel.ai')
//     setPassword('password123')
//     setError('')
//   }

//   const handleLogin = async (e) => {
//     e.preventDefault()

//     setError('')

//     if (!email.trim() || !password.trim()) {
//       setError('Please fill in all security fields.')
//       return
//     }

//     setLoading(true)

//     try {
//       const formData = new FormData()

//       formData.append('username', email.trim())
//       formData.append('password', password)

//       const response = await api.post('/auth/login', formData)

//       setUser(response.data.user)

//       navigate('/', { replace: true })

//     } catch (err) {
//       setError(
//         err.response?.data?.detail ??
//         'Authentication failed. Please verify your credentials.'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background p-4">

//       <div className="w-full max-w-md">

//         <div className="text-center mb-8">

//           <div className="inline-flex p-3 bg-info/10 border border-info/20 rounded-2xl mb-4">
//             <Shield size={32} className="text-info" />
//           </div>

//           <h1 className="text-2xl font-bold text-white">
//             SentinelAI
//           </h1>

//           <p className="text-slate-400 text-sm mt-1">
//             AI-Driven Cyber Defense Copilot
//           </p>

//         </div>

//         <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">

//           <h2 className="text-lg font-semibold text-white mb-1">
//             Sign in to SOC Dashboard
//           </h2>

//           <p className="text-slate-500 text-sm mb-6">
//             Critical National Infrastructure Protection
//           </p>

//           {error && (
//             <div className="flex items-start gap-2 bg-critical/10 border border-critical/20 rounded-xl p-3 mb-4">
//               <AlertCircle
//                 size={14}
//                 className="text-critical mt-0.5 shrink-0"
//               />

//               <p className="text-critical text-xs font-medium">
//                 {error}
//               </p>
//             </div>
//           )}

//           <form onSubmit={handleLogin}>

//             <div className="space-y-3">

//               <input
//                 type="email"
//                 placeholder="Email address"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
//               />

//               <div className="relative">

//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   placeholder="Password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-10 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
//                 >
//                   {showPassword ? (
//                     <EyeOff size={16} />
//                   ) : (
//                     <Eye size={16} />
//                   )}
//                 </button>

//               </div>

//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full mt-5 bg-info hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-info/20"
//             >
//               {loading ? 'Validating Session...' : 'Sign In'}
//             </button>

//           </form>

//           <div className="mt-6 pt-4 border-t border-border/50 text-center">

//             <button
//               type="button"
//               onClick={fillDemoCredentials}
//               className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-info transition bg-slate-800/40 hover:bg-slate-800 border border-border/40 px-3 py-1.5 rounded-lg"
//             >
//               <KeyRound size={12} />
//               Use Demo Analyst Credentials
//             </button>

//           </div>

//         </div>

//       </div>

//     </div>
//   )
// }



import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { Shield, AlertCircle, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const [email, setEmail]       = useState('analyst@sentinel.ai')
  const [password, setPassword] = useState('password123')
  const [show, setShow]         = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    setLoading(true); setError('')
    try {
      const fd = new FormData()
      fd.append('username', email)
      fd.append('password', password)
      const res = await api.post('/auth/login', fd)
      localStorage.setItem('token', res.data.access_token)
      navigate('/')
    } catch {
      setError('Invalid credentials. Try analyst@sentinel.ai / password123')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-background">

      {/* Left panel — dark */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 p-12" style={{ background: '#1f1f1f' }}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl">
            <Shield size={22} className="text-white" />
          </div>
          <span className="text-white font-semibold text-lg">SentinelAI</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            AI-Driven<br />Cyber Defense<br />Copilot
          </h1>
          <p className="text-white/50 text-sm leading-relaxed">
            Detect behavioral anomalies, map MITRE ATT&CK techniques,
            and respond to threats before they escalate.
          </p>
          <div className="grid grid-cols-2 gap-3 mt-8">
            {[
              { label: 'Detection Time', value: '4.2 min' },
              { label: 'Response Time',  value: '12 sec'  },
              { label: 'Accuracy',       value: '92%'     },
              { label: 'Assets Monitored', value: '6'     },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="text-white text-xl font-bold">{value}</div>
                <div className="text-white/40 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/20 text-xs">Critical National Infrastructure Protection Platform</p>
      </div>

      {/* Right panel — light */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Shield size={22} className="text-primary" />
            <span className="font-semibold text-lg text-primary">SentinelAI</span>
          </div>

          <h2 className="text-2xl font-bold text-primary mb-1">Sign in</h2>
          <p className="text-secondary text-sm mb-8">SOC Dashboard · Critical Infrastructure</p>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-5">
              <AlertCircle size={14} className="text-critical mt-0.5 shrink-0" />
              <p className="text-critical text-xs">{error}</p>
            </div>
          )}

          <div className="space-y-3 mb-6">
            <div>
              <label className="text-xs font-medium text-secondary block mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="analyst@sentinel.ai"
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-primary text-sm focus:outline-none focus:border-info focus:ring-2 focus:ring-info/10 transition placeholder-muted"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-secondary block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  placeholder="••••••••"
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 pr-10 text-primary text-sm focus:outline-none focus:border-info focus:ring-2 focus:ring-info/10 transition placeholder-muted"
                />
                <button
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-3.5 text-muted hover:text-secondary"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white transition disabled:opacity-50"
            style={{ background: '#1f1f1f' }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-muted mt-4">
            Demo: analyst@sentinel.ai / password123
          </p>
        </div>
      </div>
    </div>
  )
}