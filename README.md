# 🛡️ Kestrion — Multi-Agent Cyber Investigation Command Center

> **Band Hackathon 2026 — Track 3: Regulated & High-Stakes Workflows**
> Built by **Team Shaheen** 🦅

---

## What is Kestrion?

Kestrion is a multi-agent AI system that investigates cybersecurity incidents in real time. When a suspicious email, login alert, or security threat is submitted, six specialized AI agents collaborate through Band to investigate, debate, and respond — before a human needs to act.

Instead of relying on a single AI giving one confident answer, Kestrion's agents **disagree, challenge each other, and resolve conflicts** — exactly like a real security team would.

---

## The Problem

Modern organizations face thousands of security alerts daily. Investigating each one requires:
- Threat analysis
- Log review
- Risk assessment
- Compliance checks
- Response planning
- Executive reporting

This process is **manual, fragmented, and slow.**

---

## Our Solution

Six AI agents collaborate through **Band rooms** in real time:

| Agent | Role |
|-------|------|
| 🔵 **Intake Agent** | Classifies incident, creates Band investigation room |
| 🟣 **Threat Intelligence Agent** | Analyzes domains, URLs, phishing indicators |
| 🟢 **Evidence Agent** | Reviews login history, builds incident timeline |
| 🟠 **Risk Assessment Agent** | Calculates risk score (0-100) and severity |
| 🔴 **Red Team Agent** | Challenges the weakest evidence — forces debate |
| 🔵 **Response Agent** | Generates action plan + executive summary |

### The Key Differentiator: Real Agent Debate

Most multi-agent systems have agents that simply agree and summarize. Kestrion's **Red Team Agent actively challenges** the Risk Agent's assessment — identifying weak evidence and forcing a rebuttal. The final risk score emerges from genuine AI-to-AI reasoning, not a fixed pipeline.
Risk Agent: "RISK_SCORE: 97 — CRITICAL"

Red Team:   "Challenge: The login location is weak evidence — could be VPN"

Risk Agent: "Rebuttal: Even discounting location, domain typosquatting

alone confirms phishing. Score adjusted to 93 — still CRITICAL"

This debate happens **live in a Band room**, visible to all participants.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Agent Collaboration** | Band SDK + Band REST API |
| **AI/LLM** | Claude (via AI/ML API) |
| **Backend** | FastAPI (Python) |
| **Frontend** | Next.js + Tailwind CSS |
| **Icons** | Lucide React |
| **Agent Communication** | Band Rooms (real-time event posting) |

---

## Features

- 🔴 **Live Agent Feed** — Watch agents investigate in real time
- ⚔️ **Red Team Debate** — AI agents challenge each other's conclusions
- 📊 **Risk Score Visualization** — Animated circular gauge (0-100)
- ⏱️ **Investigation Timeline** — Full audit trail of every agent action
- ✅ **Human-in-the-Loop Approval** — Critical actions require human sign-off
- 🔗 **Band Room Integration** — Every investigation creates a real Band room
- ⚠️ **Compliance Flagging** — GDPR/regulatory obligations auto-detected
- 🎯 **Multiple Threat Types** — Phishing, suspicious login, data exfiltration

---

## How It Works
User submits incident (email / login alert)

↓

Intake Agent → Creates Band Room → Posts classification

↓

Threat Agent → Domain analysis → Posts findings

↓

Evidence Agent → Login history check → Posts timeline

↓

Risk Agent (Pass 1) → Posts risk score

↓

Red Team Agent → Challenges weakest evidence

↓

Risk Agent (Pass 2) → Defends or revises score

↓

Response Agent → Action plan + Executive summary

↓

Human Reviewer → Approve / Reject

---

## Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- Band account + API key
- AI/ML API account + API key

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

Create `backend/.env`:
AIML_API_KEY=your_aimlapi_key

BAND_API_KEY=your_band_rest_api_key

THENVOI_REST_URL=https://app.band.ai/

THENVOI_WS_URL=wss://app.band.ai/api/v1/socket/websocket

Create `backend/agent_config.yaml`:
```yaml
intake_agent:
  agent_id: "your_intake_agent_id"
  api_key: "your_intake_agent_api_key"
threat_agent:
  agent_id: "your_threat_agent_id"
  api_key: "your_threat_agent_api_key"
# ... (add all 6 agents)
```

Run backend:
```bash
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`

---

## Demo

### Quick Test
1. Open Command Center (`/dashboard`)
2. Click **"LOAD DEMO INCIDENT"**
3. Click **"LAUNCH INVESTIGATION"**
4. Watch 6 agents investigate in real time
5. Review findings and click **APPROVE**

### What You'll See
- Intake Agent classifies the threat (Phishing, Critical)
- Threat Agent detects typosquatting (99% confidence)
- Evidence Agent builds a timeline from login history
- Risk Agent assigns score: 97/100 CRITICAL
- Red Team Agent challenges: "Login location could be VPN"
- Risk Agent rebuts: "Domain evidence alone confirms threat — 95/100"
- Response Agent generates containment plan
- Human approves → Incident resolved

---

## Project Structure
Kestrion/

├── backend/

│   ├── agents/

│   │   ├── intake_agent.py

│   │   ├── threat_agent.py

│   │   ├── evidence_agent.py

│   │   ├── risk_agent.py

│   │   ├── redteam_agent.py

│   │   ├── response_agent.py

│   │   ├── band_client.py

│   │   └── llm_client.py

│   ├── data/

│   │   ├── domain_reputation.json

│   │   └── login_history.json

│   ├── pipeline.py

│   └── main.py

└── frontend/

└── app/

├── page.tsx          (Landing page)

└── dashboard/

└── page.js       (Command Center)

---

## Why Kestrion Stands Out

| Feature | Single AI Assistant | Kestrion |
|---------|-------------------|----------|
| Analysis | One response | 6 specialized agents |
| Confidence | Always certain | Calibrated with debate |
| Transparency | Black box | Full reasoning trace |
| Collaboration | None | Real Band room per incident |
| Human oversight | Optional | Required for critical actions |
| Disagreement | Never | Built-in Red Team challenge |

---

## Team Shaheen 🦅

Built with ❤️ from Pakistan for Band Hackathon 2026

*"AI Agents That Investigate Cyber Threats Together — Before Humans Need To."*
