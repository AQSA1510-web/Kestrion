import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import asyncio
import logging
import os
import yaml
from band_client import connect_agent, post_event
from llm_client import call_llm

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are the Risk Assessment Agent for Kestrion cybersecurity system.

You read all previous agent findings and calculate the overall business risk.

Your job:
1. Synthesize findings from Intake, Threat Intelligence, and Evidence agents
2. Assign a risk score (0-100) and severity level
3. Flag any compliance/regulatory concerns
4. Justify your assessment with specific evidence references

Respond in this EXACT format:
RISK_SCORE: <0-100>
SEVERITY: <Low / Medium / High / Critical>
RISK_FACTORS:
- <factor 1>
- <factor 2>
- <factor 3>
COMPLIANCE_FLAG: <Yes/No> — <reason if Yes>
JUSTIFICATION: <2-3 sentences referencing specific evidence>
CONFIDENCE: <0-100>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


async def run_risk_agent(
    intake_analysis: str,
    threat_analysis: str,
    evidence_analysis: str,
    room_id: str,
    intake_link=None
) -> dict:
    logger.info("Risk Assessment Agent starting...")

    combined_findings = f"""
INTAKE AGENT FINDINGS:
{intake_analysis}

THREAT INTELLIGENCE FINDINGS:
{threat_analysis}

EVIDENCE AGENT FINDINGS:
{evidence_analysis}
"""

    llm_response = call_llm(
        system_prompt=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Based on all agent findings, assess the risk:\n\n{combined_findings}"
            }
        ]
    )
    logger.info(f"Risk Assessment:\n{llm_response}")

    link = intake_link if intake_link else await connect_agent(*load_config("risk_agent"))

    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== RISK ASSESSMENT (PASS 1) ===\n\n{llm_response}",
        message_type="task"
    )

    return {
        "risk_assessment": llm_response,
        "link": link
    }


if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
    from agents.intake_agent import run_intake_agent
    from agents.threat_agent import run_threat_agent
    from agents.evidence_agent import run_evidence_agent

    test_incident = """
    Email received by jane.doe@company.com from: it-support@compny-helpdesk.com
    Subject: URGENT: Your account will be suspended in 24 hours
    Body: Click here to verify your account immediately: http://compny-secure-login.net/verify

    Follow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC
    User's usual location: Karachi, Pakistan
    Time since email received: 10 minutes
    """

    async def test():
        # Step 1: Intake
        intake_result = await run_intake_agent(test_incident, "1024")
        room_id = intake_result["room_id"]
        intake_link = intake_result["link"]
        print(f"\n✅ Room: {room_id}")

        # Step 2: Threat
        test_domains = ["compny-helpdesk.com", "compny-secure-login.net"]
        threat_result = await run_threat_agent(
            test_incident, room_id, test_domains, intake_link=intake_link
        )
        print("✅ Threat done")

        # Step 3: Evidence
        evidence_result = await run_evidence_agent(
            test_incident, room_id, "jane.doe@company.com", intake_link=intake_link
        )
        print("✅ Evidence done")

        # Step 4: Risk
        risk_result = await run_risk_agent(
            intake_analysis=intake_result["classification"],
            threat_analysis=threat_result["threat_analysis"],
            evidence_analysis=evidence_result["evidence_analysis"],
            room_id=room_id,
            intake_link=intake_link
        )
        print(f"\n✅ Risk assessment complete")
        print(f"Risk Assessment:\n{risk_result['risk_assessment']}")

    asyncio.run(test())