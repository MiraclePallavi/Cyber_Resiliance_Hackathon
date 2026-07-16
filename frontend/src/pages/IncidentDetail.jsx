// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
// import { useParams, useNavigate } from 'react-router-dom'
// import api from '../services/api'
// import { ArrowLeft, Shield, AlertTriangle, Brain, Clock, Target, CheckCircle, XCircle, Activity } from 'lucide-react'

// const SEV_BORDER = {
//   critical: 'border-critical/30 bg-critical/5',
//   high:     'border-high/30 bg-high/5',
//   medium:   'border-medium/30 bg-medium/5',
// }
// const SEV_TEXT = {
//   critical: 'text-critical', high: 'text-high', medium: 'text-medium'
// }
// const AGENT_LABEL = {
//   behavior_agent:   'Behavior Engine',
//   mitre_agent:      'MITRE Mapper',
//   rag_agent:        'Threat Intelligence',
//   prediction_agent: 'Prediction Engine',
// }

// function Bar({ label, value, color }) {
//   return (
//     <div>
//       <div className="flex justify-between text-xs text-slate-400 mb-1">
//         <span>{label}</span>
//         <span>{Math.round((value || 0) * 100)}%</span>
//       </div>
//       <div className="h-1.5 bg-border rounded-full">
//         <div className={`h-1.5 ${color} rounded-full transition-all duration-700`}
//           style={{ width: `${(value || 0) * 100}%` }} />
//       </div>
//     </div>
//   )
// }

// export default function IncidentDetail() {
//   const { id } = useParams()
//   const navigate = useNavigate()
//   const qc = useQueryClient()

//   const { data: inc, isLoading } = useQuery({
//     queryKey: ['incident', id],
//     queryFn: () => api.get(`/incidents/${id}`).then(r => r.data),
//   })

//   const approve = useMutation({
//     mutationFn: (recId) => api.patch(`/incidents/${id}/recommendations/${recId}/approve`),
//     onSuccess: () => qc.invalidateQueries(['incident', id]),
//   })
//   const reject = useMutation({
//     mutationFn: (recId) => api.patch(`/incidents/${id}/recommendations/${recId}/reject`),
//     onSuccess: () => qc.invalidateQueries(['incident', id]),
//   })

//   if (isLoading) return (
//     <div className="p-6 space-y-4">
//       {[...Array(5)].map((_, i) => (
//         <div key={i} className={`h-${i === 0 ? 32 : 24} bg-card border border-border rounded-xl animate-pulse`} />
//       ))}
//     </div>
//   )
//   if (!inc) return <div className="p-6 text-slate-400">Incident not found.</div>

//   const sev = inc.severity || 'medium'

//   return (
//     <div className="p-6 max-w-6xl space-y-5">
//       {/* Back */}
//       <button onClick={() => navigate('/incidents')}
//         className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition">
//         <ArrowLeft size={14} /> Back to Incidents
//       </button>

//       {/* Header */}
//       <div className={`border rounded-xl p-6 ${SEV_BORDER[sev]}`}>
//         <div className="flex items-start justify-between gap-4">
//           <div className="flex-1">
//             <div className="flex items-center gap-2 mb-2">
//               <AlertTriangle size={14} className={SEV_TEXT[sev]} />
//               <span className={`text-xs font-bold uppercase ${SEV_TEXT[sev]}`}>{sev}</span>
//               <span className="text-slate-600">·</span>
//               <span className="font-mono text-xs text-slate-400">{inc.incident_id}</span>
//               <span className="text-slate-600">·</span>
//               <span className={`text-xs px-2 py-0.5 rounded-full
//                 ${inc.status === 'investigating' ? 'bg-info/10 text-info' :
//                   inc.status === 'resolved' ? 'bg-low/10 text-low' : 'bg-critical/10 text-critical'}`}>
//                 {inc.status}
//               </span>
//             </div>
//             <h1 className="text-xl font-bold text-white mb-1">{inc.title}</h1>
//             <p className="text-slate-400 text-sm">
//               {inc.asset_name} · {inc.asset_department} ·
//               <span className={`ml-1 font-semibold uppercase ${SEV_TEXT[inc.asset_criticality] || 'text-slate-400'}`}>
//                 {inc.asset_criticality}
//               </span> criticality · {inc.asset_ip}
//             </p>
//           </div>
//           <div className="text-right shrink-0">
//             <div className="text-3xl font-bold text-white">{Math.round((inc.confidence || 0) * 100)}%</div>
//             <div className="text-xs text-slate-400">AI Confidence</div>
//           </div>
//         </div>

