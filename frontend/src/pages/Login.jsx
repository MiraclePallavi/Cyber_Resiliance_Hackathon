import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, AlertCircle, Eye, EyeOff, KeyRound } from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  const fillDemoCredentials = () => {
    setEmail('analyst@sentinel.ai')
    setPassword('password123')
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all security fields.')
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()

      formData.append('username', email.trim())
      formData.append('password', password)

      const response = await api.post('/auth/login', formData)

      setUser(response.data.user)

      navigate('/', { replace: true })

    } catch (err) {
      setError(
        err.response?.data?.detail ??
        'Authentication failed. Please verify your credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">

          <div className="inline-flex p-3 bg-info/10 border border-info/20 rounded-2xl mb-4">
            <Shield size={32} className="text-info" />
          </div>

          <h1 className="text-2xl font-bold text-white">
            SentinelAI
          </h1>

          <p className="text-slate-400 text-sm mt-1">
            AI-Driven Cyber Defense Copilot
          </p>

        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">

          <h2 className="text-lg font-semibold text-white mb-1">
            Sign in to SOC Dashboard
          </h2>

          <p className="text-slate-500 text-sm mb-6">
            Critical National Infrastructure Protection
          </p>

          {error && (
            <div className="flex items-start gap-2 bg-critical/10 border border-critical/20 rounded-xl p-3 mb-4">
              <AlertCircle
                size={14}
                className="text-critical mt-0.5 shrink-0"
              />

              <p className="text-critical text-xs font-medium">
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleLogin}>

            <div className="space-y-3">

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
              />

              <div className="relative">

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-10 text-white text-sm focus:outline-none focus:border-info transition placeholder-slate-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-5 bg-info hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-info/20"
            >
              {loading ? 'Validating Session...' : 'Sign In'}
            </button>

          </form>

          <div className="mt-6 pt-4 border-t border-border/50 text-center">

            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-info transition bg-slate-800/40 hover:bg-slate-800 border border-border/40 px-3 py-1.5 rounded-lg"
            >
              <KeyRound size={12} />
              Use Demo Analyst Credentials
            </button>

          </div>

        </div>

      </div>

    </div>
  )
}