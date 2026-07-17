import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import {
  FileText, Download, RefreshCw,
  AlertTriangle, Shield, Target,
  Clock, Activity, ChevronRight
} from 'lucide-react'

const INCIDENTS = [
  { id: 'INC-101', severity: 'critical' },
  { id: 'INC-102', severity: 'critical' },
  { id: 'INC-103', severity: 'high'     },
]

const SEV_STYLE = {
  critical: 'text-red-400 bg-red-500/10 border-red-500/20',
  high:     'text-orange-400 bg-orange-500/10 border-orange-500/20',
  medium:   'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
}

// Parse markdown into sections for professional rendering
function parseMarkdown(md) {
  if (!md) return []
  const sections = []
  let current = null
  for (const line of md.split('\n')) {
    if (line.startsWith('# ')) {
      if (current) sections.push(current)
      current = { type: 'h1', title: line.replace('# ',''), content: [] }
    } else if (line.startsWith('## ')) {
      if (current) sections.push(current)
      current = { type: 'h2', title: line.replace('## ',''), content: [] }
    } else if (line.startsWith('### ')) {
      if (current) sections.push(current)
      current = { type: 'h3', title: line.replace('### ',''), content: [] }
    } else {
      if (current) current.content.push(line)
      else current = { type: 'text', title: '', content: [line] }
    }
  }
  if (current) sections.push(current)
  return sections
}

function TableRow({ line }) {
  if (!line.startsWith('|')) return null
  const cells = line.split('|').filter(c => c.trim() && !c.match(/^-+$/))
  if (cells.length === 0) return null
  return (
    <tr className="border-b border-border/50">
      {cells.map((cell, i) => (
        <td key={i} className={`px-4 py-2.5 text-xs ${i === 0 ? 'text-slate-400 font-medium w-48' : 'text-white'}`}>
          {cell.trim()}
        </td>
      ))}
    </tr>
  )
}