//         <div className="grid grid-cols-3 gap-4 mt-5">
//           <Bar label="Behavior Score"        value={inc.behavior_score}       color="bg-critical" />
//           <Bar label="Campaign Attribution"  value={inc.campaign_confidence}  color="bg-high" />
//           <Bar label="Overall Confidence"    value={inc.confidence}           color="bg-info" />
//         </div>
//       </div>

//       <div className="grid grid-cols-3 gap-5">
//         {/* Main column */}
//         <div className="col-span-2 space-y-5">

//           {/* AI Decision Trail */}
//           <div className="bg-card border border-border rounded-xl p-5">
//             <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
//               <Activity size={14} className="text-info" /> AI Decision Trail
//             </h2>
//             <div className="space-y-0">
//               {(inc.audit_trail || []).map((step, i) => (
//                 <div key={i} className="flex gap-3">
//                   <div className="flex flex-col items-center">
//                     <div className="w-2.5 h-2.5 rounded-full bg-info mt-1 shrink-0 border-2 border-info/40" />
//                     {i < (inc.audit_trail.length - 1) && (
//                       <div className="w-px flex-1 bg-border my-1" />
//                     )}
//                   </div>
//                   <div className="pb-4 flex-1">
//                     <div className="flex items-center gap-2 flex-wrap">
//                       <span className="text-white text-sm font-medium">{step.action}</span>
//                       <span className="text-xs bg-border text-slate-400 px-2 py-0.5 rounded">
//                         {AGENT_LABEL[step.agent] || step.agent}
//                       </span>
//                       <span className="text-xs text-info ml-auto">
//                         {Math.round((step.confidence || 0) * 100)}% confidence
//                       </span>
//                     </div>
//                     <p className="text-xs text-slate-500 mt-1">
//                       {JSON.stringify(step.output).slice(0, 120)}
//                     </p>
//                     <p className="text-xs text-slate-700 mt-0.5">
//                       {new Date(step.timestamp).toLocaleTimeString()}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* AI Explanation */}
//           <div className="bg-card border border-border rounded-xl p-5">
//             <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
//               <Brain size={14} className="text-info" /> AI Investigation Summary
//             </h2>
//             <p className="text-slate-300 text-sm leading-relaxed">{inc.ai_explanation}</p>
//           </div>

//           {/* Recommendations */}
//           <div className="bg-card border border-border rounded-xl p-5">
//             <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
//               <Shield size={14} className="text-info" /> Response Recommendations
//             </h2>
//             <div className="space-y-3">
//               {(inc.recommendations || []).map(rec => (
//                 <div key={rec.id} className="border border-border rounded-xl p-4 bg-background">
//                   <div className="flex items-start gap-4">
//                     <div className="flex-1">
//                       <div className="flex items-center gap-2 mb-2">
//                         <span className={`text-xs font-bold px-2 py-0.5 rounded-full
//                           ${rec.priority === 'critical' ? 'bg-critical/10 text-critical border border-critical/20' : 'bg-high/10 text-high border border-high/20'}`}>
//                           {rec.priority?.toUpperCase()}
//                         </span>
//                         <span className="text-white text-sm font-medium">{rec.action}</span>
//                       </div>
//                       <p className="text-slate-400 text-xs mb-3">{rec.reason}</p>
//                       <div className="flex flex-wrap gap-1.5">
//                         {(rec.evidence || []).map((e, i) => (
//                           <span key={i} className="text-xs bg-info/10 text-info border border-info/20 px-2 py-0.5 rounded font-mono">
//                             {e}
//                           </span>
//                         ))}
//                       </div>
//                     </div>
//                     <div className="shrink-0">
//                       {rec.status === 'pending' ? (
//                         <div className="flex flex-col gap-1.5">
//                           <button onClick={() => approve.mutate(rec.id)}
//                             className="flex items-center gap-1.5 bg-low/10 hover:bg-low/20 text-low text-xs px-3 py-1.5 rounded-lg border border-low/20 transition">
//                             <CheckCircle size={11} /> Approve
//                           </button>
//                           <button onClick={() => reject.mutate(rec.id)}
//                             className="flex items-center gap-1.5 bg-critical/10 hover:bg-critical/20 text-critical text-xs px-3 py-1.5 rounded-lg border border-critical/20 transition">
//                             <XCircle size={11} /> Reject
//                           </button>
//                         </div>
//                       ) : (
//                         <span className={`text-xs px-3 py-1.5 rounded-lg border font-semibold
//                           ${rec.status === 'approved'
//                             ? 'bg-low/10 text-low border-low/20'
//                             : 'bg-critical/10 text-critical border-critical/20'}`}>
//                           {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Sidebar panels */}
//         <div className="space-y-4">

