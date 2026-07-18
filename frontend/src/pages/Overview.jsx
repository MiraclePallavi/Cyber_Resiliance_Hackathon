// // import { useQuery } from '@tanstack/react-query'
// // import { useNavigate } from 'react-router-dom'
// // import api from '../services/api'
// // import { AlertTriangle, Server, Clock, Activity, Shield } from 'lucide-react'
// // import { SEV } from '../constants'

// // function KPI({ label, value, sub, icon: Icon, color, border }) {
// //   return (
// //     <div className={`bg-card border rounded-xl p-5 flex items-center gap-4 ${border}`}>
// //       <div className={`p-3 rounded-xl ${color} opacity-80`}>
// //         <Icon size={18} className={color} />
// //       </div>
// //       <div>
// //         <div className="text-2xl font-bold text-white">{value ?? '—'}</div>
// //         <div className="text-xs text-slate-400 mt-0.5">{label}</div>
// //         {sub && <div className="text-xs text-slate-600">{sub}</div>}
// //       </div>
// //     </div>
// //   )
// // }

// // export default function Overview() {
// //   const navigate = useNavigate()

// //   const { data: dash, isLoading } = useQuery({
// //     queryKey: ['dashboard'],
// //     queryFn: () => api.get('/dashboard/').then(r => r.data),
// //     refetchInterval: 20000,
// //   })

// //   const { data: incidents = [] } = useQuery({
// //     queryKey: ['incidents'],
// //     queryFn: () => api.get('/incidents/').then(r => r.data),
// //     refetchInterval: 20000,
// //   })

// //   if (isLoading) return (
// //     <div className="p-6 space-y-4">
// //       <div className="grid grid-cols-4 gap-4">
// //         {[...Array(4)].map((_, i) => (
// //           <div key={i} className="h-24 bg-card border border-border rounded-xl animate-pulse" />
// //         ))}
// //       </div>
// //       {[...Array(3)].map((_, i) => (
// //         <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />
// //       ))}
// //     </div>
// //   )

// //   const isHigh = dash?.threat_level === 'HIGH'

// //   return (
// //     <div className="p-6 space-y-6">

// //       {/* Header */}
// //       <div className="flex items-center justify-between">
// //         <div>
// //           <h1 className="text-xl font-bold text-white">Security Overview</h1>
// //           <p className="text-slate-400 text-sm">
// //             Live SOC Dashboard · {new Date().toLocaleString()}
// //           </p>
// //         </div>
// //         <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border
// //           ${isHigh ? 'bg-critical/5 border-critical/30' : 'bg-medium/5 border-medium/30'}`}>
// //           <div className={`w-2 h-2 rounded-full animate-pulse
// //             ${isHigh ? 'bg-critical' : 'bg-medium'}`} />
// //           <span className={`text-sm font-bold
// //             ${isHigh ? 'text-critical' : 'text-medium'}`}>
// //             THREAT: {dash?.threat_level}
// //           </span>
// //         </div>
// //       </div>

// //       {/* KPI Cards */}
// //       <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
// //         <KPI label="Active Incidents"   value={dash?.active_incidents}            icon={AlertTriangle} color="text-critical" border="border-critical/20" />
// //         <KPI label="Critical Assets"    value={dash?.critical_assets_compromised} sub="compromised" icon={Server} color="text-high" border="border-high/20" />
// //         <KPI label="Avg Detection Time" value={dash?.avg_detection_time}          icon={Clock}        color="text-info"     border="border-border" />
// //         <KPI label="System Health"      value={`${dash?.system_health}%`}         icon={Activity}     color="text-low"      border="border-low/20" />
// //       </div>

