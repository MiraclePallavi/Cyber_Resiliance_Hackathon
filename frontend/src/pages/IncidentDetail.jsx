import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import {
  ArrowLeft, Shield, AlertTriangle, Brain,
  Clock, Target, CheckCircle, XCircle, Activity
} from 'lucide-react'

const SEV_HEADER = {
  critical: 'border-red-200 bg-red-50',
  high:     'border-orange-200 bg-orange-50',
  medium:   'border-yellow-200 bg-yellow-50',
}
const SEV_TEXT = {
  critical: 'text-red-600',
  high:     'text-orange-600',
  medium:   'text-yellow-700',
}
const AGENTS = {
  behavior_agent:       'Behavior Engine',
  mitre_agent:          'MITRE Mapper',
  rag_agent:            'Threat Intelligence',
  prediction_agent:     'Prediction Engine',
  recommendation_agent: 'Recommendation Engine',
}

function Bar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-secondary mb-1">
        <span>{label}</span>
        <span className="font-medium">{Math.round((value || 0) * 100)}%</span>
      </div>
      <div className="h-1.5 bg-border rounded-full">
        <div className={`h-1.5 ${color} rounded-full transition-all duration-700`}
          style={{ width: `${(value || 0) * 100}%` }} />
      </div>
    </div>
  )
}