//           {/* MITRE */}
//           <div className="bg-card border border-border rounded-xl p-4">
//             <h3 className="text-xs font-semibold text-white mb-3 flex items-center gap-2">
//               <Target size={12} className="text-info" /> MITRE ATT&CK
//             </h3>
//             <div className="flex flex-wrap gap-1.5">
//               {(inc.mitre_techniques || []).map(t => (
//                 <a key={t}
//                   href={`https://attack.mitre.org/techniques/${t.replace('.', '/')}`}
//                   target="_blank" rel="noopener noreferrer"
//                   className="text-xs font-mono bg-high/10 text-high border border-high/20 px-2 py-1 rounded hover:bg-high/20 transition">
//                   {t}
//                 </a>
//               ))}
//             </div>
//           </div>

//           {/* Threat Actor */}
//           <div className="bg-card border border-border rounded-xl p-4">
//             <h3 className="text-xs font-semibold text-white mb-3">Threat Actor</h3>
//             <div className="text-center py-1">
//               <div className="text-lg font-bold text-high">{inc.campaign || '—'}</div>
//               <div className="text-xs text-slate-400 mt-1">
//                 {Math.round((inc.campaign_confidence || 0) * 100)}% attribution
//               </div>
//             </div>
//           </div>

//           {/* Prediction */}
//           <div className="bg-card border border-border rounded-xl p-4">
//             <h3 className="text-xs font-semibold text-white mb-3 flex items-center gap-2">
//               <Clock size={12} className="text-medium" /> Predicted Next Step
//             </h3>
//             <div className="text-medium text-sm font-medium">{inc.prediction}</div>
//             <div className="text-xs text-slate-400 mt-1">
//               {Math.round((inc.prediction_confidence || 0) * 100)}% · Est. 10–30 min
//             </div>
//             <div className="h-1.5 bg-border rounded-full mt-3">
//               <div className="h-1.5 bg-medium rounded-full"
//                 style={{ width: `${(inc.prediction_confidence || 0) * 100}%` }} />
//             </div>
//           </div>

//           {/* Asset */}
//           <div className="bg-card border border-border rounded-xl p-4">
//             <h3 className="text-xs font-semibold text-white mb-3">Affected Asset</h3>
//             {[
//               ['Name',        inc.asset_name],
//               ['IP',          inc.asset_ip],
//               ['Department',  inc.asset_department],
//               ['Criticality', inc.asset_criticality?.toUpperCase()],
//             ].map(([k, v]) => (
//               <div key={k} className="flex justify-between py-1.5 border-b border-border/50 last:border-0">
//                 <span className="text-slate-500 text-xs">{k}</span>
//                 <span className={`text-xs font-medium
//                   ${k === 'Criticality' ? SEV_TEXT[inc.asset_criticality] || 'text-white' : 'text-white'}`}>
//                   {v || '—'}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { ArrowLeft, Shield, AlertTriangle, Brain, Clock, Target, CheckCircle, XCircle, Activity } from 'lucide-react'

const SEV_BORDER = {
  critical: 'border-critical/30 bg-critical/5',
  high:     'border-high/30 bg-high/5',
  medium:   'border-medium/30 bg-medium/5',
}
const SEV_TEXT = {
  critical: 'text-critical', high: 'text-high', medium: 'text-medium'
}
const AGENT_LABEL = {
  behavior_agent:   'Behavior Engine',
  mitre_agent:      'MITRE Mapper',
  rag_agent:        'Threat Intelligence',
  prediction_agent: 'Prediction Engine',
}

