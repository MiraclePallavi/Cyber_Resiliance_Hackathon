import {
  CheckCircle2,
  Clock3,
  Loader2,
  AlertCircle,
} from "lucide-react";

function formatValue(value) {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "number") {
    if (value >= 0 && value <= 1) {
      return `${Math.round(value * 100)}%`;
    }

    return value;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return value?.toString() ?? "-";
}

export default function PipelineCard({
  step,
  active = false,
  completed = false,
}) {
  const icon = active ? (
    <Loader2
      size={18}
      className="animate-spin text-blue-400"
    />
  ) : completed ? (
    <CheckCircle2
      size={18}
      className="text-green-400"
    />
  ) : (
    <Clock3
      size={18}
      className="text-slate-500"
    />
  );

  return (
    <div
      className={`rounded-xl border transition-all duration-300
      ${
        active
          ? "border-blue-500 bg-blue-500/5"
          : completed
          ? "border-green-500/30 bg-green-500/5"
          : "border-border bg-card"
      }`}
    >
      {/* Header */}

      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          {icon}

          <div>
            <h3 className="text-white font-medium">
              {step.step}
            </h3>

            <p className="text-xs text-slate-400">
              {step.status}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-500">
            Duration
          </div>

          <div className="text-sm text-white font-semibold">
            {step.duration_ms} ms
          </div>
        </div>
      </div>

      {/* Details */}

      <div className="p-4 space-y-3">
        {Object.entries(step.details || {}).map(
          ([key, value]) => (
            <div
              key={key}
              className="grid grid-cols-[180px_1fr] gap-4 text-sm"
            >
              <div className="text-slate-400 capitalize">
                {key.replaceAll("_", " ")}
              </div>

              <div className="text-white break-after-all">
                {formatValue(value)}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}