import asyncio
import logging
import uuid
from agents.intake_agent import run_intake_agent
from agents.threat_agent import run_threat_agent
from agents.evidence_agent import run_evidence_agent
from agents.risk_agent import run_risk_agent
from agents.redteam_agent import run_redteam_debate
from agents.response_agent import run_response_agent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def run_full_pipeline(
    incident_text: str,
    user_email: str,
    domains: list,
    incident_id: str = None
) -> dict:

    if not incident_id:
        incident_id = str(uuid.uuid4())[:8].upper()

    logger.info(f"=== KESTRION PIPELINE STARTING — Incident #{incident_id} ===")

    # Step 1: Intake
    intake_result = await run_intake_agent(incident_text, incident_id)
    room_id = intake_result["room_id"]
    intake_link = intake_result["link"]
    logger.info(f"Room created: {room_id}")

    # Step 2: Threat
    threat_result = await run_threat_agent(
        incident_text, room_id, domains, intake_link=intake_link
    )

    # Step 3: Evidence
    evidence_result = await run_evidence_agent(
        incident_text, room_id, user_email, intake_link=intake_link
    )

    # Step 4: Risk Pass 1
    risk_result = await run_risk_agent(
        intake_analysis=intake_result["classification"],
        threat_analysis=threat_result["threat_analysis"],
        evidence_analysis=evidence_result["evidence_analysis"],
        room_id=room_id,
        intake_link=intake_link
    )

    # Step 5: Red Team Debate
    all_findings = f"""
{intake_result['classification']}
{threat_result['threat_analysis']}
{evidence_result['evidence_analysis']}
"""
    debate_result = await run_redteam_debate(
        risk_assessment=risk_result["risk_assessment"],
        all_findings=all_findings,
        room_id=room_id,
        intake_link=intake_link
    )

    # Step 6: Response + Executive Summary
    response_result = await run_response_agent(
        all_findings=all_findings,
        final_risk=debate_result["risk_rebuttal"],
        room_id=room_id,
        intake_link=intake_link
    )

    return {
        "incident_id": incident_id,
        "room_id": room_id,
        "intake": intake_result["classification"],
        "threat": threat_result["threat_analysis"],
        "evidence": evidence_result["evidence_analysis"],
        "risk": risk_result["risk_assessment"],
        "redteam_challenge": debate_result["redteam_challenge"],
        "risk_rebuttal": debate_result["risk_rebuttal"],
        "response": response_result["response_plan"],
        "status": "AWAITING_HUMAN_APPROVAL"
    }


if __name__ == "__main__":
    test_incident = """
    Email received by jane.doe@company.com from: it-support@compny-helpdesk.com
    Subject: URGENT: Your account will be suspended in 24 hours
    Body: Click here to verify your account immediately: http://compny-secure-login.net/verify

    Follow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC
    User's usual location: Karachi, Pakistan
    Time since email received: 10 minutes
    """

    result = asyncio.run(run_full_pipeline(
        incident_text=test_incident,
        user_email="jane.doe@company.com",
        domains=["compny-helpdesk.com", "compny-secure-login.net"],
        incident_id="1024"
    ))

    print("\n" + "="*50)
    print(f"✅ PIPELINE COMPLETE")
    print(f"📋 Incident: #{result['incident_id']}")
    print(f"🔗 Band Room: {result['room_id']}")
    print(f"⚡ Status: {result['status']}")
    print("="*50)