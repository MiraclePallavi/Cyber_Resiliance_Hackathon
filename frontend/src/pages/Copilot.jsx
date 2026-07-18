import { useState, useRef, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import api from '../services/api'
import { Send, Brain, Shield, User } from 'lucide-react'

const SUGGESTIONS = [
  "Why is INC-101 classified as critical?",
  "What is APT29 known for targeting?",
  "Explain MITRE technique T1059",
  "What are the recommended containment actions?",
  "What is the predicted next step for INC-101?",
]

export default function Copilot() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hello. I'm SentinelAI, your AI Security Analyst Copilot. I can explain incidents, map attack patterns to MITRE ATT&CK, retrieve threat intelligence, and recommend containment actions. How can I assist?",
    citations: [],
  }])
  const [input, setInput]     = useState('')
  const [incidentId, setIncidentId] = useState('INC-101')
  const bottomRef = useRef(null)

  const chatMut = useMutation({
    mutationFn: msg => api.post('/copilot/chat', {
      message: msg, incident_id: incidentId || null
    }).then(r => r.data),
    onSuccess: data => setMessages(prev => [...prev, {
      role: 'assistant', content: data.answer, citations: data.citations || []
    }]),
    onError: () => setMessages(prev => [...prev, {
      role: 'assistant',
      content: 'Threat intelligence service temporarily unavailable. Please try again.',
      citations: [],
    }]),
  })

  const send = () => {
    if (!input.trim() || chatMut.isPending) return
    const msg = input.trim()
    setMessages(prev => [...prev, { role: 'user', content: msg, citations: [] }])
    setInput('')
    chatMut.mutate(msg)
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatMut.isPending])

  return (
    <div className="flex flex-col h-full p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <Brain size={18} className="text-info" /> AI Copilot
          </h1>
          <p className="text-secondary text-sm mt-0.5">RAG-grounded security analyst · MITRE ATT&CK powered</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted text-xs">Context:</span>
          <input
            value={incidentId}
            onChange={e => setIncidentId(e.target.value.toUpperCase())}
            placeholder="INC-101"
            className="bg-card border border-border rounded-xl px-3 py-1.5 text-primary text-xs font-mono w-24 focus:outline-none focus:border-info focus:ring-2 focus:ring-info/10 transition"
          />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'assistant' ? 'bg-info/10 border border-info/20' : 'border border-border bg-surface'
            }`} style={msg.role === 'user' ? { background: '#1f1f1f' } : {}}>
              {msg.role === 'assistant'
                ? <Shield size={14} className="text-info" />
                : <User size={14} className="text-white" />}
            </div>
            <div className={`max-w-2xl flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card ${
                msg.role === 'assistant'
                  ? 'bg-card border border-border text-primary'
                  : 'text-white'
              }`} style={msg.role === 'user' ? { background: '#1f1f1f' } : {}}>
                {msg.content}
              </div>
              {msg.citations?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {msg.citations.map((c, ci) => (
                    <span key={ci} className="text-xs bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full font-mono">
                      {c.reference || c.id} · {c.source}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {chatMut.isPending && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-info/10 border border-info/20 flex items-center justify-center shrink-0">
              <Shield size={14} className="text-info" />
            </div>
            <div className="bg-card border border-border rounded-2xl px-4 py-3 flex gap-1 items-center shadow-card">
              {[0, 150, 300].map(d => (
                <div key={d} className="w-1.5 h-1.5 bg-info rounded-full animate-bounce"
                  style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => setInput(s)}
              className="text-xs bg-card border border-border text-secondary hover:text-primary hover:border-primary/30 px-3 py-1.5 rounded-xl transition shadow-card">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about incidents, MITRE techniques, threat actors, or recommendations..."
          className="flex-1 bg-card border border-border rounded-2xl px-4 py-3 text-primary text-sm focus:outline-none focus:border-info focus:ring-2 focus:ring-info/10 transition placeholder-muted shadow-card"
        />
        <button onClick={send} disabled={chatMut.isPending || !input.trim()}
          className="text-white px-4 py-3 rounded-2xl transition disabled:opacity-40 shadow-md"
          style={{ background: '#1f1f1f' }}>
          <Send size={15} />
        </button>
      </div>
    </div>
  )
}