import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../services/api'
import { FileText, Download, RefreshCw } from 'lucide-react'

const INCIDENTS = ['INC-101', 'INC-102', 'INC-103']

export default function Reports() {
  const [selected, setSelected] = useState('INC-101')

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['report', selected],
    queryFn: () => api.get(`/reports/${selected}`).then(r => r.data),
    enabled: !!selected,
  })

  const download = () => {
    if (!data) return
    const blob = new Blob([data.markdown], { type: 'text/markdown' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `sentinelai-report-${selected}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5 max-w-4xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-info" /> Incident Reports
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            AI-generated investigation reports with full audit trail
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 bg-card border border-border text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm transition disabled:opacity-40"
          >
            <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
            Regenerate
          </button>
          {data && (
            <button
              onClick={download}
              className="flex items-center gap-2 bg-card border border-border text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm transition"
            >
              <Download size={13} /> Download .md
            </button>
          )}
        </div>
      </div>

      {/* Incident tabs */}
      <div className="flex gap-2">
        {INCIDENTS.map(id => (
          <button
            key={id}
            onClick={() => setSelected(id)}
            className={`px-4 py-2 rounded-lg text-sm font-mono transition ${
              selected === id
                ? 'bg-info text-white'
                : 'bg-card border border-border text-slate-400 hover:text-white'
            }`}
          >
            {id}
          </button>
        ))}
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-8 bg-card border border-border rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {/* Report content */}
      {data && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono">
              Generated: {new Date(data.generated_at).toLocaleString()}
            </span>
            <span className="text-xs text-slate-600">{data.incident_id}</span>
          </div>
          <pre className="p-6 text-slate-300 text-xs leading-relaxed whitespace-pre-wrap font-mono overflow-x-auto max-h-screen">
            {data.markdown}
          </pre>
        </div>
      )}
    </div>
  )
}