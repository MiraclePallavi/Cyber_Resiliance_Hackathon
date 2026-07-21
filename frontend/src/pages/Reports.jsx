import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { useSimulation } from "../context/SimulationContext";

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

const SEV_STYLE = {
  critical: "text-red-600 bg-red-50 border-red-200",
  high: "text-orange-600 bg-orange-50 border-orange-200",
  medium: "text-yellow-700 bg-yellow-50 border-yellow-200",
};

function parseMarkdown(md) {
  if (!md) return [];

  const sections = [];
  let current = null;

  for (const line of md.split("\n")) {
    if (line.startsWith("# ")) {
      if (current) sections.push(current);

      current = {
        type: "h1",
        title: line.replace("# ", ""),
        content: [],
      };
    } else if (line.startsWith("## ")) {
      if (current) sections.push(current);

      current = {
        type: "h2",
        title: line.replace("## ", ""),
        content: [],
      };
    } else if (line.startsWith("### ")) {
      if (current) sections.push(current);

      current = {
        type: "h3",
        title: line.replace("### ", ""),
        content: [],
      };
    } else {
      if (current) {
        current.content.push(line);
      } else {
        current = {
          type: "text",
          title: "",
          content: [line],
        };
      }
    }
  }

  if (current) sections.push(current);

  return sections;
}

function TableRow({ line }) {
  if (!line.startsWith("|")) return null;

  const cells = line
    .split("|")
    .filter((c) => c.trim() && !c.match(/^-+$/));

  if (!cells.length) return null;

  return (
    <tr className="border-b border-border">
      {cells.map((cell, i) => (
        <td
          key={i}
          className={`px-4 py-2.5 text-xs ${
            i === 0
              ? "text-secondary font-medium w-48"
              : "text-primary"
          }`}
        >
          {cell.trim()}
        </td>
      ))}
    </tr>
  );
}