// //       {/* Severity summary */}
// //       <div className="grid grid-cols-3 gap-3">
// //         {[
// //           { label: 'Critical', val: dash?.critical_count, c: 'text-critical bg-critical/5 border-critical/20' },
// //           { label: 'High',     val: dash?.high_count,     c: 'text-high bg-high/5 border-high/20'             },
// //           { label: 'Medium',   val: dash?.medium_count,   c: 'text-medium bg-medium/5 border-medium/20'       },
// //         ].map(({ label, val, c }) => (
// //           <div key={label} className={`border rounded-xl p-4 text-center ${c}`}>
// //             <div className="text-3xl font-bold">{val ?? 0}</div>
// //             <div className="text-xs mt-1 opacity-80">{label} Severity</div>
// //           </div>
// //         ))}
// //       </div>

// //       {/* Live feed */}
// //       <div className="bg-card border border-border rounded-xl overflow-hidden">
// //         <div className="px-5 py-4 border-b border-border flex items-center justify-between">
// //           <h2 className="text-sm font-semibold text-white flex items-center gap-2">
// //             <Shield size={13} className="text-info" /> Live Incident Feed
// //           </h2>
// //           <span className="text-xs text-slate-500">Click any row to investigate</span>
// //         </div>
// //         <div className="divide-y divide-border">
// //           {incidents.map(inc => (
// //             <div
// //               key={inc.incident_id}
// //               onClick={() => navigate(`/incidents/${inc.incident_id}`)}
// //               className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 cursor-pointer transition"
// //             >
// //               <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 border
// //                 ${SEV[inc.severity]?.bg} ${SEV[inc.severity]?.text} ${SEV[inc.severity]?.border}`}>
// //                 {inc.severity?.toUpperCase()}
// //               </span>
// //               <span className="text-white text-sm flex-1 truncate">{inc.title}</span>
// //               <span className="text-slate-500 text-xs font-mono shrink-0">{inc.incident_id}</span>
// //               <span className="text-slate-400 text-xs shrink-0">
// //                 {Math.round((inc.confidence || 0) * 100)}% confidence
// //               </span>
// //               <span className="text-slate-600 text-xs shrink-0">
// //                 {new Date(inc.created_at).toLocaleTimeString()}
// //               </span>
// //             </div>
// //           ))}
// //         </div>
// //       </div>

// //     </div>
// //   )
// // }



// import { useQuery } from '@tanstack/react-query'
// import { useNavigate } from 'react-router-dom'
// import api from '../services/api'
// import { AlertTriangle, Server, Clock, Activity, Shield } from 'lucide-react'
// import { SEV } from '../constants'

// function KPI({ label, value, sub, icon: Icon, color, border }) {
//   return (
//     <div className={`bg-card border rounded-xl p-5 flex items-center gap-4 ${border}`}>
//       <div className={`p-3 rounded-xl ${color} opacity-80`}>
//         <Icon size={18} className={color} />
//       </div>
//       <div>
//         <div className="text-2xl font-bold text-white">{value ?? '—'}</div>
//         <div className="text-xs text-slate-400 mt-0.5">{label}</div>
//         {sub && <div className="text-xs text-slate-600">{sub}</div>}
//       </div>
//     </div>
//   )
// }

// export default function Overview() {
//   const navigate = useNavigate()

//   const { data: dash, isLoading } = useQuery({
//     queryKey: ['dashboard'],
//     queryFn: () => api.get('/dashboard/').then(r => r.data),
//     refetchInterval: 20000,
//   })

//   const { data: incidents = [] } = useQuery({
//     queryKey: ['incidents'],
//     queryFn: () => api.get('/incidents/').then(r => r.data),
//     refetchInterval: 20000,
//   })

//   if (isLoading) return (
//     <div className="p-6 space-y-4">
//       <div className="grid grid-cols-4 gap-4">
//         {[...Array(4)].map((_, i) => (
//           <div key={i} className="h-24 bg-card border border-border rounded-xl animate-pulse" />
//         ))}
//       </div>
//       {[...Array(3)].map((_, i) => (
//         <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />
//       ))}
//     </div>
//   )

//   const isHigh = dash?.threat_level === 'HIGH'

//   return (
//     <div className="p-6 space-y-6">