function Bar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-400 mb-1">
        <span>{label}</span>
        <span>{Math.round((value || 0) * 100)}%</span>
      </div>
      <div className="h-1.5 bg-border rounded-full">
        <div className={`h-1.5 ${color} rounded-full transition-all duration-700`}
          style={{ width: `${(value || 0) * 100}%` }} />
      </div>
    </div>
  )
}

export default function IncidentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: inc, isLoading } = useQuery({
    queryKey: ['incident', id],
    queryFn: () => api.get(`/incidents/${id}`).then(r => r.data),
  })

  const approve = useMutation({
    mutationFn: (recId) => api.patch(`/incidents/${id}/recommendations/${recId}/approve`),
    onSuccess: () => qc.invalidateQueries(['incident', id]),
  })
  const reject = useMutation({
    mutationFn: (recId) => api.patch(`/incidents/${id}/recommendations/${recId}/reject`),
    onSuccess: () => qc.invalidateQueries(['incident', id]),
  })

  if (isLoading) return (
    <div className="p-6 space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className={`h-${i === 0 ? 32 : 24} bg-card border border-border rounded-xl animate-pulse`} />
      ))}
    </div>
  )
  if (!inc) return <div className="p-6 text-slate-400">Incident not found.</div>

  const sev = inc.severity?.toLowerCase() || 'medium'

  return (
    <div className="p-6 max-w-6xl space-y-5">
      {/* Back */}
      <button onClick={() => navigate('/incidents')}
        className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition">
        <ArrowLeft size={14} /> Back to Incidents
      </button>

      {/* Header */}
      <div className={`border rounded-xl p-6 ${SEV_BORDER[sev]}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={14} className={SEV_TEXT[sev]} />
              <span className={`text-xs font-bold uppercase ${SEV_TEXT[sev]}`}>{sev}</span>
              <span className="text-slate-600">·</span>
              <span className="font-mono text-xs text-slate-400">{inc.incident_id}</span>
              <span className="text-slate-600">·</span>
              <span className={`text-xs px-2 py-0.5 rounded-full
                ${inc.status === 'investigating' ? 'bg-info/10 text-info' :
                  inc.status === 'resolved' ? 'bg-low/10 text-low' : 'bg-critical/10 text-critical'}`}>
                {inc.status}
              </span>
            </div>
            <h1 className="text-xl font-bold text-white mb-1">{inc.title}</h1>
            <p className="text-slate-400 text-sm">
              {inc.asset_name} · {inc.asset_department} ·
              <span className={`ml-1 font-semibold uppercase ${SEV_TEXT[inc.asset_criticality?.toLowerCase()] || 'text-slate-400'}`}>
                {inc.asset_criticality}
              </span> criticality · {inc.asset_ip}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-3xl font-bold text-white">{Math.round((inc.confidence || 0) * 100)}%</div>
            <div className="text-xs text-slate-400">AI Confidence</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-5">
          <Bar label="Behavior Score"        value={inc.behavior_score}       color="bg-critical" />
          <Bar label="Campaign Attribution"  value={inc.campaign_confidence}  color="bg-high" />
          <Bar label="Overall Confidence"    value={inc.confidence}           color="bg-info" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Main column */}
        <div className="col-span-2 space-y-5">

          {/* AI Decision Trail */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Activity size={14} className="text-info" /> AI Decision Trail
            </h2>
            <div className="space-y-0">
              {(inc.audit_trail || []).map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-info mt-1 shrink-0 border-2 border-info/40" />
                    {i < (inc.audit_trail.length - 1) && (
                      <div className="w-px flex-1 bg-border my-1" />
                    )}
                  </div>
                  <div className="pb-4 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white text-sm font-medium">{step.action}</span>
                      <span className="text-xs bg-border text-slate-400 px-2 py-0.5 rounded">
                        {AGENT_LABEL[step.agent] || step.agent}
                      </span>
                      <span className="text-xs text-info ml-auto">
                        {Math.round((step.confidence || 0) * 100)}% confidence
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {JSON.stringify(step.output).slice(0, 120)}
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      {new Date(step.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Explanation */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Brain size={14} className="text-info" /> AI Investigation Summary
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">{inc.ai_explanation}</p>
          </div>

          {/* Recommendations */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Shield size={14} className="text-info" /> Response Recommendations
            </h2>
            <div className="space-y-3">
              {(inc.recommendations || []).map(rec => (
                <div key={rec.id} className="border border-border rounded-xl p-4 bg-background">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                          ${rec.priority?.toLowerCase() === 'critical' ? 'bg-critical/10 text-critical border border-critical/20' : 'bg-high/10 text-high border border-high/20'}`}>
                          {rec.priority?.toUpperCase()}
                        </span>
                        <span className="text-white text-sm font-medium">{rec.action}</span>
                      </div>
                      <p className="text-slate-400 text-xs mb-3">{rec.reason}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(rec.evidence_refs || rec.evidence || []).map((e, i) => (
                          <span key={i} className="text-xs bg-info/10 text-info border border-info/20 px-2 py-0.5 rounded font-mono">
                            {e}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {rec.status === 'pending' ? (
                        <div className="flex flex-col gap-1.5">
                          <button onClick={() => approve.mutate(rec.id)}
                            className="flex items-center gap-1.5 bg-low/10 hover:bg-low/20 text-low text-xs px-3 py-1.5 rounded-lg border border-low/20 transition">
                            <CheckCircle size={11} /> Approve
                          </button>
                          <button onClick={() => reject.mutate(rec.id)}
                            className="flex items-center gap-1.5 bg-critical/10 hover:bg-critical/20 text-critical text-xs px-3 py-1.5 rounded-lg border border-critical/20 transition">
                            <XCircle size={11} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className={`text-xs px-3 py-1.5 rounded-lg border font-semibold
                          ${rec.status === 'approved'
                            ? 'bg-low/10 text-low border-low/20'
                            : 'bg-critical/10 text-critical border-critical/20'}`}>
                          {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar panels */}
        <div className="space-y-4">

          {/* MITRE */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-white mb-3 flex items-center gap-2">
              <Target size={12} className="text-info" /> MITRE ATT&CK
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(inc.mitre_techniques || []).map(t => (
                <a key={t}
                  href={`https://attack.mitre.org/techniques/${t.replace('.', '/')}`}
                  target="_blank" rel="noopener noreferrer"
                  className="text-xs font-mono bg-high/10 text-high border border-high/20 px-2 py-1 rounded hover:bg-high/20 transition">
                  {t}
                </a>
              ))}
            </div>
          </div>

          {/* Threat Actor */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-white mb-3">Threat Actor</h3>
            <div className="text-center py-1">
              <div className="text-lg font-bold text-high">{inc.campaign || '—'}</div>
              <div className="text-xs text-slate-400 mt-1">
                {Math.round((inc.campaign_confidence || 0) * 100)}% attribution
              </div>
            </div>
          </div>

          {/* Prediction */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-white mb-3 flex items-center gap-2">
              <Clock size={12} className="text-medium" /> Predicted Next Step
            </h3>
            <div className="text-medium text-sm font-medium">{inc.prediction}</div>
            <div className="text-xs text-slate-400 mt-1">
              {Math.round((inc.prediction_confidence || 0) * 100)}% · Est. 10–30 min
            </div>
            <div className="h-1.5 bg-border rounded-full mt-3">
              <div className="h-1.5 bg-medium rounded-full"
                style={{ width: `${(inc.prediction_confidence || 0) * 100}%` }} />
            </div>
          </div>

          {/* Asset */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-white mb-3">Affected Asset</h3>
            {[
              ['Name',        inc.asset_name],
              ['IP',          inc.asset_ip],
              ['Department',  inc.asset_department],
              ['Criticality', inc.asset_criticality?.toUpperCase()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 border-b border-border/50 last:border-0">
                <span className="text-slate-500 text-xs">{k}</span>
                <span className={`text-xs font-medium
                  ${k === 'Criticality' ? SEV_TEXT[inc.asset_criticality?.toLowerCase()] || 'text-white' : 'text-white'}`}>
                  {v || '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}