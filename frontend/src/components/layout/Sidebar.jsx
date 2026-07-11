import { NavLink, useNavigate } from 'react-router-dom'
import {
  Shield, Activity, AlertTriangle, Map,
  Brain, Server, FileText, Zap, Globe, LogOut
} from 'lucide-react'

const NAV = [
  { to: '/',            icon: Activity,      label: 'Overview'      },
  { to: '/incidents',   icon: AlertTriangle, label: 'Incidents'     },
  { to: '/mitre',       icon: Map,           label: 'MITRE ATT&CK'  },
  { to: '/copilot',     icon: Brain,         label: 'AI Copilot'    },
  { to: '/assets',      icon: Server,        label: 'Assets'        },
  { to: '/threatintel', icon: Globe,         label: 'Threat Intel'  },
  { to: '/simulator',   icon: Zap,           label: 'Attack Replay' },
  { to: '/reports',     icon: FileText,      label: 'Reports'       },
]

export default function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside className="w-56 bg-card border-r border-border flex flex-col h-full shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-border">
        <div className="p-1.5 bg-info/10 border border-info/20 rounded-lg">
          <Shield size={18} className="text-info" />
        </div>
        <div>
          <div className="text-white font-bold text-sm leading-none">SentinelAI</div>
          <div className="text-slate-500 text-xs mt-0.5">Cyber Defense Copilot</div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-info/10 text-info border border-info/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={14} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Sign out */}
      <div className="px-2 py-3 border-t border-border">
        <button
          onClick={() => {
            localStorage.removeItem('token')
            navigate('/login')
          }}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}