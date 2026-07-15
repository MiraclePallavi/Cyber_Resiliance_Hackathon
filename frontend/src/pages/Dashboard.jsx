import { Routes, Route } from 'react-router-dom'
import Sidebar         from '../components/layout/Sidebar'
import Overview        from './Overview'
import Incidents       from './Incidents'
import IncidentDetails from './IncidentDetail'
import Assets          from './Assets'

const Placeholder = ({ name }) => (
  <div className="p-8">
    <h1 className="text-xl font-bold text-white mb-2">{name}</h1>
    <p className="text-slate-400">Coming soon...</p>
  </div>
)

export default function Dashboard() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/"              element={<Overview />} />
          <Route path="/incidents"     element={<Incidents />} />
          <Route path="/incidents/:id" element={<IncidentDetails />} />
          <Route path="/assets"        element={<Assets />} />
          <Route path="/mitre"         element={<Placeholder name="MITRE ATT&CK" />} />
          <Route path="/copilot"       element={<Placeholder name="AI Copilot" />} />
          <Route path="/threatintel"   element={<Placeholder name="Threat Intelligence" />} />
          <Route path="/simulator"     element={<Placeholder name="Attack Replay" />} />
          <Route path="/reports"       element={<Placeholder name="Reports" />} />
          <Route path="*"              element={<Placeholder name="Page Not Found" />} />
        </Routes>
      </main>
    </div>
  )
}