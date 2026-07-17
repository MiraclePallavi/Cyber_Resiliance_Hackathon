import {
  ShieldAlert,
  BrainCircuit,
  Target,
  ListChecks,
  Clock3,
  Activity,
} from "lucide-react";

function StatCard({ icon, title, value, color = "text-white" }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
        {icon}
        <span>{title}</span>
      </div>

      <div className={`text-xl font-bold ${color}`}>
        {value}
      </div>
    </div>
  );
}

export default function ReplaySummary({
  confidence,
  prediction,
  recommendations = [],
  pipeline = [],
}) {
  const totalDuration = pipeline.reduce(
    (sum, step) => sum + (step.duration_ms || 0),
    0
  );

  const mitreStep = pipeline.find(
    (s) =>
      s.step === "Behavior Analysis" ||
      s.step === "MITRE Mapping"
  );

  const mitreCount =
    mitreStep?.details?.mitre_techniques?.length ||
    mitreStep?.details?.techniques?.length ||
    0;

  return (
    <div className="space-y-4">

      <h2 className="text-lg font-semibold text-white">
        Replay Summary
      </h2>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

        <StatCard
          icon={<ShieldAlert size={18} />}
          title="Overall Confidence"
          value={`${Math.round((confidence || 0) * 100)}%`}
          color="text-green-400"
        />

        <StatCard
          icon={<BrainCircuit size={18} />}
          title="Predicted Next Attack"
          value={prediction || "-"}
          color="text-blue-400"
        />

        <StatCard
          icon={<ListChecks size={18} />}
          title="Recommendations"
          value={recommendations.length}
          color="text-yellow-400"
        />

        <StatCard
          icon={<Target size={18} />}
          title="MITRE Techniques"
          value={mitreCount}
          color="text-red-400"
        />

        <StatCard
          icon={<Clock3 size={18} />}
          title="Pipeline Duration"
          value={`${(totalDuration / 1000).toFixed(2)} s`}
        />

        <StatCard
          icon={<Activity size={18} />}
          title="Pipeline Steps"
          value={pipeline.length}
        />

      </div>
    </div>
  );
}