function ReportSection({ section }) {
  const lines = section.content.filter((l) => l.trim());

  const tableLines = lines.filter((l) =>
    l.startsWith("|")
  );

  const textLines = lines.filter(
    (l) => !l.startsWith("|") && l !== "---"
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
              {tableLines.map((line, i) => (
                <TableRow
                  key={i}
                  line={line}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {textLines.map((line, i) => {

        if (line.startsWith("- `")) {

          const tech = line
            .replace("- `", "")
            .replace("`", "")
            .trim();

          return (
            <span
              key={i}
              className="inline-block mr-2 mb-2 px-2 py-1 rounded-lg text-xs font-mono bg-orange-50 border border-orange-200 text-orange-600"
            >
              {tech}
            </span>
          );
        }

        if (line.startsWith("- ")) {
          return (
            <div
              key={i}
              className="flex items-start gap-2 mb-1.5"
            >
              <div className="w-1 h-1 rounded-full bg-muted mt-1.5 shrink-0" />

              <p className="text-xs text-secondary leading-relaxed">
                {line.replace("- ", "")}
              </p>
            </div>
          );
        }

        if (
          line.startsWith("**") &&
          line.includes(":")
        ) {
          const [label, ...rest] = line
            .replace(/\*\*/g, "")
            .split(":");

          return (
            <div
              key={i}
              className="flex gap-2 mb-1"
            >
              <span className="text-xs text-muted shrink-0">
                {label}:
              </span>

              <span className="text-xs text-primary font-medium">
                {rest.join(":").trim()}
              </span>
            </div>
          );
        }

        if (line.trim()) {
          return (
            <p
              key={i}
              className="text-xs text-secondary leading-relaxed mb-2"
            >
              {line}
            </p>
          );
        }

        return null;

      })}
    </div>
  );
}

export default function Reports() {

  const sim = useSimulation();

  const qc = useQueryClient();

  const [selected, setSelected] = useState("");

  const {
    data: incidents = [],
  } = useQuery({
    queryKey: ["incidents"],
    queryFn: () =>
      api.get("/incidents/").then((r) => r.data),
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
    ? [
        simulatedIncident,
        ...incidents.filter(
          (i) =>
            i.incident_id !==
            simulatedIncident.incident_id
        ),
      ]
    : incidents;

  useEffect(() => {

    if (sim.currentAttack) {
      setSelected(sim.currentAttack.id);
      return;
    }

    if (
      !selected &&
      incidents.length
    ) {
      setSelected(
        incidents[0].incident_id
      );
    }

  }, [
    incidents,
    sim.currentAttack,
    selected,
  ]);

  const {
    data,
    isLoading,
    refetch,
    isFetching,
  } = useQuery({

    queryKey: ["report", selected],

    queryFn: () =>
      api
        .get(`/reports/${selected}`)
        .then((r) => r.data),

    enabled:
      !!selected &&
      !(
        sim.running &&
        selected ===
          sim.currentAttack?.id
      ),

    staleTime: 0,
    gcTime: 0,
  });

  useEffect(() => {

    if (
      !sim.running &&
      sim.currentAttack &&
      selected ===
        sim.currentAttack.id
    ) {
      qc.invalidateQueries({
        queryKey: [
          "report",
          selected,
        ],
      });
    }

  }, [
    sim.running,
    selected,
    sim.currentAttack,
    qc,
  ]);

  const handleRegenerate = () => {

    qc.removeQueries({
      queryKey: ["report", selected],
    });

    refetch();

  };

  const download = () => {

    if (!data) return;

    const blob = new Blob(
      [data.markdown],
      {
        type: "text/markdown",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const a =
      document.createElement("a");

    a.href = url;

    a.download = `sentinelai-report-${selected}.md`;

    a.click();

    URL.revokeObjectURL(url);

  };

  const sections = parseMarkdown(
    data?.markdown
  );

  const severity =
    data?.markdown?.match(
      /Severity.*?\|\s*(\w+)/
    )?.[1] || "";

  const status =
    data?.markdown?.match(
      /Status.*?\|\s*(\w+)/
    )?.[1] || "";

  const confidence =
    data?.markdown?.match(
      /AI Confidence.*?\|\s*(\d+)/
    )?.[1] || "";

  return (<div className="p-6 space-y-5 max-w-5xl">

  {/* Header */}

  <div className="flex items-start justify-between">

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

    <div className="flex gap-2">

      <button
        onClick={handleRegenerate}
        disabled={sim.running || isFetching}
        className="flex items-center gap-2 bg-card border border-border text-secondary hover:text-primary px-3 py-2 rounded-xl text-sm transition disabled:opacity-40 shadow-card"
      >

        <RefreshCw
          size={13}
          className={isFetching ? "animate-spin" : ""}
        />

        {sim.running
          ? "Waiting for Containment..."
          : "Regenerate"}

      </button>

      {data && (

        <button
          onClick={download}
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

  {/* Live Simulation Banner */}

  {sim.running &&
    selected === sim.currentAttack?.id && (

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

              {sim.stage.replaceAll("_", " ")}

            </div>

          </div>

          <div>

            <div className="text-xs uppercase text-red-500">
              AI Prediction
            </div>

            <div className="font-semibold text-primary mt-1">

              {sim.prediction || "Analysing..."}

            </div>

          </div>

          <div>

            <div className="text-xs uppercase text-red-500">
              Confidence
            </div>

            <div className="font-semibold text-primary mt-1">

              {sim.confidence}%

            </div>

          </div>

        </div>

        <div className="mt-5 text-sm text-red-600">

          AI report generation will begin automatically after containment.

        </div>

      </div>

    )}

  {/* Incident Tabs */}

  <div className="flex gap-2 flex-wrap">

    {displayedIncidents.map((inc) => (

      <button
        key={inc.incident_id}
        onClick={() =>
          setSelected(inc.incident_id)
        }
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-mono transition border ${
          selected === inc.incident_id
            ? "text-white border-transparent shadow-md"
            : "bg-card border-border text-secondary hover:text-primary hover:border-primary/20 shadow-card"
        }`}
        style={
          selected === inc.incident_id
            ? {
                background: "#1f1f1f",
              }
            : {}
        }
      >

        {selected === inc.incident_id && (

          <div
            className={`w-1.5 h-1.5 rounded-full ${
              inc.severity === "critical"
                ? "bg-red-400"
                : "bg-orange-400"
            }`}
          />

        )}

        {inc.incident_id}

        {inc.simulated && (

          <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">

            LIVE

          </span>

        )}

      </button>

    ))}

  </div>

  {/* Loading */}

  {(isLoading || isFetching) && (

    <div className="space-y-3">

      {[...Array(6)].map((_, i) => (

        <div
          key={i}
          className="h-8 bg-card border border-border rounded-xl animate-pulse"
        />

      ))}

    </div>

  )}

  {/* Waiting for Report */}

  {sim.running &&
    selected === sim.currentAttack?.id && (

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

          The report will automatically appear after containment.

        </p>

      </div>

    )}

  {/* Report */}

  {data &&
    !isLoading &&
    !isFetching && (

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">

        {/* Banner */}

        <div
          className="border-b border-border px-6 py-5"
          style={{
            background: "#1f1f1f",
          }}
        >

          <div className="flex items-start justify-between">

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

                  {data.incident_id}

                </span>

                {severity && (

                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                      SEV_STYLE[
                        severity.toLowerCase()
                      ] || SEV_STYLE.medium
                    }`}
                  >

                    {severity.toUpperCase()}

                  </span>

                )}

                {status && (

                  <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">

                    {status}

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

                {new Date(
                  data.generated_at
                ).toLocaleString()}

              </div>

            </div>

          </div>

        </div>

        {/* Stats */}

        <div className="grid grid-cols-4 border-b border-border bg-surface">

          {[
            {
              icon: AlertTriangle,
              label: "Incident",
              value: data.incident_id,
              color: "text-critical",
            },
            {
              icon: Target,
              label: "Techniques",
              value:
                data.markdown?.match(/`T\d+`/g)
                  ?.length || 0,
              color: "text-orange-600",
            },
            {
              icon: Activity,
              label: "Audit Steps",
              value:
                data.markdown?.match(/Step \d+/g)
                  ?.length || 0,
              color: "text-info",
            },
            {
              icon: Clock,
              label: "Report Time",
              value: new Date(
                data.generated_at
              ).toLocaleTimeString(),
              color: "text-low",
            },
          ].map(
            ({
              icon: Icon,
              label,
              value,
              color,
            }) => (
              <div
                key={label}
                className="flex items-center gap-3 px-5 py-3 border-r border-border last:border-0"
              >

                <Icon
                  size={14}
                  className={color}
                />

                <div>

                  <div className="text-xs text-muted">

                    {label}

                  </div>

                  <div
                    className={`text-sm font-semibold ${color}`}
                  >

                    {value}

                  </div>

                </div>

              </div>
            )
          )}

        </div>

        {/* Report Body starts here */}
                <div className="p-6">

          {sections.length ? (

            sections.map((section, index) => (
              <ReportSection
                key={index}
                section={section}
              />
            ))

          ) : (

            <div className="text-center py-10">

              <FileText
                size={42}
                className="mx-auto text-muted mb-4"
              />

              <h2 className="text-lg font-semibold text-primary">

                No Report Available

              </h2>

              <p className="text-secondary mt-2">

                SentinelAI has not generated a report for this incident yet.

              </p>

            </div>

          )}

        </div>

        {/* Footer */}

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

              {data.incident_id}

            </div>

          </div>

        </div>

      </div>

    )}

    {/* Empty State */}

    {!sim.running &&
      !isLoading &&
      !isFetching &&
      !data && (

        <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">

          <FileText
            size={44}
            className="mx-auto text-muted mb-4"
          />

          <h2 className="text-lg font-semibold text-primary">

            No Report Available

          </h2>

          <p className="text-secondary mt-2">

            Select an incident to view its AI-generated report.

          </p>

        </div>

      )}

  </div>

);

}