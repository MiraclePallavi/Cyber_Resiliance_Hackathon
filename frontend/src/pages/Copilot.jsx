// import { useState, useRef, useEffect } from 'react'
// import { useMutation } from '@tanstack/react-query'
// import api from '../services/api'
// import { Send, Brain, Shield, User } from 'lucide-react'

// const SUGGESTIONS = [
//   "Why is INC-101 classified as critical?",
//   "What is APT29 known for targeting?",
//   "Explain MITRE technique T1059",
//   "What are the recommended containment actions?",
//   "What is the predicted next step for INC-101?",
// ]

// export default function Copilot() {
//   const [messages, setMessages] = useState([
//     {
//       role: 'assistant',
//       content: "Hello. I'm SentinelAI, your AI Security Analyst Copilot. I can explain incidents, map attack patterns to MITRE ATT&CK, retrieve threat intelligence, and recommend containment actions. How can I assist?",
//       citations: [],
//     }
//   ])
//   const [input, setInput] = useState('')
//   const [incidentId, setIncidentId] = useState('INC-101')
//   const bottomRef = useRef(null)

//   const chatMut = useMutation({
//     mutationFn: (msg) => api.post('/copilot/chat', {
//       message: msg,
//       incident_id: incidentId || null
//     }).then(r => r.data),
//     onSuccess: (data) => {
//       setMessages(prev => [...prev, {
//         role: 'assistant',
//         content: data.answer,
//         citations: data.citations || [],
//       }])
//     },
//     onError: () => {
//       setMessages(prev => [...prev, {
//         role: 'assistant',
//         content: 'Threat intelligence service temporarily unavailable. Please try again.',
//         citations: [],
//       }])
//     }
//   })

//   const send = () => {
//     if (!input.trim() || chatMut.isPending) return
//     const userMsg = input.trim()
//     setMessages(prev => [...prev, { role: 'user', content: userMsg, citations: [] }])
//     setInput('')
//     chatMut.mutate(userMsg)
//   }

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [messages, chatMut.isPending])

//   return (
//     <div className="flex flex-col h-full p-6">
//       <div className="flex items-center justify-between mb-4">
//         <div>
//           <h1 className="text-xl font-bold text-white flex items-center gap-2">
//             <Brain size={20} className="text-info" /> AI Copilot
//           </h1>
//           <p className="text-slate-400 text-sm">RAG-grounded security analyst — powered by MITRE ATT&CK</p>
//         </div>
//         <div className="flex items-center gap-2">
//           <span className="text-slate-400 text-xs">Incident context:</span>
//           <input
//             className="bg-card border border-border rounded-lg px-3 py-1.5 text-white text-xs font-mono w-24 focus:outline-none focus:border-info"
//             value={incidentId}
//             onChange={e => setIncidentId(e.target.value.toUpperCase())}
//             placeholder="INC-101"
//           />
//         </div>
//       </div>

//       {/* Messages */}
//       <div className="flex-1 overflow-y-auto space-y-4 mb-4">
//         {messages.map((msg, idx) => (
//           <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
//             <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center
//               ${msg.role === 'assistant' ? 'bg-info/10 border border-info/20' : 'bg-slate-700'}`}>
//               {msg.role === 'assistant'
//                 ? <Shield size={14} className="text-info" />
//                 : <User size={14} className="text-slate-300" />}
//             </div>
//             <div className={`max-w-2xl ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
//               <div className={`rounded-xl px-4 py-3 text-sm leading-relaxed
//                 ${msg.role === 'assistant'
//                   ? 'bg-card border border-border text-slate-200'
//                   : 'bg-info/10 border border-info/20 text-white'}`}>
//                 {msg.content}
//               </div>
//               {msg.citations?.length > 0 && (
//                 <div className="flex flex-wrap gap-1 mt-2">
//                   {msg.citations.map((c, ci) => (
//                     <span key={ci}
//                       className="text-xs bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-mono">
//                       {c.id} · {c.source}
//                     </span>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         ))}

//         {chatMut.isPending && (
//           <div className="flex gap-3">
//             <div className="w-7 h-7 rounded-full bg-info/10 border border-info/20 flex items-center justify-center shrink-0">
//               <Shield size={14} className="text-info" />
//             </div>
//             <div className="bg-card border border-border rounded-xl px-4 py-3 flex gap-1 items-center">
//               {[0, 150, 300].map(d => (
//                 <div key={d} className="w-1.5 h-1.5 bg-info rounded-full animate-bounce"
//                   style={{ animationDelay: `${d}ms` }} />
//               ))}
//             </div>
//           </div>
//         )}
//         <div ref={bottomRef} />
//       </div>