function ReportSection({ section }) {
  const lines = section.content.filter(l => l.trim())
  const tableLines = lines.filter(l => l.startsWith('|'))
  const textLines  = lines.filter(l => !l.startsWith('|') && l !== '---')

  return (
    <div className="mb-6">
      {section.type === 'h2' && (
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
          <div className="w-1 h-4 bg-info rounded-full" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            {section.title}
          </h2>
        </div>
      )}
      {section.type === 'h3' && (
        <h3 className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
          <ChevronRight size={12} className="text-info" />
          {section.title}
        </h3>
      )}

      {tableLines.length > 0 && (
        <div className="bg-background border border-border rounded-lg overflow-hidden mb-3">
          <table className="w-full">
            <tbody>
              {tableLines.map((line, i) => (
                <TableRow key={i} line={line} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {textLines.map((line, i) => {
        if (line.startsWith('- `')) {
          const tech = line.replace('- `','').replace('`','').trim()
          return (
            <span key={i} className="inline-block mr-2 mb-2 text-xs font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-1 rounded">
              {tech}
            </span>
          )
        }
        if (line.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2 mb-1.5">
              <div className="w-1 h-1 rounded-full bg-slate-500 mt-1.5 shrink-0" />
              <p className="text-xs text-slate-300 leading-relaxed">{line.replace('- ','')}</p>
            </div>
          )
        }
        if (line.startsWith('**') && line.includes(':')) {
          const [label, ...rest] = line.replace(/\*\*/g,'').split(':')
          return (
            <div key={i} className="flex gap-2 mb-1">
              <span className="text-xs text-slate-500 shrink-0">{label}:</span>
              <span className="text-xs text-white">{rest.join(':').trim()}</span>
            </div>
          )
        }
        if (line.trim()) {
          return (
            <p key={i} className="text-xs text-slate-300 leading-relaxed mb-2">
              {line}
            </p>
          )
        }
        return null
      })}
    </div>
  )
}

export default function Reports() {
  const [selected, setSelected] = useState('INC-101')
  const qc = useQueryClient()

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['report', selected],
    queryFn: () => api.get(`/reports/${selected}`).then(r => r.data),
    enabled: !!selected,
    staleTime: 0,
    gcTime: 0,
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

  const sections = parseMarkdown(data?.markdown)

  // Extract key fields from report for header
  const severity = data?.markdown?.match(/Severity.*?\|\s*(\w+)/)?.[1] || ''
  const status   = data?.markdown?.match(/Status.*?\|\s*(\w+)/)?.[1]   || ''
  const confidence = data?.markdown?.match(/AI Confidence.*?\|\s*(\d+)/)?.[1] || ''

  return (
    <div className="p-6 space-y-5 max-w-5xl">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-info" />
            Incident Reports
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            AI-generated investigation reports with full audit trail
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => {
  qc.removeQueries(['report', selected])
  refetch()
}} disabled={isFetching}
            className="flex items-center gap-2 bg-card border border-border text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm transition disabled:opacity-40">
            <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
            Regenerate
          </button>
          {data && (
            <button onClick={download}
              className="flex items-center gap-2 bg-info hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm transition">
              <Download size={13} /> Download .md
            </button>
          )}
        </div>
      </div>

      {/* Incident selector tabs */}
      <div className="flex gap-2">
        {INCIDENTS.map(({ id, severity: sev }) => (
          <button key={id} onClick={() => setSelected(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono transition border ${
              selected === id
                ? 'bg-info text-white border-info'
                : 'bg-card border-border text-slate-400 hover:text-white hover:border-slate-500'
            }`}>
            {selected === id && (
              <div className={`w-1.5 h-1.5 rounded-full ${
                sev === 'critical' ? 'bg-red-400' : 'bg-orange-400'
              }`} />
            )}
            {id}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className={`h-${i === 0 ? 16 : 8} bg-card border border-border rounded-xl animate-pulse`} />
          ))}
        </div>
      )}

      {/* Report */}
      {data && !isLoading && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">

          {/* Report header banner */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-border px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={16} className="text-info" />
                  <span className="text-white font-bold text-base">SentinelAI Incident Report</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs text-slate-400">{data.incident_id}</span>
                  {severity && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${SEV_STYLE[severity.toLowerCase()] || SEV_STYLE.medium}`}>
                      {severity.toUpperCase()}
                    </span>
                  )}
                  {status && (
                    <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                      {status}
                    </span>
                  )}
                  {confidence && (
                    <span className="text-xs text-slate-400">
                      AI Confidence: <span className="text-white font-semibold">{confidence}%</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Generated</div>
                <div className="text-xs text-slate-300 font-mono">
                  {new Date(data.generated_at).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-4 border-b border-border">
            {[
              { icon: AlertTriangle, label: 'Incident',  value: data.incident_id, color: 'text-critical' },
              { icon: Target,        label: 'Techniques', value: data.markdown?.match(/`T\d+`/g)?.length || 0, color: 'text-orange-400' },
              { icon: Activity,      label: 'Audit Steps', value: data.markdown?.match(/Step \d+/g)?.length || 0, color: 'text-info' },
              { icon: Clock,         label: 'Report Time', value: new Date(data.generated_at).toLocaleTimeString(), color: 'text-low' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3 border-r border-border last:border-0">
                <Icon size={14} className={color} />
                <div>
                  <div className="text-xs text-slate-500">{label}</div>
                  <div className={`text-sm font-semibold ${color}`}>{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Report body */}
          <div className="p-6">
            {sections.map((section, i) => (
              <ReportSection key={i} section={section} />
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-border px-6 py-3 flex items-center justify-between bg-background/50">
            <span className="text-xs text-slate-600">
              SentinelAI v1.0 · AI-Driven Cyber Resilience Platform
            </span>
            <span className="text-xs text-slate-600 font-mono">
              {data.incident_id} · CONFIDENTIAL
            </span>
          </div>
        </div>
      )}
    </div>
  )
}