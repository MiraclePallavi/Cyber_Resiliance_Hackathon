import { Routes, Route } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";

import Overview from "./Overview";
import Incidents from "./Incidents";
import IncidentDetails from "./IncidentDetail";
import Assets from "./Assets";
import Mitre from "./Mitre";
import Copilot from "./Copilot";
import Simulator from "./Simulator";
import Reports from "./Reports";

import { SimulationProvider } from "../context/SimulationContext";

const Placeholder = ({ name }) => (
  <div className="p-8">
    <h1 className="text-xl font-bold text-white mb-2">
      {name}
    </h1>

    <p className="text-slate-400">
      Coming soon...
    </p>
  </div>
);

export default function Dashboard() {
  return (
    <SimulationProvider>

      <div className="flex h-screen overflow-hidden">

        <Sidebar />

        <main className="flex-1 overflow-y-auto">

          <Routes>

            <Route path="/" element={<Overview />} />

            <Route
              path="/incidents"
              element={<Incidents />}
            />

            <Route
              path="/incidents/:id"
              element={<IncidentDetails />}
            />

            <Route
              path="/assets"
              element={<Assets />}
            />

            <Route
              path="/mitre"
              element={<Mitre />}
            />

            <Route
              path="/copilot"
              element={<Copilot />}
            />

            <Route
              path="/simulator"
              element={<Simulator />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />

            <Route
              path="/threatintel"
              element={
                <Placeholder name="Threat Intelligence" />
              }
            />

            <Route
              path="*"
              element={
                <Placeholder name="Page Not Found" />
              }
            />

          </Routes>

        </main>

      </div>

    </SimulationProvider>
  );
}