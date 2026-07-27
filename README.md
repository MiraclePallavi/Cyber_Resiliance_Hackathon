# 🛡️ Sentilix
### AI-Driven Cyber Resilience Platform for Critical National Infrastructure

<p align="center">

![Python](https://img.shields.io/badge/Python-3.11-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![React](https://img.shields.io/badge/React-18-61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![MITRE ATT&CK](https://img.shields.io/badge/MITRE-ATT%26CK-red)
![RAG](https://img.shields.io/badge/RAG-FAISS-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

</p>

---

## 📌 Overview

SentinelAI is an **AI-powered Cyber Resilience Platform** designed for **Critical National Infrastructure (CNI)** such as healthcare, power grids, transportation, banking, and government organizations.

Unlike traditional SIEM dashboards that overwhelm analysts with thousands of alerts, SentinelAI automatically investigates incidents using a multi-agent AI pipeline, explains its reasoning with grounded evidence, predicts attacker behavior, recommends response actions, and generates professional incident reports.

---

## 🚨 Problem Statement

Modern Security Operations Centers face several challenges:

- Massive alert fatigue
- Slow manual investigations
- Lack of explainable AI
- Fragmented security tools
- No prediction of attacker progression
- Limited visibility into AI reasoning

SentinelAI addresses these challenges by providing a transparent AI investigation pipeline with human-in-the-loop decision making.

---

# ✨ Key Features

## 🔍 AI Behavioral Anomaly Detection

Detects suspicious activities using machine learning models trained on real-world intrusion datasets.

---

## 🎯 MITRE ATT&CK Mapping

Automatically maps observed attacker behaviors to MITRE ATT&CK techniques and tactics.

---

## 📚 Threat Intelligence RAG

Retrieves contextual information from

- MITRE ATT&CK
- CERT-In Advisories
- Security Knowledge Base

using FAISS semantic search.

---

## 🤖 Explainable AI

Generates grounded explanations for every incident using LLMs.

No hallucinated responses.

Every explanation is backed by retrieved evidence.

---

## 📈 Attack Prediction

Predicts probable attacker progression and future MITRE techniques.

---

## 🛡 Response Recommendation Engine

Generates evidence-backed containment recommendations with analyst approval workflow.

---

## 🔁 Live AI Attack Simulation

Simulates realistic cyber attacks including

- APT29
- BlackCat
- Insider Threat

allowing analysts to observe the AI investigation pipeline in real time.

---

## 📊 AI Investigation Reports

Automatically generates comprehensive Markdown incident reports containing

- Executive Summary
- Threat Intelligence
- MITRE Mapping
- Audit Trail
- Recommendations
- AI Assessment

---

## 🤖 AI Copilot

Natural language interface that allows analysts to ask questions such as

> Why is this incident critical?

> Explain T1003.

> What should I do next?

---

# 🏗 System Architecture

```
                    ┌────────────────────────────┐
                    │      Security Logs         │
                    │ Network • Endpoint • IAM   │
                    └─────────────┬──────────────┘
                                  │
                                  ▼
                  Behavioral Anomaly Detection
                                  │
                                  ▼
                    MITRE ATT&CK Mapping Engine
                                  │
                                  ▼
                Threat Intelligence Retrieval (RAG)
                                  │
                                  ▼
                  AI Explanation (LLM + Evidence)
                                  │
                                  ▼
                   Attack Progression Prediction
                                  │
                                  ▼
                Response Recommendation Engine
                                  │
                                  ▼
             Human Approval & Incident Reporting
                                  │
                                  ▼
               React SOC Dashboard + AI Copilot
```

---

# 🧠 AI Pipeline

The investigation pipeline consists of multiple specialized AI agents.

1. Behavioral Analysis
2. Feature Engineering
3. MITRE Mapping
4. Threat Intelligence Retrieval
5. AI Explanation
6. Attack Prediction
7. Recommendation Generation
8. Report Generation

Every decision is recorded inside an audit trail.

---

# 🛠 Tech Stack

## Frontend

- React
- Vite
- TailwindCSS
- React Router
- React Query
- Framer Motion
- Lucide Icons

---

## Backend

- FastAPI
- Python
- MongoDB Atlas
- Pydantic

---

## AI & Machine Learning

- Isolation Forest
- Sentence Transformers
- FAISS
- Groq LLM
- Retrieval-Augmented Generation (RAG)

---

## Security Knowledge Base

- MITRE ATT&CK Enterprise
- CERT-In Advisories
- Threat Intelligence Documents

---

# 📂 Project Structure

```
CYBER-RESILIENCE-HACKATHON
│
├── backend/
│   ├── ai/
│   │   ├── agents/
│   │   ├── anomaly_detection/
│   │   ├── correlation/
│   │   ├── explainability/
│   │   ├── feature_engineering/
│   │   ├── impact/
│   │   ├── llm/
│   │   ├── mitre/
│   │   ├── prediction/
│   │   ├── preprocessing/
│   │   ├── rag/
│   │   ├── recommendation/
│   │   ├── replay/
│   │   └── threat_intelligence/
│   │
│   ├── api/
│   ├── app/
│   ├── core/
│   ├── database/
│   ├── schemas/
│   ├── services/
│   └── websocket/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── simulation/
│   │   └── App.jsx
│
├── knowledge_base/
│   ├── faiss/
│   ├── mitre/
│   ├── models/
│   ├── notebooks/
│   └── scripts/
│
├── deployment/
└── datasets/
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/SentinelAI.git

cd SentinelAI
```

---

## Backend Setup

```bash
cd backend

python -m venv .venv

source .venv/bin/activate
```

Windows

```bash
.venv\Scripts\activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run

```bash
uvicorn app.main:app --reload
```

Backend

```
http://localhost:8000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend

```
http://localhost:5173
```

---

# 📡 API Modules

- Authentication
- Dashboard
- Incidents
- MITRE
- Reports
- AI Copilot
- Live Simulation
- Replay Pipeline

---

# 📊 Datasets

Machine Learning

- CICIDS2017
- UNSW-NB15

Threat Intelligence

- MITRE ATT&CK Enterprise
- CERT-In Advisories

---

# 📈 Future Improvements

- Real-time log ingestion
- SOAR integration
- Splunk integration
- Microsoft Sentinel integration
- Multi-cloud deployment
- Continuous model retraining
- Live threat feeds
- Kubernetes deployment

---

# 👥 Team

Built during the **ET AI Hackathon** to demonstrate how AI can enhance cyber resilience through explainable intelligence, attack prediction, and human-in-the-loop decision making.


---

## ⭐ If you found this project interesting, consider giving it a star.
