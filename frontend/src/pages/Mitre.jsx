import { useQuery } from '@tanstack/react-query'
import api from '../services/api'

// 14 ATT&CK Tactics in kill chain order
const TACTICS = [
  { id: 'reconnaissance',       label: 'Recon' },
  { id: 'resource-development', label: 'Resource Dev' },
  { id: 'initial-access',       label: 'Initial Access' },
  { id: 'execution',            label: 'Execution' },
  { id: 'persistence',          label: 'Persistence' },
  { id: 'privilege-escalation', label: 'Priv Esc' },
  { id: 'defense-evasion',      label: 'Defense Evasion' },
  { id: 'credential-access',    label: 'Cred Access' },
  { id: 'discovery',            label: 'Discovery' },
  { id: 'lateral-movement',     label: 'Lateral Move' },
  { id: 'collection',           label: 'Collection' },
  { id: 'command-and-control',  label: 'C2' },
  { id: 'exfiltration',         label: 'Exfiltration' },
  { id: 'impact',               label: 'Impact' },
]

// Techniques observed across all active incidents
const OBSERVED = {
  'T1059': 'critical',  // powershell
  'T1003': 'critical',  // credential dumping
  'T1078': 'high',      // valid accounts
  'T1021': 'high',      // remote services
  'T1486': 'critical',  // data encryption
  'T1083': 'medium',    // file discovery
  'T1057': 'medium',    // process discovery
  'T0855': 'high',      // OT technique
}

const OBS_STYLE = {
  critical: 'bg-red-500/30 border border-red-500/50 text-red-300',
  high:     'bg-orange-500/20 border border-orange-500/40 text-orange-300',
  medium:   'bg-yellow-500/10 border border-yellow-500/30 text-yellow-300',
}

export default function Mitre() {
  const { data: incidents = [] } = useQuery({
    queryKey: ['incidents'],
    queryFn: () => api.get('/incidents/').then(r => r.data),
  })

  // Collect all techniques from all incidents
  const allTechniques = {}
  incidents.forEach(inc => {
    inc.mitre_techniques?.forEach(t => {
      allTechniques[t] = inc.severity
    })
  })
  const observed = { ...OBSERVED, ...allTechniques }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">MITRE ATT&CK Coverage</h1>
        <p className="text-slate-400 text-sm">
          {Object.keys(observed).length} techniques observed across {incidents.length} active incidents
        </p>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs">
        {Object.entries(OBS_STYLE).map(([sev, cls]) => (
          <div key={sev} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${cls}`} />
            <span className="text-slate-400 capitalize">{sev}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-card border border-border" />
          <span className="text-slate-400">Not observed</span>
        </div>
      </div>

      {/* Tactic columns */}
      <div className="overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {TACTICS.map(tactic => (
            <div key={tactic.id} className="w-28 shrink-0">
              <div className="bg-info/10 border border-info/20 rounded-t-lg px-2 py-2 text-center">
                <span className="text-info text-xs font-semibold">{tactic.label}</span>
              </div>
              <div className="bg-card border border-border border-t-0 rounded-b-lg p-2 space-y-1 min-h-48">
                {Object.entries(observed)
                  .filter(([tid]) => {
                    // Map technique IDs to tactics (simplified — expand as needed)
                    const tacticMap = {
                      'T1059': 'execution', 'T1003': 'credential-access',
                      'T1078': 'initial-access', 'T1021': 'lateral-movement',
                      'T1486': 'impact', 'T1083': 'discovery',
                      'T1057': 'discovery', 'T1547': 'persistence',
                      'T1071': 'command-and-control', 'T1048': 'exfiltration',
                      'T1005': 'collection', 'T1110': 'credential-access',
                      'T1550': 'lateral-movement', 'T0855': 'impact',
                      'T0840': 'impact',
                    }
                    return tacticMap[tid] === tactic.id
                  })
                  .map(([tid, sev]) => (
                    <a key={tid}
                      href={`https://attack.mitre.org/techniques/${tid}`}
                      target="_blank" rel="noopener noreferrer"
                      className={`block text-center text-xs font-mono px-1 py-1 rounded cursor-pointer 
                        hover:opacity-80 transition ${OBS_STYLE[sev] || ''}`}>
                      {tid}
                    </a>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active techniques summary */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Observed Techniques Summary</h2>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(observed).map(([tid, sev]) => (
            <div key={tid}
              className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
              <span className={`text-xs font-mono font-bold px-2 py-1 rounded
                ${sev === 'critical' ? 'bg-red-500/10 text-red-400' :
                  sev === 'high' ? 'bg-orange-500/10 text-orange-400' :
                  'bg-yellow-500/10 text-yellow-400'}`}>
                {tid}
              </span>
              <span className={`text-xs uppercase font-semibold
                ${sev === 'critical' ? 'text-red-400' :
                  sev === 'high' ? 'text-orange-400' : 'text-yellow-400'}`}>
                {sev}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}