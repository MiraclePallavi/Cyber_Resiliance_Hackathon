import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import api from "../services/api";
import { useSimulation } from "../context/SimulationContext";

const SEV = {
  critical: "bg-red-50 text-red-600 border border-red-200",
  high: "bg-orange-50 text-orange-600 border border-orange-200",
  medium: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  low: "bg-green-50 text-green-600 border border-green-200",
};

const STATUS = {
  open: "bg-red-50 text-red-600",
  investigating: "bg-blue-50 text-blue-600",
  resolved: "bg-green-50 text-green-600",
};

export default function Incidents() {
  const navigate = useNavigate();
  const sim = useSimulation();

  const { data: incidents = [], isLoading } = useQuery({
    queryKey: ["incidents"],
    queryFn: () => api.get("/incidents/").then((r) => r.data),
    refetchInterval: 20000,
  });

  const simulatedIncident =
    sim.running && sim.currentAttack
      ? {
          incident_id: sim.currentAttack.id,
          title: `🚨 ${sim.currentAttack.name} ${sim.currentAttack.title}`,
          severity: sim.currentAttack.severity,
          status: "investigating",
          asset_name: sim.currentAttack.target,
          confidence: sim.confidence / 100,
          campaign: sim.currentAttack.actor,
          created_at: new Date().toISOString(),
          simulated: true,
        }
      : null;

  const displayedIncidents = simulatedIncident
    ? [simulatedIncident, ...incidents]
    : incidents;

  if (isLoading) {
    return (
      <div className="p-6 space-y-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-14 bg-card border border-border rounded-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">

      <div>

        <h1 className="text-xl font-bold text-primary">
          Incident Management
        </h1>

        <p className="text-secondary text-sm">
          {displayedIncidents.length} Active Incidents
          {sim.running && (
            <span className="ml-2 text-red-600 font-medium animate-pulse">
              • Live Attack Running
            </span>
          )}
        </p>

      </div>

      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">

        <table className="w-full text-sm">

          <thead>

            <tr className="border-b border-border bg-surface text-secondary text-xs uppercase tracking-wide">

              {[
                "ID",
                "Title",
                "Severity",
                "Status",
                "Asset",
                "Confidence",
                "Campaign",
                "Time",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 font-medium"
                >
                  {h}
                </th>
              ))}

            </tr>

          </thead>

          <tbody>
                        {displayedIncidents.map((inc) => (

              <tr
                key={inc.incident_id}
                onClick={() => {
                  if (inc.simulated) {
                    navigate("/simulator");
                  } else {
                    navigate(`/incidents/${inc.incident_id}`);
                  }
                }}
                className={`border-b border-border hover:bg-surface cursor-pointer transition-all duration-200 ${
                  inc.simulated
                    ? "bg-red-50 border-l-4 border-red-500"
                    : ""
                }`}
              >

                {/* Incident ID */}

                <td className="px-4 py-3 font-mono text-xs text-muted">
                  {inc.incident_id}
                </td>

                {/* Title */}

                <td className="px-4 py-3 text-primary font-medium max-w-sm">

                  <div className="flex items-center gap-2">

                    <span className="truncate">
                      {inc.title}
                    </span>

                    {inc.simulated && (
                      <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                        LIVE
                      </span>
                    )}

                  </div>

                </td>

                {/* Severity */}

                <td className="px-4 py-3">

                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      SEV[
                        inc.severity?.toLowerCase()
                      ] || SEV.medium
                    }`}
                  >
                    {inc.severity?.toUpperCase()}
                  </span>

                </td>

                {/* Status */}

                <td className="px-4 py-3">

                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      STATUS[
                        inc.status?.toLowerCase()
                      ] || STATUS.open
                    }`}
                  >
                    {inc.status}
                  </span>

                </td>

                {/* Asset */}

                <td className="px-4 py-3 text-secondary text-xs">
                  {inc.asset_name || "—"}
                </td>

                {/* Confidence */}

                <td className="px-4 py-3">

                  <div className="flex items-center gap-2">

                    <div className="w-16 h-1.5 bg-border rounded-full overflow-hidden">

                      <div
                        className={`h-full rounded-full ${
                          inc.simulated
                            ? "bg-red-500"
                            : "bg-info"
                        }`}
                        style={{
                          width: `${(inc.confidence || 0) * 100}%`,
                        }}
                      />

                    </div>

                    <span
                      className={`text-xs ${
                        inc.simulated
                          ? "text-red-600 font-semibold"
                          : "text-secondary"
                      }`}
                    >
                      {Math.round(
                        (inc.confidence || 0) * 100
                      )}
                      %
                    </span>

                  </div>

                </td>

                {/* Campaign */}

                <td className="px-4 py-3 text-secondary text-xs">

                  {inc.campaign || "—"}

                </td>

                {/* Time */}

                <td className="px-4 py-3 text-muted text-xs">

                  {new Date(
                    inc.created_at
                  ).toLocaleTimeString()}

                </td>

                {/* Arrow */}

                <td className="px-4 py-3">

                  <ChevronRight
                    size={14}
                    className={`${
                      inc.simulated
                        ? "text-red-600"
                        : "text-muted"
                    }`}
                  />

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );
}