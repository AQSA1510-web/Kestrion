from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import sys, os

sys.path.insert(0, os.path.dirname(__file__))
from pipeline import run_full_pipeline

app = FastAPI(title="Kestrion API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store results in memory (no DB needed for demo)
incidents = {}


class IncidentRequest(BaseModel):
    incident_text: str
    user_email: str
    domains: list[str]
    incident_id: str = None


class ApprovalRequest(BaseModel):
    incident_id: str
    approved: bool
    approver: str = "Security Team"


@app.get("/")
def root():
    return {"message": "Kestrion backend is running"}


@app.get("/incidents")
def get_incidents():
    return {"incidents": list(incidents.values())}


@app.get("/incidents/{incident_id}")
def get_incident(incident_id: str):
    if incident_id not in incidents:
        return {"error": "Incident not found"}
    return incidents[incident_id]


@app.post("/investigate")
async def investigate(req: IncidentRequest):
    result = await run_full_pipeline(
        incident_text=req.incident_text,
        user_email=req.user_email,
        domains=req.domains,
        incident_id=req.incident_id
    )
    incidents[result["incident_id"]] = result
    return result


@app.post("/approve")
def approve_incident(req: ApprovalRequest):
    if req.incident_id not in incidents:
        return {"error": "Incident not found"}
    incidents[req.incident_id]["status"] = (
        "APPROVED" if req.approved else "REJECTED"
    )
    incidents[req.incident_id]["approver"] = req.approver
    return {"message": f"Incident {req.incident_id} {'approved' if req.approved else 'rejected'}"}