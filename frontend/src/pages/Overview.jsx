import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Server,
  Clock,
  Activity,
  Shield,
  TrendingUp,
  Play,
  RotateCcw,
  Radio,
} from "lucide-react";

import api from "../services/api";
import { useSimulation } from "../context/SimulationContext";

const SEV_BADGE = {
  critical: "bg-red-50 text-red-600 border border-red-200",
  high: "bg-orange-50 text-orange-600 border border-orange-200",
  medium: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  low: "bg-green-50 text-green-600 border border-green-200",
};

function KPI({
  label,
  value,
  sub,
  icon: Icon,
  iconBg,
  iconColor,
  trend,
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-card transition-all duration-300 hover:shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <Icon size={16} className={iconColor} />
        </div>

        {trend && (
          <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <TrendingUp size={10} />
            {trend}
          </div>
        )}
      </div>

      <div className="text-2xl font-bold text-primary">
        {value ?? "—"}
      </div>

      <div className="text-xs text-secondary mt-1">
        {label}
      </div>

      {sub && (
        <div className="text-xs text-muted mt-1">
          {sub}
        </div>
      )}
    </div>
  );
}

export default function Overview() {
  const navigate = useNavigate();
  const sim = useSimulation();

  const { data: dash, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.get("/dashboard/").then((r) => r.data),
    refetchInterval: 20000,
  });

  const { data: incidents = [] } = useQuery({
    queryKey: ["incidents"],
    queryFn: () => api.get("/incidents/").then((r) => r.data),
    refetchInterval: 20000,
  });

  const simulatedIncident =
  sim.running && sim.currentAttack
    ? {
        incident_id: sim.currentAttack.id,
        severity: sim.currentAttack.severity,
        title: `🚨 ${sim.currentAttack.name} ${sim.currentAttack.title}`,
        confidence: sim.confidence / 100,
        created_at: new Date().toISOString(),
      }
    : null;

  const displayedIncidents = simulatedIncident
    ? [simulatedIncident, ...incidents]
    : incidents;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 bg-card border border-border rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const threatLevel = sim.running
    ? sim.threat
    : dash?.threat_level;

  const isHigh = threatLevel === "HIGH";

  return (
    <div className="p-6 space-y-6">

      {/* Header */}

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-xl font-bold text-primary">
            Security Overview
          </h1>

          <p className="text-secondary text-sm mt-1">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all duration-300 ${
            isHigh
              ? "bg-red-50 border-red-200 text-red-600"
              : "bg-yellow-50 border-yellow-200 text-yellow-700"
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full animate-pulse ${
              isHigh
                ? "bg-red-500"
                : "bg-yellow-500"
            }`}
          />

          Threat : {threatLevel}
        </div>
      </div>

      {/* Live Attack Simulation */}

      <div className="bg-card border border-border rounded-2xl shadow-card p-5">

        <div className="flex items-center justify-between">

          <div>

            <div className="flex items-center gap-2">

              <Radio
                size={18}
                className={
                  sim.running
                    ? "text-red-500 animate-pulse"
                    : "text-green-500"
                }
              />

              <h2 className="font-semibold text-primary">
                Live Attack Simulation
              </h2>

            </div>

            <p className="text-sm text-secondary mt-2">

              {sim.running
                ? `Current Stage : ${sim.stage}`
                : "System healthy. Launch an APT29 attack simulation to observe AI-driven detection, prediction and response."}

            </p>

          </div>

          <div className="flex gap-3">

            <button
              disabled={sim.running}
              onClick={() => {
                sim.startSimulation();
                navigate("/simulator");
              }}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-xl transition-all"
            >
              <Play size={16} />
              Start Live Attack
            </button>

            <button
              onClick={sim.resetSimulation}
              className="flex items-center gap-2 border border-border px-5 py-2 rounded-xl hover:bg-surface transition-all"
            >
              <RotateCcw size={16} />
              Reset
            </button>

          </div>

        </div>

      </div>
            {/* KPI Cards */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <KPI
          label="Active Incidents"
          value={
            (dash?.active_incidents || 0) +
            sim.incidentCount
          }
          icon={AlertTriangle}
          iconBg="bg-red-50"
          iconColor="text-critical"
          trend={
            sim.running
              ? `+${sim.incidentCount}`
              : null
          }
        />

        <KPI
          label="Critical Assets"
          value={
            (dash?.critical_assets_compromised || 0) +
            (
              sim.assetStatus === "compromised" ||
              sim.assetStatus === "at-risk"
                ? 1
                : 0
            )
          }
          sub="Compromised"
          icon={Server}
          iconBg="bg-orange-50"
          iconColor="text-high"
          trend={
            sim.running
              ? "Monitoring"
              : null
          }
        />

        <KPI
          label="Avg Detection Time"
          value={dash?.avg_detection_time}
          icon={Clock}
          iconBg="bg-blue-50"
          iconColor="text-info"
          trend="↓ 12%"
        />

        <KPI
          label="System Health"
          value={`${
            sim.running
              ? (
                  sim.assetStatus === "compromised"
                    ? 74
                    : sim.assetStatus === "at-risk"
                    ? 82
                    : sim.assetStatus === "contained"
                    ? 97
                    : dash?.system_health
                )
              : dash?.system_health
          }%`}
          icon={Activity}
          iconBg={
            sim.running
              ? "bg-red-50"
              : "bg-green-50"
          }
          iconColor={
            sim.running
              ? "text-red-600"
              : "text-low"
          }
          trend={
            sim.running
              ? "Under Attack"
              : "Stable"
          }
        />

      </div>

      {/* Severity Summary */}

      <div className="grid grid-cols-3 gap-4">

        {[
          {
            label: "Critical",
            value:
              (dash?.critical_count || 0) +
              (sim.running ? 1 : 0),
            bg: "bg-red-50",
            text: "text-red-600",
            border: "border-red-100",
          },

          {
            label: "High",
            value: dash?.high_count || 0,
            bg: "bg-orange-50",
            text: "text-orange-600",
            border: "border-orange-100",
          },

          {
            label: "Medium",
            value: dash?.medium_count || 0,
            bg: "bg-yellow-50",
            text: "text-yellow-700",
            border: "border-yellow-100",
          },

        ].map((item) => (

          <div
            key={item.label}
            className={`${item.bg} border ${item.border} rounded-2xl p-5 text-center transition-all duration-300`}
          >

            <div className={`text-3xl font-bold ${item.text}`}>
              {item.value}
            </div>

            <div className={`text-xs mt-1 ${item.text} opacity-70`}>
              {item.label} Severity
            </div>

          </div>

        ))}

      </div>

      {/* Live Attack Status */}

      {sim.running && (

        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between">

          <div>

            <div className="flex items-center gap-2">

              <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />

              <h3 className="font-semibold text-red-700">
                Active Cyber Attack
              </h3>

            </div>

            <p className="text-sm text-red-600 mt-2">

              AI engine is processing attack stage:
              <span className="font-semibold ml-1">
                {sim.stage}
              </span>

            </p>

          </div>

          <div className="text-right">

            <div className="text-xs text-red-500 uppercase tracking-wide">
              Confidence
            </div>

            <div className="text-2xl font-bold text-red-700">
              {sim.confidence}%
            </div>

          </div>

        </div>

      )}
            {/* Live Incident Feed */}

      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">

        <div className="px-5 py-4 border-b border-border flex items-center justify-between">

          <h2 className="text-sm font-semibold text-primary flex items-center gap-2">
            <Shield size={14} className="text-info" />
            Live Incident Feed
          </h2>

          <span className="text-xs text-muted">
            Click an incident to investigate
          </span>

        </div>

        <div className="divide-y divide-border">

          {displayedIncidents.length === 0 ? (

            <div className="py-12 text-center text-muted">
              No incidents detected.
            </div>

          ) : (

            displayedIncidents.map((inc) => (

              <div
                key={inc.incident_id}
                onClick={() => {
                  if (inc.incident_id === "LIVE-APT29") {
                    navigate("/simulator");
                  } else {
                    navigate(`/incidents/${inc.incident_id}`);
                  }
                }}
                className={`flex items-center gap-4 px-5 py-3.5 cursor-pointer transition-all hover:bg-surface ${
                  inc.incident_id === "LIVE-APT29"
                    ? "bg-red-50 border-l-4 border-red-500"
                    : ""
                }`}
              >

                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                    SEV_BADGE[
                      inc.severity?.toLowerCase()
                    ] || SEV_BADGE.medium
                  }`}
                >
                  {inc.severity?.toUpperCase()}
                </span>

                <div className="flex-1">

                  <div className="flex items-center gap-2">

                    <span className="text-primary font-medium">

                      {inc.title}

                    </span>

                    {inc.incident_id === "LIVE-APT29" && (

                      <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                        LIVE
                      </span>

                    )}

                  </div>

                  <div className="text-xs text-muted mt-1">

                    {inc.incident_id} •{" "}

                    {Math.round(
                      (inc.confidence || 0) * 100
                    )}
                    % confidence

                  </div>

                </div>

                <div className="text-xs text-muted whitespace-nowrap">

                  {new Date(
                    inc.created_at
                  ).toLocaleTimeString()}

                </div>

              </div>

            ))

          )}

        </div>

      </div>

    </div>

  );

}
