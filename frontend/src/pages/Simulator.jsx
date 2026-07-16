import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { Zap, Play, CheckCircle } from 'lucide-react'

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
  'Initializing behavior engine...',
  'Scoring anomaly with Isolation Forest...',
  'Mapping behaviors to MITRE ATT&CK...',
  'Retrieving threat intelligence via RAG...',
  'Generating AI explanation with LLM...',
  'Running prediction engine...',
  'Generating response recommendations...',
  'Updating incident in database...',
]

export default function Simulator() {
  const [selected, setSelected] = useState(null)
  const [log, setLog]           = useState([])
  const [done, setDone]         = useState(false)
  const qc = useQueryClient()

  const replayMut = useMutation({
    mutationFn: id => {
      setLog([])
      setDone(false)

      // Animate pipeline steps
      PIPELINE_STEPS.forEach((step, i) => {
        setTimeout(() => {
          setLog(prev => [...prev, step])
        }, i * 600)
      })

      // Hit the backend after all steps animate
      return new Promise((resolve, reject) =>
        setTimeout(() =>
          api.post(`/simulator/replay/${id}`)
            .then(r => resolve(r.data))
            .catch(reject),
          PIPELINE_STEPS.length * 600 + 300
        )
      )
    },
    onSuccess: data => {
      setLog(prev => [
        ...prev,
        `✓ Pipeline complete — confidence: ${Math.round((data.confidence || 0) * 100)}%`,
      ])
      setDone(true)
      qc.invalidateQueries(['incidents'])
      qc.invalidateQueries(['dashboard'])
      qc.invalidateQueries(['incident', selected])
    },
    onError: () => {
      setLog(prev => [...prev, '✗ Pipeline error — check backend logs'])
    },
  })

  return (
    <div className="p-6 space-y-6 max-w-3xl">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap size={18} className="text-yellow-400" /> Attack Replay Simulator
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Replay the full AI pipeline on a simulated attack — watch every agent process it in real time
        </p>
      </div>

      {/* Scenario selector */}
      <div className="space-y-3">
        {SCENARIOS.map(s => (
          <div
            key={s.id}
            onClick={() => { setSelected(s.id); setLog([]); setDone(false) }}
            className={`border rounded-xl p-4 cursor-pointer transition ${
              selected === s.id
                ? 'border-info bg-info/5'
                : 'border-border bg-card hover:border-slate-500'
            }`}
          >
            <div className="flex items-start gap-3">
              {selected === s.id && (
                <CheckCircle size={14} className="text-info mt-0.5 shrink-0" />
              )}
              <div>
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <span className="text-white text-sm font-medium">{s.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border
                    ${s.severity === 'critical'
                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                      : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                    {s.severity}
                  </span>
                </div>
                <div className="text-slate-500 text-xs">{s.id} · {s.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Run button */}
      <button
        onClick={() => selected && replayMut.mutate(selected)}
        disabled={!selected || replayMut.isPending}
        className="flex items-center gap-2 bg-info hover:bg-blue-600 disabled:opacity-40 text-white px-6 py-3 rounded-xl font-semibold transition"
      >
        <Play size={15} />
        {replayMut.isPending ? 'Running AI Pipeline...' : 'Replay Attack Scenario'}
      </button>

      {/* Live log */}
      {log.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 font-mono text-xs space-y-1.5">
          <div className="text-slate-500 mb-3">— AI Pipeline Execution Log —</div>
          {log.map((line, i) => (
            <div key={i} className={
              line.startsWith('✓') ? 'text-green-400 font-bold' :
              line.startsWith('✗') ? 'text-red-400' :
              'text-slate-400'
            }>
              {!line.startsWith('✓') && !line.startsWith('✗') && (
                <span className="text-blue-400 mr-2">[AI]</span>
              )}
              {line}
            </div>
          ))}
          {done && (
            <div className="mt-3 pt-3 border-t border-border text-slate-500 text-xs">
              ✓ Dashboard and incident updated. Open /incidents/{selected} to review.
            </div>
          )}
        </div>
      )}
    </div>
  )
}