//       {/* Suggested questions */}
//       {messages.length === 1 && (
//         <div className="flex flex-wrap gap-2 mb-3">
//           {SUGGESTIONS.map((s, i) => (
//             <button key={i} onClick={() => setInput(s)}
//               className="text-xs bg-card border border-border text-slate-300 hover:text-white hover:border-info/40 px-3 py-1.5 rounded-lg transition">
//               {s}
//             </button>
//           ))}
//         </div>
//       )}

//       {/* Input */}
//       <div className="flex gap-3">
//         <input
//           className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-info placeholder-slate-600"
//           placeholder="Ask about incidents, MITRE techniques, threat actors, or recommendations..."
//           value={input}
//           onChange={e => setInput(e.target.value)}
//           onKeyDown={e => e.key === 'Enter' && send()}
//         />
//         <button onClick={send} disabled={chatMut.isPending || !input.trim()}
//           className="bg-info hover:bg-blue-600 disabled:opacity-40 text-white px-4 py-3 rounded-xl transition">
//           <Send size={16} />
//         </button>
//       </div>
//     </div>
//   )
// }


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
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello. I'm SentinelAI, your AI Security Analyst Copilot. I can explain incidents, map attack patterns to MITRE ATT&CK, retrieve threat intelligence, and recommend containment actions. How can I assist?",
      citations: [],
    }
  ])
  const [input, setInput] = useState('')
  const [incidentId, setIncidentId] = useState('INC-101')
  const bottomRef = useRef(null)

  const chatMut = useMutation({
    mutationFn: (msg) => api.post('/copilot/chat', {
      message: msg,
      incident_id: incidentId || null
    }).then(r => r.data),
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer,
        citations: data.citations || [],
      }])
    },
    onError: () => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Threat intelligence service temporarily unavailable. Please try again.',
        citations: [],
      }])
    }
  })

  const send = () => {
    if (!input.trim() || chatMut.isPending) return
    const userMsg = input.trim()
    setMessages(prev => [...prev, { role: 'user', content: userMsg, citations: [] }])
    setInput('')
    chatMut.mutate(userMsg)
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatMut.isPending])

  return (
    <div className="flex flex-col h-full p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Brain size={20} className="text-info" /> AI Copilot
          </h1>
          <p className="text-slate-400 text-sm">RAG-grounded security analyst — powered by MITRE ATT&CK</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-xs">Incident context:</span>
          <input
            className="bg-card border border-border rounded-lg px-3 py-1.5 text-white text-xs font-mono w-24 focus:outline-none focus:border-info"
            value={incidentId}
            onChange={e => setIncidentId(e.target.value.toUpperCase())}
            placeholder="INC-101"
          />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center
              ${msg.role === 'assistant' ? 'bg-info/10 border border-info/20' : 'bg-slate-700'}`}>
              {msg.role === 'assistant'
                ? <Shield size={14} className="text-info" />
                : <User size={14} className="text-slate-300" />}
            </div>
            <div className={`max-w-2xl ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div className={`rounded-xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === 'assistant'
                  ? 'bg-card border border-border text-slate-200'
                  : 'bg-info/10 border border-info/20 text-white'}`}>
                {msg.content}
              </div>
              {msg.citations?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {msg.citations.map((c, ci) => (
                    <span key={ci}
                      className="text-xs bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-mono">
                      {c.reference} · {c.source}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {chatMut.isPending && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-info/10 border border-info/20 flex items-center justify-center shrink-0">
              <Shield size={14} className="text-info" />
            </div>
            <div className="bg-card border border-border rounded-xl px-4 py-3 flex gap-1 items-center">
              {[0, 150, 300].map(d => (
                <div key={d} className="w-1.5 h-1.5 bg-info rounded-full animate-bounce"
                  style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => setInput(s)}
              className="text-xs bg-card border border-border text-slate-300 hover:text-white hover:border-info/40 px-3 py-1.5 rounded-lg transition">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3">
        <input
          className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-info placeholder-slate-600"
          placeholder="Ask about incidents, MITRE techniques, threat actors, or recommendations..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button onClick={send} disabled={chatMut.isPending || !input.trim()}
          className="bg-info hover:bg-blue-600 disabled:opacity-40 text-white px-4 py-3 rounded-xl transition">
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}