export default function IncidentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: inc, isLoading } = useQuery({
    queryKey: ['incident', id],
    queryFn: () => api.get(`/incidents/${id}`).then(r => r.data),
  })

  const approve = useMutation({
    mutationFn: rid => api.patch(`/incidents/${id}/recommendations/${rid}/approve`),
    onSuccess: () => qc.invalidateQueries(['incident', id]),
  })
  const reject = useMutation({
    mutationFn: rid => api.patch(`/incidents/${id}/recommendations/${rid}/reject`),
    onSuccess: () => qc.invalidateQueries(['incident', id]),
  })

  if (isLoading) return (
    <div className="p-6 space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-24 bg-card border border-border rounded-2xl animate-pulse" />
      ))}
    </div>
  )
  if (!inc) return <div className="p-6 text-secondary">Incident not found.</div>

  const sev = inc.severity?.toLowerCase() || 'medium'

  return (
    <div className="p-6 max-w-6xl space-y-5">

      {/* Back */}
      <button onClick={() => navigate('/incidents')}
        className="flex items-center gap-2 text-secondary hover:text-primary text-sm transition font-medium">
        <ArrowLeft size={14} /> Back to Incidents
      </button>

      {/* Header card */}
      <div className={`border rounded-2xl p-6 shadow-card ${SEV_HEADER[sev] || 'border-border bg-card'}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <AlertTriangle size={14} className={SEV_TEXT[sev]} />
              <span className={`text-xs font-bold uppercase ${SEV_TEXT[sev]}`}>{sev}</span>
              <span className="text-muted">·</span>
              <span className="font-mono text-xs text-secondary">{inc.incident_id}</span>
              <span className="text-muted">·</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                inc.status === 'investigating' ? 'bg-blue-50 text-blue-600' :
                inc.status === 'resolved'      ? 'bg-green-50 text-green-600' :
                                                 'bg-red-50 text-red-600'}`}>
                {inc.status}
              </span>
            </div>
            <h1 className="text-xl font-bold text-primary mb-1">{inc.title}</h1>
            <p className="text-secondary text-sm">
              {inc.asset_name} · {inc.asset_department} ·
              <span className={`ml-1 font-semibold uppercase ${SEV_TEXT[inc.asset_criticality?.toLowerCase()] || 'text-primary'}`}>
                {inc.asset_criticality}
              </span> · {inc.asset_ip}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-3xl font-bold text-primary">{Math.round((inc.confidence || 0) * 100)}%</div>
            <div className="text-xs text-muted">AI Confidence</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-black/5">
          <Bar label="Behavior Score"       value={inc.behavior_score}      color="bg-red-500" />
          <Bar label="Campaign Attribution" value={inc.campaign_confidence} color="bg-orange-500" />
          <Bar label="Overall Confidence"   value={inc.confidence}          color="bg-info" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Main */}
        <div className="col-span-2 space-y-4">

          {/* Audit trail */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
              <Activity size={13} className="text-info" /> AI Decision Trail
            </h2>
            {(inc.audit_trail || []).map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-info mt-1 shrink-0" />
                  {i < (inc.audit_trail.length - 1) && <div className="w-px flex-1 bg-border my-1" />}
                </div>
                <div className="pb-4 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-primary text-sm font-medium">{step.action}</span>
                    <span className="text-xs bg-surface border border-border text-secondary px-2 py-0.5 rounded-full">
                      {AGENTS[step.agent] || step.agent}
                    </span>
                    <span className="text-xs text-info font-semibold ml-auto">
                      {Math.round((step.confidence || 0) * 100)}%
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-0.5">{JSON.stringify(step.output).slice(0, 120)}</p>
                  <p className="text-xs text-muted mt-0.5">{new Date(step.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Explanation */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <Brain size={13} className="text-info" /> AI Investigation Summary
            </h2>
            <p className="text-secondary text-sm leading-relaxed">
              {inc.ai_explanation || 'AI explanation pending — run the simulator pipeline to generate.'}
            </p>
          </div>

          {/* Recommendations */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
              <Shield size={13} className="text-info" /> Response Recommendations
            </h2>
            <div className="space-y-3">
              {(inc.recommendations || []).map(rec => (
                <div key={rec.id} className="border border-border rounded-xl p-4 bg-surface">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                          rec.priority?.toLowerCase() === 'critical'
                            ? 'bg-red-50 text-red-600 border-red-200'
                            : 'bg-orange-50 text-orange-600 border-orange-200'}`}>
                          {rec.priority?.toUpperCase()}
                        </span>
                        <span className="text-primary text-sm font-semibold">{rec.action}</span>
                      </div>
                      <p className="text-secondary text-xs mb-3">{rec.reason}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(rec.evidence_refs || rec.evidence || []).map((e, i) => (
                          <span key={i} className="text-xs bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full font-mono">
                            {e}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {rec.status === 'pending' ? (
                        <div className="flex flex-col gap-1.5">
                          <button onClick={() => approve.mutate(rec.id)}
                            className="flex items-center gap-1 bg-green-50 hover:bg-green-100 text-green-600 text-xs px-3 py-1.5 rounded-xl border border-green-200 transition font-medium">
                            <CheckCircle size={11} /> Approve
                          </button>
                          <button onClick={() => reject.mutate(rec.id)}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs px-3 py-1.5 rounded-xl border border-red-200 transition font-medium">
                            <XCircle size={11} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className={`text-xs px-3 py-1.5 rounded-xl border font-semibold ${
                          rec.status === 'approved'
                            ? 'bg-green-50 text-green-600 border-green-200'
                            : 'bg-red-50 text-red-600 border-red-200'}`}>
                          {rec.status?.charAt(0).toUpperCase() + rec.status?.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">

          <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
            <h3 className="text-xs font-semibold text-primary mb-3 flex items-center gap-2">
              <Target size={12} className="text-info" /> MITRE ATT&CK
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(inc.mitre_techniques || []).map(t => (
                <a key={t}
                  href={`https://attack.mitre.org/techniques/${t.replace('.', '/')}`}
                  target="_blank" rel="noopener noreferrer"
                  className="text-xs font-mono bg-orange-50 text-orange-600 border border-orange-200 px-2 py-1 rounded-lg hover:bg-orange-100 transition">
                  {t}
                </a>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
            <h3 className="text-xs font-semibold text-primary mb-3">Threat Actor</h3>
            <div className="text-center py-1">
              <div className="text-lg font-bold text-orange-600">{inc.campaign || '—'}</div>
              <div className="text-xs text-muted mt-1">
                {Math.round((inc.campaign_confidence || 0) * 100)}% attribution confidence
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
            <h3 className="text-xs font-semibold text-primary mb-3 flex items-center gap-2">
              <Clock size={12} className="text-yellow-600" /> Predicted Next Step
            </h3>
            <div className="text-yellow-700 text-sm font-semibold leading-snug">{inc.prediction || '—'}</div>
            <div className="text-xs text-muted mt-1">
              {Math.round((inc.prediction_confidence || 0) * 100)}% · Est. 15 min
            </div>
            <div className="h-1.5 bg-border rounded-full mt-3">
              <div className="h-1.5 bg-yellow-500 rounded-full"
                style={{ width: `${(inc.prediction_confidence || 0) * 100}%` }} />
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
            <h3 className="text-xs font-semibold text-primary mb-3">Affected Asset</h3>
            {[
              ['Name',        inc.asset_name],
              ['IP Address',  inc.asset_ip],
              ['Department',  inc.asset_department],
              ['Criticality', inc.asset_criticality?.toUpperCase()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-border last:border-0">
                <span className="text-muted text-xs">{k}</span>
                <span className={`text-xs font-semibold ${
                  k === 'Criticality' ? (SEV_TEXT[inc.asset_criticality?.toLowerCase()] || 'text-primary') : 'text-primary'
                }`}>{v || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}