//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-xl font-bold text-white">Security Overview</h1>
//           <p className="text-slate-400 text-sm">
//             Live SOC Dashboard · {new Date().toLocaleString()}
//           </p>
//         </div>
//         <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border
//           ${isHigh ? 'bg-critical/5 border-critical/30' : 'bg-medium/5 border-medium/30'}`}>
//           <div className={`w-2 h-2 rounded-full animate-pulse
//             ${isHigh ? 'bg-critical' : 'bg-medium'}`} />
//           <span className={`text-sm font-bold
//             ${isHigh ? 'text-critical' : 'text-medium'}`}>
//             THREAT: {dash?.threat_level}
//           </span>
//         </div>
//       </div>

//       {/* KPI Cards */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//         <KPI label="Active Incidents"   value={dash?.active_incidents}            icon={AlertTriangle} color="text-critical" border="border-critical/20" />
//         <KPI label="Critical Assets"    value={dash?.critical_assets_compromised} sub="compromised" icon={Server} color="text-high" border="border-high/20" />
//         <KPI label="Avg Detection Time" value={dash?.avg_detection_time}          icon={Clock}        color="text-info"     border="border-border" />
//         <KPI label="System Health"      value={`${dash?.system_health}%`}         icon={Activity}     color="text-low"      border="border-low/20" />
//       </div>

//       {/* Severity summary */}
//       <div className="grid grid-cols-3 gap-3">
//         {[
//           { label: 'Critical', val: dash?.critical_count, c: 'text-critical bg-critical/5 border-critical/20' },
//           { label: 'High',     val: dash?.high_count,     c: 'text-high bg-high/5 border-high/20'             },
//           { label: 'Medium',   val: dash?.medium_count,   c: 'text-medium bg-medium/5 border-medium/20'       },
//         ].map(({ label, val, c }) => (
//           <div key={label} className={`border rounded-xl p-4 text-center ${c}`}>
//             <div className="text-3xl font-bold">{val ?? 0}</div>
//             <div className="text-xs mt-1 opacity-80">{label} Severity</div>
//           </div>
//         ))}
//       </div>

//       {/* Live feed */}
//       <div className="bg-card border border-border rounded-xl overflow-hidden">
//         <div className="px-5 py-4 border-b border-border flex items-center justify-between">
//           <h2 className="text-sm font-semibold text-white flex items-center gap-2">
//             <Shield size={13} className="text-info" /> Live Incident Feed
//           </h2>
//           <span className="text-xs text-slate-500">Click any row to investigate</span>
//         </div>
//         <div className="divide-y divide-border">
//           {incidents.map(inc => (
//             <div
//               key={inc.incident_id}
//               onClick={() => navigate(`/incidents/${inc.incident_id}`)}
//               className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 cursor-pointer transition"
//             >
//               <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 border
//                 ${SEV[inc.severity?.toLowerCase()]?.bg} ${SEV[inc.severity?.toLowerCase()]?.text} ${SEV[inc.severity?.toLowerCase()]?.border}`}>
//                 {inc.severity?.toUpperCase()}
//               </span>
//               <span className="text-white text-sm flex-1 truncate">{inc.title}</span>
//               <span className="text-slate-500 text-xs font-mono shrink-0">{inc.incident_id}</span>
//               <span className="text-slate-400 text-xs shrink-0">
//                 {Math.round((inc.confidence || 0) * 100)}% confidence
//               </span>
//               <span className="text-slate-600 text-xs shrink-0">
//                 {new Date(inc.created_at).toLocaleTimeString()}
//               </span>
//             </div>
//           ))}
//         </div>
//       </div>

//     </div>
//   )
// }


import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { AlertTriangle, Server, Clock, Activity, Shield, TrendingUp } from 'lucide-react'

const SEV_BADGE = {
  critical: 'bg-red-50 text-red-600 border border-red-200',
  high:     'bg-orange-50 text-orange-600 border border-orange-200',
  medium:   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  low:      'bg-green-50 text-green-600 border border-green-200',
}

