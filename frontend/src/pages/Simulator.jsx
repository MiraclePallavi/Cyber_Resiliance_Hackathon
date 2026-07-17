import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Play, Zap, CheckCircle2 } from "lucide-react";

import api from "../services/api";
import PipelineCard from "../components/PipelineCard";
import ReplaySummary from "../components/ReplaySummary";

const SCENARIOS = [
  {
    id: "INC-101",
    label: "APT29 — CBSE Credential Theft",
    severity: "critical",
    desc: "PowerShell → LSASS dump → Lateral Movement prediction",
  },
  {
    id: "INC-102",
    label: "BlackCat Ransomware — AIIMS DB",
    severity: "critical",
    desc: "File enumeration → Process discovery → Encryption imminent",
  },
  {
    id: "INC-103",
    label: "Sandworm — Power Grid OT Controller",
    severity: "high",
    desc: "Modbus anomaly → OT recon → SCADA disruption prediction",
  },
];

export default function Simulator() {
  const qc = useQueryClient();

  const [selected, setSelected] = useState(null);

  const [replay, setReplay] = useState(null);

  const [visibleSteps, setVisibleSteps] = useState(0);

  const [done, setDone] = useState(false);

  const replayMutation = useMutation({
    mutationFn: async (incidentId) => {
      setReplay(null);
      setVisibleSteps(0);
      setDone(false);

      const { data } = await api.post(
        `/simulator/replay/${incidentId}`
      );

      return data;
    },

    onSuccess: (data) => {
      setReplay(data);
    },

    onError: () => {
      alert("Replay failed. Check backend logs.");
    },
  });

  useEffect(() => {
    if (!replay) return;

    let current = 0;

    const timer = setInterval(() => {
      current++;

      setVisibleSteps(current);

      if (current >= replay.pipeline.length) {
        clearInterval(timer);

        setDone(true);

        qc.invalidateQueries(["dashboard"]);
        qc.invalidateQueries(["incidents"]);
        qc.invalidateQueries(["incident", selected]);
      }
    }, 900);

    return () => clearInterval(timer);
  }, [replay]);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}

      <div>
        <h1 className="flex items-center gap-2 text-white text-2xl font-bold">
          <Zap className="text-yellow-400" size={22} />
          Attack Replay Simulator
        </h1>

        <p className="text-slate-400 mt-2">
          Replay SentinelAI's complete reasoning pipeline for
          a simulated cyber attack.
        </p>
      </div>

      {/* Scenario Selection */}

      <div className="space-y-3">
        {SCENARIOS.map((scenario) => (
          <div
            key={scenario.id}
            onClick={() => {
              setSelected(scenario.id);
              setReplay(null);
              setVisibleSteps(0);
              setDone(false);
            }}
            className={`rounded-xl border p-4 cursor-pointer transition
            ${
              selected === scenario.id
                ? "border-info bg-info/5"
                : "border-border bg-card hover:border-slate-500"
            }`}
          >
            <div className="flex items-start gap-3">
              {selected === scenario.id && (
                <CheckCircle2
                  size={16}
                  className="text-info mt-1"
                />
              )}

              <div>
                <div className="flex gap-2 items-center flex-wrap">
                  <span className="text-white font-medium">
                    {scenario.label}
                  </span>

                  <span
                    className={`text-xs rounded-full px-2 py-1
                    ${
                      scenario.severity === "critical"
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                    }`}
                  >
                    {scenario.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-1">
                  {scenario.id} • {scenario.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Replay Button */}

      <button
        disabled={!selected || replayMutation.isPending}
        onClick={() => replayMutation.mutate(selected)}
        className="flex items-center gap-2 bg-info hover:bg-blue-600 disabled:opacity-40 px-6 py-3 rounded-xl font-semibold text-white transition"
      >
        <Play size={16} />

        {replayMutation.isPending
          ? "Running AI Pipeline..."
          : "Replay Attack"}
      </button>

      {/* Loading */}

      {replayMutation.isPending && (
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <div className="animate-pulse text-slate-400">
            Executing SentinelAI pipeline...
          </div>
        </div>
      )}

      {/* Summary */}

      {replay && (
        <ReplaySummary
          confidence={replay.confidence}
          prediction={replay.prediction}
          recommendations={replay.recommendations}
          pipeline={replay.pipeline}
        />
      )}

      {/* Pipeline */}

      {replay && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Pipeline Execution
          </h2>

          {replay.pipeline
            .slice(0, visibleSteps)
            .map((step, index) => (
              <PipelineCard
                key={index}
                step={step}
                completed
              />
            ))}
        </div>
      )}

      {/* Completion */}

      {done && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-5">
          <div className="text-green-400 font-semibold">
            Replay Completed Successfully
          </div>

          <div className="text-slate-400 text-sm mt-2">
            All AI agents completed successfully.
          </div>

          <div className="text-slate-500 text-xs mt-2">
            Confidence:{" "}
            {Math.round(replay.confidence * 100)}%
          </div>
        </div>
      )}
    </div>
  );
}