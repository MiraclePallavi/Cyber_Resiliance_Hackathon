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
    setLoading(true)
    setError('')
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
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-info/10 border border-info/20 rounded-2xl mb-4">
            <Shield size={32} className="text-info" />
          </div>
          <h1 className="text-2xl font-bold text-white">SentinelAI</h1>
          <p className="text-slate-400 text-sm mt-1">AI-Driven Cyber Defense Copilot</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-8">
          <h2 className="text-lg font-semibold text-white mb-1">Sign in to SOC Dashboard</h2>
          <p className="text-slate-500 text-sm mb-6">Critical National Infrastructure Protection</p>

          {error && (
            <div className="flex items-start gap-2 bg-critical/10 border border-critical/20 rounded-xl p-3 mb-4">
              <AlertCircle size={14} className="text-critical mt-0.5 shrink-0" />
              <p className="text-critical text-xs">{error}</p>
            </div>
          )}

          <div className="space-y-3">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
            />
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-10 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
              />
              <button
                onClick={() => setShow(!show)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-5 bg-info hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  )
}