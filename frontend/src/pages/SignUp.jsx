import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import {
  Shield,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  CheckCircle2,
} from 'lucide-react'

export default function Signup() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSignup = async (e) => {
    e.preventDefault()

    setError('')

    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('All fields are required.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/register', {
        username: username.trim(),
        email: email.trim(),
        password,
      })

      setSuccess(true)

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2000)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Registration failed. Please try again.'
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
            Create Operator Account
          </h2>

          <p className="text-slate-500 text-sm mb-6">
            Provision credentials for CNI monitoring access.
          </p>

          {error && (
            <div className="flex gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4">
              <AlertCircle
                size={16}
                className="text-red-400 shrink-0 mt-0.5"
              />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex gap-2 bg-green-500/10 border border-green-500/20 rounded-xl p-3 mb-4">
              <CheckCircle2
                size={16}
                className="text-green-400 shrink-0 mt-0.5"
              />
              <p className="text-green-400 text-sm">
                Registration successful! Redirecting to Login...
              </p>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-3">

            <div className="relative">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 text-white text-sm focus:outline-none focus:border-info"
              />

              <User
                size={16}
                className="absolute right-3 top-3.5 text-slate-500"
              />
            </div>

            <div className="relative">
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 text-white text-sm focus:outline-none focus:border-info"
              />

              <Mail
                size={16}
                className="absolute right-3 top-3.5 text-slate-500"
              />
            </div>

            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 pr-10 py-3 text-white text-sm focus:outline-none focus:border-info"
              />

              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-white"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-info hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition mt-2"
            >
              {loading
                ? 'Creating Account...'
                : 'Register Operator'}
            </button>

          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-info hover:underline"
            >
              Sign In
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}