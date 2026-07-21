import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Zap,
  ShieldAlert,
  Play,
  CheckCircle2,
  Activity,
  Target,
  BrainCircuit,
  Radio,
} from "lucide-react";

import api from "../services/api";
import { useSimulation } from "../context/SimulationContext";

const SEV_BADGE = {
  critical:
    "bg-red-50 text-red-600 border border-red-200",

  high:
    "bg-orange-50 text-orange-600 border border-orange-200",

  medium:
    "bg-yellow-50 text-yellow-700 border border-yellow-200",

  low:
    "bg-green-50 text-green-600 border border-green-200",
};

export default function Simulator() {

  const sim = useSimulation();

  const qc = useQueryClient();

  const [visibleSteps, setVisibleSteps] =
    useState(0);

  const [done, setDone] = useState(false);

  const [pipeline, setPipeline] =
    useState([]);

  const [summary, setSummary] =
    useState(null);

  const replayMutation = useMutation({

    mutationFn: () =>
      api
        .post(
          `/simulator/replay/${sim.currentAttack.id}`
        )
        .then((r) => r.data),

    onMutate: () => {

      setVisibleSteps(0);

      setDone(false);

      setPipeline([]);

      setSummary(null);

    },

    onSuccess: (data) => {

      setPipeline(data.pipeline || []);

      setSummary(data);

      let current = 0;

      const timer = setInterval(() => {

        current++;

        setVisibleSteps(current);

        if (current >= data.pipeline.length) {

          clearInterval(timer);

          setDone(true);

        }

      }, 850);

      qc.invalidateQueries({
        queryKey: ["dashboard"],
      });

      qc.invalidateQueries({
        queryKey: ["incidents"],
      });

    },

    onError: () => {

      alert(
        "Replay failed. Check backend logs."
      );

    },

  });

  const canReplay =
    !sim.running &&
    sim.currentAttack;

  return (

    <div className="max-w-6xl mx-auto p-6 space-y-6">

      {/* Header */}

      <div>

        <div className="flex items-center gap-2">

          <Zap
            size={20}
            className="text-yellow-500"
          />

          <h1 className="text-2xl font-bold text-primary">

            SentinelAI Live Attack Simulator

          </h1>

        </div>

        <p className="text-secondary text-sm mt-2">

          Monitor a cyber attack in real time,
          observe AI reasoning, and replay the
          complete investigation pipeline after
          containment.

        </p>

      </div>

      {/* Current Attack */}

      {sim.currentAttack && (

        <div className="bg-card border border-border rounded-2xl shadow-card p-6">

          <div className="flex justify-between items-start">

            <div>

              <div className="flex items-center gap-3">

                <ShieldAlert
                  className="text-red-500"
                  size={22}
                />

                <h2 className="text-lg font-semibold text-primary">

                  {sim.currentAttack.name}

                </h2>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    SEV_BADGE[
                      sim.currentAttack.severity
                    ]
                  }`}
                >
                  {sim.currentAttack.severity.toUpperCase()}
                </span>

              </div>

              <p className="text-secondary text-sm mt-2">

                {sim.currentAttack.title}

              </p>

            </div>

            <div className="text-right">

              <div className="text-xs text-muted">

                Target

              </div>

              <div className="font-semibold text-primary">

                {sim.currentAttack.target}

              </div>

            </div>

          </div>

        </div>

      )}
            {/* Live Attack Dashboard */}

      <div className="grid lg:grid-cols-4 gap-4">

        {/* Threat Level */}

        <div className="bg-card border border-border rounded-2xl p-5 shadow-card">

          <div className="flex items-center gap-2 mb-3">

            <Radio
              size={16}
              className={
                sim.running
                  ? "text-red-500 animate-pulse"
                  : "text-green-500"
              }
            />

            <span className="text-sm font-semibold text-primary">
              Threat Level
            </span>

          </div>

          <div
            className={`text-3xl font-bold ${
              sim.threat === "HIGH"
                ? "text-red-600"
                : sim.threat === "MEDIUM"
                ? "text-orange-500"
                : "text-green-600"
            }`}
          >
            {sim.threat}
          </div>

          <div className="mt-4 w-full h-2 rounded-full bg-border overflow-hidden">

            <div
              className={`h-full transition-all duration-700 ${
                sim.threat === "HIGH"
                  ? "bg-red-500 w-full"
                  : sim.threat === "MEDIUM"
                  ? "bg-orange-500 w-2/3"
                  : "bg-green-500 w-1/3"
              }`}
            />

          </div>

        </div>

        {/* Current Stage */}

        <div className="bg-card border border-border rounded-2xl p-5 shadow-card">

          <div className="flex items-center gap-2 mb-3">

            <Activity
              size={16}
              className="text-info"
            />

            <span className="text-sm font-semibold text-primary">
              Current Stage
            </span>

          </div>

          <div className="text-xl font-bold text-primary capitalize">

            {sim.stage.replaceAll("_", " ")}

          </div>

          <p className="text-xs text-secondary mt-3">

            Live attack progression

          </p>

        </div>

        {/* Confidence */}

        <div className="bg-card border border-border rounded-2xl p-5 shadow-card">

          <div className="flex items-center gap-2 mb-3">

            <Target
              size={16}
              className="text-info"
            />

            <span className="text-sm font-semibold text-primary">
              Confidence
            </span>

          </div>

          <div className="text-3xl font-bold text-primary">

            {sim.confidence}%

          </div>

          <div className="mt-4 h-2 bg-border rounded-full overflow-hidden">

            <div
              className="bg-info h-full transition-all duration-700"
              style={{
                width: `${sim.confidence}%`,
              }}
            />

          </div>

        </div>

        {/* Prediction */}

        <div className="bg-card border border-border rounded-2xl p-5 shadow-card">

          <div className="flex items-center gap-2 mb-3">

            <BrainCircuit
              size={16}
              className="text-purple-500"
            />

            <span className="text-sm font-semibold text-primary">
              AI Prediction
            </span>

          </div>

          <div className="text-lg font-semibold text-primary">

            {sim.prediction || "Predicting..."}

          </div>

          <p className="text-xs text-secondary mt-3">

            Forecast generated by SentinelAI

          </p>

        </div>

      </div>

      {/* Live Timeline */}

      <div className="bg-card border border-border rounded-2xl shadow-card p-5">

        <div className="flex items-center justify-between mb-5">

          <h2 className="font-semibold text-primary">

            Live Attack Timeline

          </h2>

          {sim.running ? (

            <span className="text-xs text-red-600 animate-pulse font-semibold">

              LIVE

            </span>

          ) : (

            <span className="text-xs text-green-600 font-semibold">

              Completed

            </span>

          )}

        </div>

        <div className="space-y-3">

          {sim.logs.length === 0 && (

            <div className="text-sm text-muted">

              Waiting for attack events...

            </div>

          )}

          {sim.logs.map((log, index) => (

            <div
              key={index}
              className="flex items-start gap-3 p-3 rounded-xl border border-border bg-surface"
            >

              <div className="w-3 h-3 rounded-full bg-info mt-1 animate-pulse" />

              <div className="flex-1">

                <div className="text-xs text-muted">

                  {log.time}

                </div>

                <div className="text-sm text-primary mt-1">

                  {log.message}

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>
            {/* Live MITRE Techniques */}

      <div className="bg-card border border-border rounded-2xl shadow-card p-5">

        <div className="flex items-center justify-between mb-5">

          <h2 className="font-semibold text-primary">
            Live MITRE ATT&CK Mapping
          </h2>

          <span className="text-xs text-secondary">
            {sim.mitreTechniques.length} Techniques
          </span>

        </div>

        <div className="flex flex-wrap gap-3">

          {sim.mitreTechniques.length === 0 ? (

            <div className="text-sm text-muted">
              Waiting for attack behaviour...
            </div>

          ) : (

            sim.mitreTechniques.map((technique) => (

              <a
                key={technique}
                href={`https://attack.mitre.org/techniques/${technique.replace(".", "/")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600 font-mono text-sm font-semibold hover:bg-red-100 transition animate-pulse"
              >
                {technique}
              </a>

            ))

          )}

        </div>

      </div>

      {/* Replay */}

      <div className="bg-card border border-border rounded-2xl shadow-card p-5">

        <div className="flex items-center justify-between">

          <div>

            <h2 className="font-semibold text-primary">
              AI Replay
            </h2>

            <p className="text-sm text-secondary mt-1">

              {sim.running
                ? "Replay becomes available after containment."
                : "Replay SentinelAI reasoning pipeline using backend AI."}

            </p>

          </div>

          <button
            disabled={!canReplay || replayMutation.isPending}
            onClick={() => replayMutation.mutate()}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-semibold transition disabled:opacity-40 shadow-md"
            style={{ background: "#1f1f1f" }}
          >

            <Play size={15} />

            {replayMutation.isPending
              ? "Running..."
              : "Replay AI Pipeline"}

          </button>

        </div>

      </div>

      {/* Backend Pipeline */}

      {(replayMutation.isPending || done) &&
        visibleSteps > 0 && (

          <div className="space-y-3">

            <h2 className="font-semibold text-primary">

              Backend Pipeline Execution

            </h2>

            {pipeline
              .slice(0, visibleSteps)
              .map((step, index) => (

                <div
                  key={index}
                  className="bg-card border border-border rounded-2xl shadow-card p-4 flex gap-4"
                >

                  <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center">

                    <span className="text-xs font-bold text-green-600">

                      {index + 1}

                    </span>

                  </div>

                  <div className="flex-1">

                    <div className="flex items-center gap-2 flex-wrap">

                      <span className="font-semibold text-primary">

                        {step.action}

                      </span>

                      <span className="text-xs bg-surface border border-border rounded-full px-2 py-1 text-secondary">

                        {step.agent}

                      </span>

                      <span className="ml-auto text-xs text-green-600 font-semibold">

                        {done
                          ? "✓"
                          : index < visibleSteps - 1
                          ? "✓"
                          : "Running"}

                      </span>

                    </div>

                    <p className="text-xs text-muted mt-2">

                      {step.details || step.detail}

                    </p>

                  </div>

                </div>

              ))}

          </div>

        )}

      {/* Replay Summary */}

      {done && summary && (

        <div className="bg-green-50 border border-green-200 rounded-2xl shadow-card p-5">

          <div className="flex items-center gap-2">

            <CheckCircle2
              size={18}
              className="text-green-600"
            />

            <h2 className="font-semibold text-green-700">

              Replay Completed

            </h2>

          </div>

          <div className="grid grid-cols-2 gap-5 mt-5">

            <div>

              <div className="text-xs text-green-600 uppercase">

                Prediction

              </div>

              <div className="font-semibold text-primary mt-1">

                {summary.prediction}

              </div>

            </div>

            <div>

              <div className="text-xs text-green-600 uppercase">

                Confidence

              </div>

              <div className="font-semibold text-primary mt-1">

                {Math.round(
                  (summary.confidence || 0) * 100
                )}
                %

              </div>

            </div>

          </div>

          {summary.recommendations?.length > 0 && (

            <div className="mt-6">

              <div className="text-sm font-semibold text-primary mb-3">

                Recommendations

              </div>

              <ul className="space-y-2">

                {summary.recommendations.map((item, index) => (

                  <li
                    key={index}
                    className="text-sm text-secondary flex gap-2"
                  >

                    <span className="text-green-600">

                      •

                    </span>

                    {item}

                  </li>

                ))}

              </ul>

            </div>

          )}

        </div>

      )}

    </div>

  );

}