export const attackTimeline = [
  {
    time: 0,
    type: "dashboard",
    incident: 0,
    threat: "LOW",
  },

  {
    time: 2000,
    type: "powershell",
    asset: "CBSE Main Server",
    status: "suspicious",
    mitre: "T1059",
    log: "PowerShell.exe launched",
  },

  {
    time: 5000,
    type: "credential",
    status: "at-risk",
    mitre: "T1003",
    log: "LSASS memory accessed",
  },

  {
    time: 8000,
    type: "prediction",
    prediction: "Lateral Movement",
    confidence: 89,
    log: "AI predicts Domain Controller compromise",
  },

  {
    time: 11000,
    type: "containment",
    status: "contained",
    log: "Endpoint isolated",
  },
];