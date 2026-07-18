// import { useQuery } from '@tanstack/react-query'
// import api from '../services/api'
// import { Server, Cpu, Network, Monitor } from 'lucide-react'

// const ICONS = {
//   server:         Server,
//   ot_device:      Cpu,
//   network_device: Network,
//   workstation:    Monitor,
// }

// const STATUS_STYLE = {
//   normal:      'bg-green-500/10 text-green-400 border-green-500/20',
//   at_risk:     'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
//   compromised: 'bg-red-500/10 text-red-400 border-red-500/20',
// }

// const CRIT_TEXT = {
//   critical: 'text-red-400',
//   high:     'text-orange-400',
//   medium:   'text-yellow-400',
//   low:      'text-green-400',
// }

// export default function Assets() {
//   const { data: assets = [], isLoading } = useQuery({
//     queryKey: ['assets'],
//     queryFn: () => api.get('/assets/').then(r => r.data),
//   })

//   if (isLoading) return (
//     <div className="p-6 grid grid-cols-2 gap-4">
//       {[...Array(6)].map((_, i) => (
//         <div key={i} className="h-32 bg-card border border-border rounded-xl animate-pulse" />
//       ))}
//     </div>
//   )

//   return (
//     <div className="p-6 space-y-4">
//       <div>
//         <h1 className="text-xl font-bold text-white">Asset Inventory</h1>
//         <p className="text-slate-400 text-sm">{assets.length} assets monitored</p>
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         {assets.map(asset => {
//           const Icon = ICONS[asset.asset_type] || Server
//           return (
//             <div key={asset.asset_id}
//               className="bg-card border border-border rounded-xl p-4 hover:border-slate-500 transition">
//               <div className="flex items-start justify-between mb-3">
//                 <div className="flex items-center gap-3">
//                   <div className="p-2 bg-background border border-border rounded-lg">
//                     <Icon size={15} className="text-slate-400" />
//                   </div>
//                   <div>
//                     <div className="text-white font-medium text-sm">{asset.name}</div>
//                     <div className="text-slate-500 text-xs font-mono">{asset.ip_address}</div>
//                   </div>
//                 </div>
//                 <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0
//                   ${STATUS_STYLE[asset.status] || ''}`}>
//                   {asset.status?.replace('_', ' ')}
//                 </span>
//               </div>

//               <div className="grid grid-cols-3 gap-2 text-xs">
//                 <div>
//                   <div className="text-slate-500 mb-0.5">Criticality</div>
//                   <div className={`font-semibold uppercase ${CRIT_TEXT[asset.criticality] || 'text-white'}`}>
//                     {asset.criticality}
//                   </div>
//                 </div>
//                 <div>
//                   <div className="text-slate-500 mb-0.5">Department</div>
//                   <div className="text-slate-300">{asset.department}</div>
//                 </div>
//                 <div>
//                   <div className="text-slate-500 mb-0.5">CVEs</div>
//                   <div className={asset.cve_count > 0 ? 'text-red-400 font-bold' : 'text-green-400'}>
//                     {asset.cve_count}
//                   </div>
//                 </div>
//               </div>
//               <div className="mt-2 text-xs text-slate-600">{asset.os}</div>
//             </div>
//           )
//         })}
//       </div>
//     </div>
//   )
// }


import { useQuery } from '@tanstack/react-query'
import api from '../services/api'
import { Server, Cpu, Network, Monitor } from 'lucide-react'

const ICONS = { server: Server, ot_device: Cpu, network_device: Network, workstation: Monitor }

const STATUS_STYLE = {
  normal:      'bg-green-50 text-green-600 border border-green-200',
  at_risk:     'bg-yellow-50 text-yellow-700 border border-yellow-200',
  compromised: 'bg-red-50 text-red-600 border border-red-200',
}

const CRIT_TEXT = {
  critical: 'text-red-600',
  high:     'text-orange-600',
  medium:   'text-yellow-700',
  low:      'text-green-600',
}

export default function Assets() {
  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: () => api.get('/assets/').then(r => r.data),
  })

  if (isLoading) return (
    <div className="p-6 grid grid-cols-2 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-36 bg-card border border-border rounded-2xl animate-pulse" />
      ))}
    </div>
  )

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-primary">Asset Inventory</h1>
        <p className="text-secondary text-sm">{assets.length} assets monitored</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {assets.map(asset => {
          const Icon = ICONS[asset.asset_type] || Server
          return (
            <div key={asset.asset_id}
              className="bg-card border border-border rounded-2xl p-5 shadow-card hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-surface border border-border rounded-xl">
                    <Icon size={15} className="text-secondary" />
                  </div>
                  <div>
                    <div className="text-primary font-semibold text-sm">{asset.name}</div>
                    <div className="text-muted text-xs font-mono">{asset.ip_address}</div>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[asset.status] || ''}`}>
                  {asset.status?.replace('_', ' ')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border text-xs">
                <div>
                  <div className="text-muted mb-1">Criticality</div>
                  <div className={`font-bold uppercase text-xs ${CRIT_TEXT[asset.criticality] || 'text-primary'}`}>
                    {asset.criticality}
                  </div>
                </div>
                <div>
                  <div className="text-muted mb-1">Department</div>
                  <div className="text-secondary font-medium">{asset.department}</div>
                </div>
                <div>
                  <div className="text-muted mb-1">CVEs</div>
                  <div className={`font-bold ${asset.cve_count > 0 ? 'text-critical' : 'text-low'}`}>
                    {asset.cve_count}
                  </div>
                </div>
              </div>
              <div className="mt-2 text-xs text-muted">{asset.os}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}