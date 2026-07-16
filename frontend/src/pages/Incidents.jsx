// 



import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { ChevronRight } from 'lucide-react'

const SEV = {
  critical: 'bg-red-500/10 text-red-400 border border-red-500/20',
  high:     'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  medium:   'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  low:      'bg-green-500/10 text-green-400 border border-green-500/20',
}

const STATUS = {
  open:          'bg-red-500/10 text-red-400',
  investigating: 'bg-blue-500/10 text-blue-400',
  resolved:      'bg-green-500/10 text-green-400',
}

export default function Incidents() {
  const navigate = useNavigate()

  const { data: incidents = [], isLoading } = useQuery({
    queryKey: ['incidents'],
    queryFn: () => api.get('/incidents/').then(r => r.data),
    refetchInterval: 20000,
  })

  if (isLoading) return (
    <div className="p-6 space-y-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />
      ))}
    </div>
  )

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Incident Management</h1>
        <p className="text-slate-400 text-sm">{incidents.length} active incidents</p>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-slate-500 text-xs uppercase">
              {['ID','Title','Severity','Status','Asset','Confidence','Campaign','Time',''].map(h => (
                <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {incidents.map(inc => (
              <tr key={inc.incident_id}
                onClick={() => navigate(`/incidents/${inc.incident_id}`)}
                className="border-b border-border/50 hover:bg-white/5 cursor-pointer transition">
                <td className="px-4 py-3 font-mono text-xs text-slate-400">{inc.incident_id}</td>
                <td className="px-4 py-3 text-white max-w-xs">
                  <span className="block truncate">{inc.title}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${SEV[inc.severity?.toLowerCase()] || ''}`}>
                    {inc.severity?.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS[inc.status?.toLowerCase()] || ''}`}>
                    {inc.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-300 text-xs">{inc.asset_name}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-border rounded-full">
                      <div className="h-1.5 bg-info rounded-full"
                        style={{ width: `${(inc.confidence || 0) * 100}%` }} />
                    </div>
                    <span className="text-slate-400 text-xs">
                      {Math.round((inc.confidence || 0) * 100)}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">{inc.campaign || '—'}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  {new Date(inc.created_at).toLocaleTimeString()}
                </td>
                <td className="px-4 py-3">
                  <ChevronRight size={14} className="text-slate-600" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}