import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Play, Zap, CheckCircle2 } from 'lucide-react'
import api from '../services/api'

const SCENARIOS = [
  {
    id: 'INC-101',
    label: 'APT29 — CBSE Credential Theft',
    severity: 'critical',
    desc: 'PowerShell → LSASS dump → Lateral Movement prediction',
  },
  {
    id: 'INC-102',
    label: 'BlackCat Ransomware — AIIMS DB',
    severity: 'critical',
    desc: 'File enumeration → Process discovery → Encryption imminent',
  },
  {
    id: 'INC-103',
    label: 'Sandworm — Power Grid OT Controller',
    severity: 'high',
    desc: 'Modbus anomaly → OT recon → SCADA disruption prediction',
  },
]

const PIPELINE_STEPS = [
  { action: 'Anomaly Detection',             agent: 'Behavior Engine',         detail: 'Isolation Forest scoring on network event features' },
  { action: 'MITRE ATT&CK Mapping',          agent: 'MITRE Mapper',            detail: 'Mapping detected behaviors to technique IDs across kill chain' },
  { action: 'Threat Intelligence Retrieval', agent: 'Threat Intelligence',     detail: 'FAISS semantic search across MITRE + CERT-In knowledge base' },
  { action: 'AI Explanation Generated',      agent: 'Threat Intelligence',     detail: 'Groq LLM generating grounded investigation summary with citations' },
  { action: 'Attack Progression Predicted',  agent: 'Prediction Engine',       detail: 'Kill-chain model forecasting attacker next step with confidence' },
  { action: 'Recommendations Generated',     agent: 'Recommendation Engine',   detail: 'Evidence-backed containment actions created with MITRE citations' },
]

const SEV_BADGE = {
  critical: 'bg-red-50 text-red-600 border border-red-200',
  high:     'bg-orange-50 text-orange-600 border border-orange-200',
}

export default function Simulator() {
  const qc = useQueryClient()
  const [selected, setSelected]     = useState(null)
  const [visibleSteps, setVisible]  = useState(0)
  const [done, setDone]             = useState(false)
  const [confidence, setConfidence] = useState(null)

  const replayMutation = useMutation({
    mutationFn: id => api.post(`/simulator/replay/${id}`).then(r => r.data),

    onMutate: () => {
      // Reset state and start step animation immediately
      setVisible(0)
      setDone(false)
      setConfidence(null)

      let current = 0
      const timer = setInterval(() => {
        current++
        setVisible(current)
        if (current >= PIPELINE_STEPS.length) clearInterval(timer)
      }, 850)
    },

    onSuccess: data => {
      setConfidence(data?.confidence ?? null)
      setDone(true)
      qc.invalidateQueries(['dashboard'])
      qc.invalidateQueries(['incidents'])
      qc.invalidateQueries(['incident', selected])
    },

    onError: () => {
      setDone(false)
      alert('Replay failed — check backend logs.')
    },
  })

  const isPending = replayMutation.isPending

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          <Zap size={18} className="text-yellow-500" /> Attack Replay Simulator
        </h1>
        <p className="text-secondary text-sm mt-1">
          Replay SentinelAI's complete reasoning pipeline for a simulated cyber attack
        </p>
      </div>

      {/* Scenario selector */}
      <div className="space-y-3">
        {SCENARIOS.map(s => (
          <div
            key={s.id}
            onClick={() => {
              if (isPending) return
              setSelected(s.id)
              setVisible(0)
              setDone(false)
              setConfidence(null)
            }}
            className={`rounded-2xl border p-4 cursor-pointer transition shadow-card ${
              selected === s.id
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/30 hover:shadow-md'
            } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-start gap-3">
              {selected === s.id && (
                <CheckCircle2 size={16} className="text-primary mt-0.5 shrink-0" />
              )}
              <div>
                <div className="flex gap-2 items-center flex-wrap mb-0.5">
                  <span className="text-primary font-semibold text-sm">{s.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SEV_BADGE[s.severity]}`}>
                    {s.severity}
                  </span>
                </div>
                <p className="text-xs text-muted">{s.id} · {s.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Run button */}
      <button
        disabled={!selected || isPending}
        onClick={() => replayMutation.mutate(selected)}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-white transition disabled:opacity-40 shadow-md"
        style={{ background: '#1f1f1f' }}
      >
        <Play size={15} />
        {isPending ? 'Running AI Pipeline...' : 'Replay Attack Scenario'}
      </button>

      {/* Pipeline steps — animated reveal */}
      {(isPending || done) && visibleSteps > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-primary">Pipeline Execution</h2>
          {PIPELINE_STEPS.slice(0, visibleSteps).map((step, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-2xl p-4 shadow-card flex items-start gap-4"
            >
              {/* Step number badge */}
              <div className="w-7 h-7 rounded-full bg-green-50 border border-green-200 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-green-600 text-xs font-bold">{i + 1}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-primary text-sm font-semibold">{step.action}</span>
                  <span className="text-xs bg-surface border border-border text-secondary px-2 py-0.5 rounded-full">
                    {step.agent}
                  </span>
                  <span className="text-xs text-info font-semibold ml-auto">
                    {done && confidence != null
                      ? `${Math.round(confidence * 100)}%`
                      : i < visibleSteps - 1
                        ? '✓'
                        : '...'}
                  </span>
                </div>
                <p className="text-xs text-muted mt-1">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loading indicator while steps haven't started yet */}
      {isPending && visibleSteps === 0 && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center shadow-card">
          <div className="flex items-center justify-center gap-2 text-secondary text-sm">
            <div className="w-1.5 h-1.5 bg-info rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-1.5 bg-info rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-1.5 bg-info rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            <span className="ml-2">Initialising SentinelAI pipeline...</span>
          </div>
        </div>
      )}

      {/* Completion card */}
      {done && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-card">
          <div className="text-green-700 font-semibold text-sm flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-600" />
            Replay Completed Successfully
          </div>
          <p className="text-green-600 text-xs mt-1.5">
            All {PIPELINE_STEPS.length} AI agents completed.
            {confidence != null && ` Confidence: ${Math.round(confidence * 100)}%`}
          </p>
          <p className="text-muted text-xs mt-1">
            Open /incidents/{selected} to review the updated incident record.
          </p>
        </div>
      )}
    </div>
  )
}