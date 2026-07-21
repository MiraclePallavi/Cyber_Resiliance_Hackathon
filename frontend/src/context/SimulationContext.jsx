import { createContext, useContext, useEffect, useRef, useState } from "react";

const SimulationContext = createContext();

const TIMELINE = [
  {
    delay: 0,
    stage: "idle",
    threat: "LOW",
    incidentCount: 0,
    assetStatus: "normal",
    mitre: [],
    log: "System monitoring started",
  },

  {
    delay: 2000,
    stage: "execution",
    threat: "MEDIUM",
    incidentCount: 1,
    assetStatus: "suspicious",
    mitre: ["T1059"],
    confidence: 42,
    log: "PowerShell.exe launched",
  },

  {
    delay: 5000,
    stage: "credential_access",
    threat: "HIGH",
    incidentCount: 1,
    assetStatus: "at-risk",
    mitre: ["T1059", "T1003"],
    confidence: 67,
    log: "LSASS memory accessed",
  },

  {
    delay: 8000,
    stage: "prediction",
    threat: "HIGH",
    incidentCount: 1,
    assetStatus: "compromised",
    mitre: ["T1059", "T1003", "T1021"],
    confidence: 89,
    prediction: "Lateral Movement",
    log: "AI predicts Domain Controller compromise",
  },

  {
    delay: 12000,
    stage: "containment",
    threat: "LOW",
    incidentCount: 1,
    assetStatus: "contained",
    mitre: ["T1059", "T1003", "T1021"],
    confidence: 89,
    prediction: "Attack Contained",
    log: "Endpoint isolated successfully",
  },
];
const ATTACK_SCENARIOS = {
  apt29: {
    id: "INC-101",
  name: "APT29",
  title: "Credential Theft Detected",
  severity: "critical",
  actor: "APT29",
  target: "Domain Controller",

  },

  blackcat: {
    id: "LIVE-BLACKCAT",
    name: "BlackCat",
    title: "Ransomware Activity",
    severity: "critical",
    actor: "BlackCat",
    target: "File Server",
  },

  insider: {
    id: "LIVE-INSIDER",
    name: "Insider Threat",
    title: "Unauthorized Data Exfiltration",
    severity: "high",
    actor: "Employee",
    target: "HR Database",
  },
};
export function SimulationProvider({ children }) {
  const [running, setRunning] = useState(false);

  const [stage, setStage] = useState("idle");

  const [threat, setThreat] = useState("LOW");
 const [currentAttack, setCurrentAttack] = useState(null);
  const [incidentCount, setIncidentCount] = useState(0);

  const [assetStatus, setAssetStatus] = useState("normal");

  const [mitreTechniques, setMitreTechniques] = useState([]);

  const [confidence, setConfidence] = useState(0);

  const [prediction, setPrediction] = useState("");

  const [logs, setLogs] = useState([]);

  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const resetSimulation = () => {
    clearTimers();

    setRunning(false);

    setStage("idle");

    setThreat("LOW");

    setIncidentCount(0);

    setAssetStatus("normal");

    setMitreTechniques([]);

    setConfidence(0);

    setPrediction("");
    setCurrentAttack(null);
    setLogs([]);
  };

  const startSimulation = () => {
    resetSimulation();

    setRunning(true);
    setCurrentAttack({
  id: "INC-101",
  name: "APT29",
  title: "Credential Theft Detected",
  severity: "critical",
  actor: "APT29",
  target: "Domain Controller",
});
    TIMELINE.forEach((event) => {
      const timer = setTimeout(() => {
        setStage(event.stage);

        setThreat(event.threat);

        setIncidentCount(event.incidentCount);

        setAssetStatus(event.assetStatus);

        setMitreTechniques(event.mitre);

        setConfidence(event.confidence || 0);

        setPrediction(event.prediction || "");

        setLogs((prev) => [
          ...prev,
          {
            time: new Date().toLocaleTimeString(),
            message: event.log,
          },
        ]);

        if (event.stage === "containment") {
  const finishTimer = setTimeout(() => {
    setRunning(false);
  }, 3000);

  timers.current.push(finishTimer);
}
      }, event.delay);

      timers.current.push(timer);
    });
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  return (
    <SimulationContext.Provider
      value={{
          running,
  currentAttack,
  stage,
  threat,
  incidentCount,
  assetStatus,
  mitreTechniques,
  confidence,
  prediction,
  logs,
  startSimulation,
  resetSimulation,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  return useContext(SimulationContext);
}