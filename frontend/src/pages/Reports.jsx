import { useEffect, useMemo, useState } from "react";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  FileText,
  Download,
  RefreshCw,
  AlertTriangle,
  Shield,
  Target,
  Clock,
  Activity,
  ChevronRight,
  Radio,
} from "lucide-react";

import api from "../services/api";
import { useSimulation } from "../context/SimulationContext";

const SEV_STYLE = {
  critical: "text-red-600 bg-red-50 border-red-200",
  high: "text-orange-600 bg-orange-50 border-orange-200",
  medium: "text-yellow-700 bg-yellow-50 border-yellow-200",
  low: "text-green-600 bg-green-50 border-green-200",
};

/* ============================================================
   Markdown Parser
============================================================ */

function parseMarkdown(markdown) {
  if (!markdown) return [];

  const sections = [];
  let current = null;

  for (const line of markdown.split("\n")) {
    if (line.startsWith("# ")) {
      if (current) sections.push(current);

      current = {
        type: "h1",
        title: line.replace(/^# /, "").trim(),
        content: [],
      };
      continue;
    }

    if (line.startsWith("## ")) {
      if (current) sections.push(current);

      current = {
        type: "h2",
        title: line.replace(/^## /, "").trim(),
        content: [],
      };
      continue;
    }

    if (line.startsWith("### ")) {
      if (current) sections.push(current);

      current = {
        type: "h3",
        title: line.replace(/^### /, "").trim(),
        content: [],
      };
      continue;
    }

    if (!current) {
      current = {
        type: "text",
        title: "",
        content: [],
      };
    }

    current.content.push(line);
  }

  if (current) {
    sections.push(current);
  }

  return sections;
}

/* ============================================================
   Markdown Table Row
============================================================ */

function TableRow({ line }) {
  if (!line.startsWith("|")) return null;

  const cells = line
    .split("|")
    .map((cell) => cell.trim())
    .filter(Boolean);

  if (!cells.length) return null;

  const isSeparator = cells.every((cell) =>
    /^:?-+:?$/.test(cell)
  );

  if (isSeparator) return null;

  return (
    <tr className="border-b border-border last:border-b-0">
      {cells.map((cell, index) => (
        <td
          key={`${index}-${cell}`}
          className={`px-4 py-2.5 text-xs ${
            index === 0
              ? "text-secondary font-medium w-48"
              : "text-primary"
          }`}
        >
          {cell}
        </td>
      ))}
    </tr>
  );
}

/* ============================================================
   Report Section
============================================================ */

function ReportSection({ section }) {
  const lines = section.content.filter(
    (line) => line.trim()
  );

  const tableLines = lines.filter((line) =>
    line.startsWith("|")
  );

  const textLines = lines.filter(
    (line) =>
      !line.startsWith("|") &&
      line.trim() !== "---"
  );

  return (
    <div className="mb-6">
      {section.type === "h2" && (
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
          <div className="w-1 h-4 bg-info rounded-full" />

          <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
            {section.title}
          </h2>
        </div>
      )}

      {section.type === "h3" && (
        <h3 className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
          <ChevronRight
            size={12}
            className="text-info"
          />
          {section.title}
        </h3>
      )}

      {tableLines.length > 0 && (
        <div className="bg-surface border border-border rounded-xl overflow-hidden mb-3">
          <table className="w-full">
            <tbody>
              {tableLines.map((line, index) => (
                <TableRow
                  key={`${section.title}-table-${index}`}
                  line={line}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {textLines.map((line, index) => {
        if (line.startsWith("- `")) {
          const technique = line
            .replace(/^- `/, "")
            .replace(/`/g, "")
            .trim();

          return (
            <span
              key={`${section.title}-tech-${index}`}
              className="inline-block mr-2 mb-2 px-2 py-1 rounded-lg text-xs font-mono bg-orange-50 border border-orange-200 text-orange-600"
            >
              {technique}
            </span>
          );
        }

        if (line.startsWith("- ")) {
          return (
            <div
              key={`${section.title}-bullet-${index}`}
              className="flex items-start gap-2 mb-1.5"
            >
              <div className="w-1 h-1 rounded-full bg-muted mt-1.5 shrink-0" />

              <p className="text-xs text-secondary leading-relaxed">
                {line.replace(/^- /, "")}
              </p>
            </div>
          );
        }

        if (
          line.startsWith("**") &&
          line.includes(":")
        ) {
          const clean = line.replace(/\*\*/g, "");
          const separatorIndex = clean.indexOf(":");

          if (separatorIndex !== -1) {
            const label = clean
              .slice(0, separatorIndex)
              .trim();

            const value = clean
              .slice(separatorIndex + 1)
              .trim();

            return (
              <div
                key={`${section.title}-label-${index}`}
                className="flex gap-2 mb-1"
              >
                <span className="text-xs text-muted shrink-0">
                  {label}:
                </span>

                <span className="text-xs text-primary font-medium">
                  {value}
                </span>
              </div>
            );
          }
        }

        return (
          <p
            key={`${section.title}-text-${index}`}
            className="text-xs text-secondary leading-relaxed mb-2"
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}

/* ============================================================
   Main
============================================================ */

export default function Reports() {
  const sim = useSimulation();
  const queryClient = useQueryClient();

  const [selected, setSelected] = useState("");
  const [isRegenerating, setIsRegenerating] =
    useState(false);
  const [regenerateError, setRegenerateError] =
    useState("");

  /* ==========================================================
     Fetch incidents
  ========================================================== */

  const {
    data: incidents = [],
    isLoading: incidentsLoading,
    isError: incidentsError,
  } = useQuery({
    queryKey: ["incidents"],

    queryFn: async () => {
      const response = await api.get("/incidents/");

      return Array.isArray(response.data)
        ? response.data
        : [];
    },

    refetchInterval: 20000,
  });

  /* ==========================================================
     Live simulation incident
  ========================================================== */

  const simulatedIncident = useMemo(() => {
    if (!sim.running || !sim.currentAttack) {
      return null;
    }

    return {
      incident_id: sim.currentAttack.id,
      title: `🚨 ${sim.currentAttack.name} ${sim.currentAttack.title}`,
      severity: sim.currentAttack.severity,
      status: "investigating",
      asset_name: sim.currentAttack.target,
      confidence: (sim.confidence || 0) / 100,
      campaign: sim.currentAttack.actor,
      created_at: new Date().toISOString(),
      simulated: true,
    };
  }, [
    sim.running,
    sim.currentAttack,
    sim.confidence,
  ]);

  /* ==========================================================
     Guarantee unique incident IDs
  ========================================================== */

  const displayedIncidents = useMemo(() => {
    const combined = simulatedIncident
      ? [
          simulatedIncident,
          ...incidents.filter(
            (incident) =>
              incident?.incident_id !==
              simulatedIncident.incident_id
          ),
        ]
      : incidents;

    return Array.from(
      new Map(
        combined
          .filter((incident) => incident?.incident_id)
          .map((incident) => [
            incident.incident_id,
            incident,
          ])
      ).values()
    );
  }, [incidents, simulatedIncident]);

  /* ==========================================================
     Auto-select incident
  ========================================================== */

  useEffect(() => {
    if (simulatedIncident?.incident_id) {
      setSelected(simulatedIncident.incident_id);
      return;
    }

    const exists = displayedIncidents.some(
      (incident) =>
        incident.incident_id === selected
    );

    if (!exists) {
      setSelected(
        displayedIncidents[0]?.incident_id || ""
      );
    }
  }, [
    simulatedIncident,
    displayedIncidents,
    selected,
  ]);

  /* ==========================================================
     Fetch report
  ========================================================== */

  const {
    data: report,
    isLoading: reportLoading,
    isFetching: reportFetching,
    isError: reportError,
    error: reportErrorObject,
    refetch: refetchReport,
  } = useQuery({
    queryKey: ["report", selected],

    queryFn: async () => {
      const response = await api.get(
        `/reports/${selected}`
      );

      return response.data;
    },

    enabled:
      Boolean(selected) &&
      !(
        sim.running &&
        selected === sim.currentAttack?.id
      ),

    staleTime: 0,
    gcTime: 5 * 60 * 1000,
  });

  /* ==========================================================
     Regenerate report
  ========================================================== */

  const handleRegenerate = async () => {
    if (!selected || isRegenerating) {
      return;
    }

    if (
      sim.running &&
      selected === sim.currentAttack?.id
    ) {
      return;
    }

    setIsRegenerating(true);
    setRegenerateError("");

    try {
      /*
       * The backend regenerates the report by rerunning
       * the investigation pipeline and returns the
       * freshly generated report.
       */
      const response = await api.post(
        `/reports/${selected}/regenerate`
      );

      /*
       * Store the fresh response directly in React Query.
       * This prevents the UI from immediately fetching an
       * older cached report after regeneration.
       */
      queryClient.setQueryData(
        ["report", selected],
        response.data
      );

      /*
       * Refresh the incident list because the pipeline
       * may have updated the stored incident.
       */
      await queryClient.invalidateQueries({
        queryKey: ["incidents"],
      });
    } catch (error) {
      console.error(
        "REPORT REGENERATION ERROR:",
        error
      );

      setRegenerateError(
        error?.response?.data?.detail ||
          error?.message ||
          "Failed to regenerate the report."
      );
    } finally {
      setIsRegenerating(false);
    }
  };

  /* ==========================================================
     Refresh report after live simulation finishes
  ========================================================== */

  useEffect(() => {
    if (
      !sim.running &&
      sim.currentAttack?.id &&
      selected === sim.currentAttack.id
    ) {
      queryClient.invalidateQueries({
        queryKey: ["report", selected],
      });

      refetchReport();
    }
  }, [
    sim.running,
    sim.currentAttack?.id,
    selected,
    queryClient,
    refetchReport,
  ]);

  /* ==========================================================
     Download report
  ========================================================== */

  const handleDownload = () => {
    if (!report?.markdown) {
      return;
    }

    const blob = new Blob(
      [report.markdown],
      {
        type: "text/markdown;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `sentinelai-report-${selected}.md`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  /* ==========================================================
     Parsed report
  ========================================================== */

  const sections = parseMarkdown(
    report?.markdown
  );

  const severity =
    report?.markdown?.match(
      /Severity.*?\|\s*([A-Za-z_-]+)/i
    )?.[1] || "";

  const status =
    report?.markdown?.match(
      /Status.*?\|\s*([A-Za-z_-]+)/i
    )?.[1] || "";

  const confidence =
    report?.markdown?.match(
      /AI Confidence.*?\|\s*(\d+)/i
    )?.[1] || "";

  const isLiveSimulation =
    sim.running &&
    selected === sim.currentAttack?.id;

  /* ==========================================================
     Initial loading
  ========================================================== */

  if (
    incidentsLoading &&
    !displayedIncidents.length
  ) {
    return (
      <div className="p-6 space-y-5 max-w-5xl">
        <div className="h-7 w-56 bg-card border border-border rounded-xl animate-pulse" />

        <div className="h-10 w-full bg-card border border-border rounded-xl animate-pulse" />

        <div className="bg-card border border-border rounded-2xl p-10 space-y-4">
          <div className="h-5 w-48 bg-surface rounded animate-pulse" />
          <div className="h-4 w-full bg-surface rounded animate-pulse" />
          <div className="h-4 w-5/6 bg-surface rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-surface rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5 max-w-5xl">

      {/* ======================================================
          Header
      ====================================================== */}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <FileText
              size={18}
              className="text-info"
            />

            Incident Reports
          </h1>

          <p className="text-secondary text-sm mt-1">
            AI-generated investigation reports with full audit trail
          </p>
        </div>

        <div className="flex gap-2 shrink-0">

          <button
            type="button"
            onClick={handleRegenerate}
            disabled={
              !selected ||
              isRegenerating ||
              reportFetching ||
              isLiveSimulation
            }
            className="flex items-center gap-2 bg-card border border-border text-secondary hover:text-primary px-3 py-2 rounded-xl text-sm transition disabled:opacity-40 shadow-card"
          >
            <RefreshCw
              size={13}
              className={
                isRegenerating ||
                reportFetching
                  ? "animate-spin"
                  : ""
              }
            />

            {isRegenerating
              ? "Regenerating..."
              : "Regenerate"}
          </button>

          {report?.markdown && (
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-2 text-white px-3 py-2 rounded-xl text-sm shadow-card"
              style={{
                background: "#1f1f1f",
              }}
            >
              <Download size={13} />
              Download .md
            </button>
          )}

        </div>
      </div>

      {/* ======================================================
          Errors
      ====================================================== */}

      {incidentsError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          Failed to load incidents.
        </div>
      )}

      {reportError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          Failed to load report
          {reportErrorObject?.response?.data?.detail
            ? `: ${reportErrorObject.response.data.detail}`
            : "."}
        </div>
      )}

      {regenerateError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm flex items-start gap-2">
          <AlertTriangle
            size={16}
            className="shrink-0 mt-0.5"
          />

          <div>
            <div className="font-medium">
              Report regeneration failed
            </div>

            <div className="mt-1">
              {regenerateError}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          Live Simulation Banner
      ====================================================== */}

      {isLiveSimulation && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <Radio
              size={18}
              className="text-red-600 animate-pulse"
            />

            <div>
              <h2 className="font-semibold text-red-700">
                Live Attack Running
              </h2>

              <p className="text-sm text-red-600">
                {sim.currentAttack.name}
                {" • "}
                {sim.currentAttack.title}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-5 mt-5">

            <div>
              <div className="text-xs uppercase text-red-500">
                Stage
              </div>

              <div className="font-semibold text-primary mt-1 capitalize">
                {String(sim.stage || "initial")
                  .replaceAll("_", " ")}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase text-red-500">
                AI Prediction
              </div>

              <div className="font-semibold text-primary mt-1">
                {sim.prediction ||
                  "Analysing..."}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase text-red-500">
                Confidence
              </div>

              <div className="font-semibold text-primary mt-1">
                {sim.confidence || 0}%
              </div>
            </div>

          </div>

          <div className="mt-5 text-sm text-red-600">
            AI report generation will begin automatically
            after containment.
          </div>
        </div>
      )}

      {/* ======================================================
          Incident Tabs
      ====================================================== */}

      {displayedIncidents.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {displayedIncidents.map((incident) => {
            const id = incident.incident_id;
            const isSelected =
              selected === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (isRegenerating) return;

                  setSelected(id);
                  setRegenerateError("");
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-mono transition border ${
                  isSelected
                    ? "text-white border-transparent shadow-md"
                    : "bg-card border-border text-secondary hover:text-primary hover:border-primary/20 shadow-card"
                }`}
                style={
                  isSelected
                    ? {
                        background: "#1f1f1f",
                      }
                    : {}
                }
              >
                {isSelected && (
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      incident.severity ===
                      "critical"
                        ? "bg-red-400"
                        : incident.severity ===
                          "high"
                        ? "bg-orange-400"
                        : incident.severity ===
                          "medium"
                        ? "bg-yellow-400"
                        : "bg-green-400"
                    }`}
                  />
                )}

                {id}

                {incident.simulated && (
                  <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                    LIVE
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* ======================================================
          No incidents
      ====================================================== */}

      {!displayedIncidents.length && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">
          <FileText
            size={44}
            className="mx-auto text-muted mb-4"
          />

          <h2 className="text-lg font-semibold text-primary">
            No Incidents
          </h2>

          <p className="text-secondary mt-2">
            No incidents are currently available.
          </p>
        </div>
      )}

      {/* ======================================================
          Report loading
      ====================================================== */}

      {(reportLoading ||
        reportFetching ||
        isRegenerating) &&
        selected &&
        !isLiveSimulation && (
          <div className="bg-card border border-border rounded-2xl p-10 text-center shadow-card">
            <RefreshCw
              size={32}
              className="mx-auto text-info animate-spin mb-4"
            />

            <h2 className="text-lg font-semibold text-primary">
              {isRegenerating
                ? "Regenerating AI Report"
                : "Loading Report"}
            </h2>

            <p className="text-secondary mt-2">
              {isRegenerating
                ? "Running the investigation pipeline and updating the incident analysis."
                : "Fetching the investigation report."}
            </p>
          </div>
        )}

      {/* ======================================================
          Waiting for report after simulation
      ====================================================== */}

      {isLiveSimulation && (
        <div className="bg-card border border-border rounded-2xl p-10 text-center">
          <AlertTriangle
            size={40}
            className="mx-auto text-orange-500 mb-4"
          />

          <h2 className="text-lg font-semibold text-primary">
            Waiting for AI Report
          </h2>

          <p className="text-secondary mt-2">
            SentinelAI is analysing the live attack.
          </p>

          <p className="text-secondary">
            The report will appear after containment.
          </p>
        </div>
      )}

      {/* ======================================================
          Report
      ====================================================== */}

      {report?.markdown &&
        !reportLoading &&
        !reportFetching &&
        !isRegenerating &&
        !isLiveSimulation && (
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">

            {/* ==================================================
                Report Header
            ================================================== */}

            <div
              className="border-b border-border px-6 py-5"
              style={{
                background: "#1f1f1f",
              }}
            >
              <div className="flex items-start justify-between gap-6">

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Shield
                      size={16}
                      className="text-white/70"
                    />

                    <span className="text-white font-bold text-base">
                      SentinelAI Incident Report
                    </span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">

                    <span className="font-mono text-xs text-white/40">
                      {report.incident_id}
                    </span>

                    {severity && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                          SEV_STYLE[
                            severity.toLowerCase()
                          ] ||
                          SEV_STYLE.medium
                        }`}
                      >
                        {severity.toUpperCase()}
                      </span>
                    )}

                    {status && (
                      <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">
                        {status.toUpperCase()}
                      </span>
                    )}

                    {confidence && (
                      <span className="text-xs text-white/40">
                        AI Confidence

                        <span className="text-white font-semibold ml-1">
                          {confidence}%
                        </span>
                      </span>
                    )}

                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-white/30">
                    Generated
                  </div>

                  <div className="text-xs text-white/60 font-mono">
                    {report.generated_at
                      ? new Date(
                          report.generated_at
                        ).toLocaleString()
                      : "—"}
                  </div>
                </div>

              </div>
            </div>

            {/* ==================================================
                Stats
            ================================================== */}

            <div className="grid grid-cols-4 border-b border-border bg-surface">

              <div className="flex items-center gap-3 px-5 py-3 border-r border-border">
                <AlertTriangle
                  size={14}
                  className="text-critical"
                />

                <div>
                  <div className="text-xs text-muted">
                    Incident
                  </div>

                  <div className="text-sm font-semibold text-critical">
                    {report.incident_id}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-3 border-r border-border">
                <Target
                  size={14}
                  className="text-orange-600"
                />

                <div>
                  <div className="text-xs text-muted">
                    Techniques
                  </div>

                  <div className="text-sm font-semibold text-orange-600">
                    {(
                      report.markdown.match(
                        /\*\*?T\d+\*\*?|`T\d+`/g
                      ) || []
                    ).length}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-3 border-r border-border">
                <Activity
                  size={14}
                  className="text-info"
                />

                <div>
                  <div className="text-xs text-muted">
                    Audit Steps
                  </div>

                  <div className="text-sm font-semibold text-info">
                    {(
                      report.markdown.match(
                        /Step \d+/g
                      ) || []
                    ).length}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-3">
                <Clock
                  size={14}
                  className="text-low"
                />

                <div>
                  <div className="text-xs text-muted">
                    Report Time
                  </div>

                  <div className="text-sm font-semibold text-low">
                    {report.generated_at
                      ? new Date(
                          report.generated_at
                        ).toLocaleTimeString()
                      : "—"}
                  </div>
                </div>
              </div>

            </div>

            {/* ==================================================
                Report Body
            ================================================== */}

            <div className="p-6">
              {sections.length > 0 ? (
                sections.map(
                  (section, index) => (
                    <ReportSection
                      key={`${report.incident_id}-section-${index}`}
                      section={section}
                    />
                  )
                )
              ) : (
                <div className="text-center py-10">
                  <FileText
                    size={42}
                    className="mx-auto text-muted mb-4"
                  />

                  <h2 className="text-lg font-semibold text-primary">
                    Empty Report
                  </h2>

                  <p className="text-secondary mt-2">
                    The report contains no readable sections.
                  </p>
                </div>
              )}
            </div>

            {/* ==================================================
                Footer
            ================================================== */}

            <div className="border-t border-border bg-surface px-6 py-4 flex items-center justify-between">

              <div>
                <div className="text-xs text-muted">
                  Sentilix v1.0 • AI-Driven Cyber Resilience Platform
                </div>

                <div className="text-xs text-muted mt-1">
                  Generated by the AI Investigation Pipeline
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-muted">
                  Incident
                </div>

                <div className="font-mono text-xs text-primary">
                  {report.incident_id}
                </div>
              </div>

            </div>
          </div>
        )}

      {/* ======================================================
          No report
      ====================================================== */}

      {!report &&
        !reportLoading &&
        !reportFetching &&
        !isRegenerating &&
        !isLiveSimulation &&
        selected && (
          <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">

            <FileText
              size={44}
              className="mx-auto text-muted mb-4"
            />

            <h2 className="text-lg font-semibold text-primary">
              No Report Available
            </h2>

            <p className="text-secondary mt-2">
              SentinelAI has not generated a report
              for this incident yet.
            </p>

            <button
              type="button"
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="mt-5 inline-flex items-center gap-2 bg-card border border-border text-primary px-4 py-2 rounded-xl text-sm hover:border-primary/30 transition disabled:opacity-40"
            >
              <RefreshCw
                size={14}
                className={
                  isRegenerating
                    ? "animate-spin"
                    : ""
                }
              />

              Generate Report
            </button>
          </div>
        )}
    </div>
  );
}