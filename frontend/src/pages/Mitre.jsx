import { useQuery } from '@tanstack/react-query'
import api from '../services/api'

const TACTICS = [
  { id: 'reconnaissance',       label: 'Recon'          },
  { id: 'resource-development', label: 'Resource Dev'   },
  { id: 'initial-access',       label: 'Initial Access' },
  { id: 'execution',            label: 'Execution'      },
  { id: 'persistence',          label: 'Persistence'    },
  { id: 'privilege-escalation', label: 'Priv Esc'       },
  { id: 'defense-evasion',      label: 'Def Evasion'    },
  { id: 'credential-access',    label: 'Cred Access'    },
  { id: 'discovery',            label: 'Discovery'      },
  { id: 'lateral-movement',     label: 'Lateral Move'   },
  { id: 'collection',           label: 'Collection'     },
  { id: 'command-and-control',  label: 'C2'             },
  { id: 'exfiltration',         label: 'Exfiltration'   },
  { id: 'impact',               label: 'Impact'         },
]

const TMAP = {
  'T1059': 'execution',          'T1059.001': 'execution',
  'T1003': 'credential-access',  'T1003.001': 'credential-access',
  'T1078': 'initial-access',     'T1021': 'lateral-movement',
  'T1486': 'impact',             'T1083': 'discovery',
  'T1057': 'discovery',          'T1071': 'command-and-control',
  'T1547': 'persistence',        'T1048': 'exfiltration',
  'T1005': 'collection',         'T1110': 'credential-access',
  'T1550': 'lateral-movement',   'T0855': 'impact',
  'T0840': 'discovery',
}

const CHIP = {
  critical: 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100',
  high:     'bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100',
  medium:   'bg-yellow-50 text-yellow-700 border border-yellow-200 hover:bg-yellow-100',
}

const LEGEND = {
  critical: 'bg-red-50 text-red-600 border-red-200',
  high:     'bg-orange-50 text-orange-600 border-orange-200',
  medium:   'bg-yellow-50 text-yellow-700 border-yellow-200',
}

const DEFAULT_OBSERVED = {
  'T1059': 'critical', 'T1003': 'critical', 'T1078': 'high',
  'T1021': 'high', 'T1486': 'critical', 'T1083': 'medium',
  'T1057': 'medium', 'T0855': 'high',
}

export default function Mitre() {
  const { data: incidents = [] } = useQuery({
    queryKey: ['incidents'],
    queryFn: () => api.get('/incidents/').then(r => r.data),
  })

  const observed = { ...DEFAULT_OBSERVED }
  incidents.forEach(inc =>
    inc.mitre_techniques?.forEach(t => { observed[t] = inc.severity?.toLowerCase() || 'medium' })
  )

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-primary">MITRE ATT&CK Coverage</h1>
        <p className="text-secondary text-sm mt-0.5">
          {Object.keys(observed).length} techniques · {incidents.length} active incidents
        </p>
      </div>

      {/* Legend */}
      <div className="flex gap-3 text-xs">
        {Object.entries(LEGEND).map(([sev, cls]) => (
          <div key={sev} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded border ${cls}`} />
            <span className="text-secondary capitalize">{sev}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded border border-border bg-surface" />
          <span className="text-muted">Not observed</span>
        </div>
      </div>

      {/* Matrix */}
      <div className="overflow-x-auto pb-3">
        <div className="flex gap-2 min-w-max">
          {TACTICS.map(tac => {
            const techs = Object.entries(observed).filter(([tid]) => TMAP[tid] === tac.id)
            return (
              <div key={tac.id} className="w-28 shrink-0">
                <div className="rounded-t-xl px-2 py-2 text-center border border-border"
                  style={{ background: '#1f1f1f' }}>
                  <span className="text-white text-xs font-medium block leading-tight">{tac.label}</span>
                </div>
                <div className="bg-card border border-border border-t-0 rounded-b-xl p-2 space-y-1.5 min-h-40">
                  {techs.map(([tid, sev]) => (
                    <a key={tid}
                      href={`https://attack.mitre.org/techniques/${tid.replace('.', '/')}`}
                      target="_blank" rel="noopener noreferrer"
                      className={`block text-center text-xs font-mono px-1 py-1.5 rounded-lg border transition ${CHIP[sev] || ''}`}>
                      {tid}
                    </a>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-card">
        <h2 className="text-sm font-semibold text-primary mb-4">Observed Techniques Summary</h2>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(observed).map(([tid, sev]) => (
            <div key={tid} className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border">
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${CHIP[sev] || 'text-secondary border-border'}`}>
                {tid}
              </span>
              <span className={`text-xs font-semibold capitalize ${
                sev === 'critical' ? 'text-red-600' :
                sev === 'high'     ? 'text-orange-600' : 'text-yellow-700'
              }`}>{sev}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}