function KPI({ label, value, sub, icon: Icon, iconBg, iconColor, trend }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-card">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <Icon size={16} className={iconColor} />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
            <TrendingUp size={10} />
            {trend}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-primary">{value ?? '—'}</div>
      <div className="text-xs text-secondary mt-0.5">{label}</div>
      {sub && <div className="text-xs text-muted mt-0.5">{sub}</div>}
    </div>
  )
}

export default function Overview() {
  const navigate = useNavigate()

  const { data: dash, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => api.get('/dashboard/').then(r => r.data),
    refetchInterval: 20000,
  })

  const { data: incidents = [] } = useQuery({
    queryKey: ['incidents'],
    queryFn:  () => api.get('/incidents/').then(r => r.data),
    refetchInterval: 20000,
  })

  if (isLoading) return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-card border border-border rounded-2xl animate-pulse" />
        ))}
      </div>
    </div>
  )

  const isHigh = dash?.threat_level === 'HIGH'

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-primary">Security Overview</h1>
          <p className="text-secondary text-sm mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${
          isHigh
            ? 'bg-red-50 text-red-600 border-red-200'
            : 'bg-yellow-50 text-yellow-700 border-yellow-200'
        }`}>
          <div className={`w-2 h-2 rounded-full animate-pulse ${isHigh ? 'bg-red-500' : 'bg-yellow-500'}`} />
          Threat: {dash?.threat_level}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Active Incidents"   value={dash?.active_incidents}
          icon={AlertTriangle} iconBg="bg-red-50"    iconColor="text-critical" />
        <KPI label="Critical Assets"    value={dash?.critical_assets_compromised} sub="compromised"
          icon={Server}        iconBg="bg-orange-50" iconColor="text-high" />
        <KPI label="Avg Detection"      value={dash?.avg_detection_time}
          icon={Clock}         iconBg="bg-blue-50"   iconColor="text-info"  trend="↓ 12%" />
        <KPI label="System Health"      value={`${dash?.system_health}%`}
          icon={Activity}      iconBg="bg-green-50"  iconColor="text-low"   trend="Stable" />
      </div>

      {/* Severity summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label:'Critical', val: dash?.critical_count, bg:'bg-red-50',    text:'text-red-600',    border:'border-red-100'    },
          { label:'High',     val: dash?.high_count,     bg:'bg-orange-50', text:'text-orange-600', border:'border-orange-100' },
          { label:'Medium',   val: dash?.medium_count,   bg:'bg-yellow-50', text:'text-yellow-700', border:'border-yellow-100' },
        ].map(({ label, val, bg, text, border }) => (
          <div key={label} className={`${bg} border ${border} rounded-2xl p-5 text-center`}>
            <div className={`text-3xl font-bold ${text}`}>{val ?? 0}</div>
            <div className={`text-xs mt-1 ${text} opacity-70`}>{label} Severity</div>
          </div>
        ))}
      </div>

      {/* Live incident feed */}
      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-primary flex items-center gap-2">
            <Shield size={14} className="text-info" />
            Live Incident Feed
          </h2>
          <span className="text-xs text-muted">Click to investigate</span>
        </div>
        <div className="divide-y divide-border">
          {incidents.map(inc => (
            <div
              key={inc.incident_id}
              onClick={() => navigate(`/incidents/${inc.incident_id}`)}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface cursor-pointer transition"
            >
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${SEV_BADGE[inc.severity?.toLowerCase()] || SEV_BADGE.medium}`}>
                {inc.severity?.toUpperCase()}
              </span>
              <span className="text-primary text-sm flex-1 truncate font-medium">{inc.title}</span>
              <span className="text-muted text-xs font-mono shrink-0">{inc.incident_id}</span>
              <span className="text-secondary text-xs shrink-0">
                {Math.round((inc.confidence || 0) * 100)}% confidence
              </span>
              <span className="text-muted text-xs shrink-0">
                {new Date(inc.created_at).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}