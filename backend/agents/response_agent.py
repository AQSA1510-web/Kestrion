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

SYSTEM_PROMPT = """You are the Response & Executive Briefing Agent for Kestrion cybersecurity system.

You generate the final action plan and executive summary based on all investigation findings.

Respond in this EXACT format:
ACTION_PLAN:
1. <immediate action — within 1 hour>
2. <short-term action — within 24 hours>
3. <follow-up action — within 1 week>

EXECUTIVE_SUMMARY:
<3-5 sentences suitable for C-level/board audience. No technical jargon. Cover: what happened, impact, what is being done, regulatory note if any.>

HUMAN_APPROVAL_REQUIRED: Yes
APPROVAL_ACTIONS:
- <action requiring human sign-off 1>
- <action requiring human sign-off 2>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


async def run_response_agent(
    all_findings: str,
    final_risk: str,
    room_id: str,
    intake_link=None
) -> dict:
    logger.info("Response & Executive Briefing Agent starting...")

    llm_response = call_llm(
        system_prompt=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Generate response plan based on:\n\nFINAL RISK ASSESSMENT:\n{final_risk}\n\nALL FINDINGS:\n{all_findings}"
            }
        ]
    )
    logger.info(f"Response Plan:\n{llm_response}")

    link = intake_link if intake_link else await connect_agent(*load_config("response_agent"))

    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== ✅ RESPONSE PLAN & EXECUTIVE SUMMARY ===\n\n{llm_response}\n\n⏳ AWAITING HUMAN APPROVAL...",
        message_type="task"
    )

    return {
        "response_plan": llm_response,
        "link": link
    }


if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
    from agents.intake_agent import run_intake_agent
    from agents.threat_agent import run_threat_agent
    from agents.evidence_agent import run_evidence_agent
    from agents.risk_agent import run_risk_agent
    from agents.redteam_agent import run_redteam_debate

    test_incident = """
    Email received by jane.doe@company.com from: it-support@compny-helpdesk.com
    Subject: URGENT: Your account will be suspended in 24 hours
    Body: Click here to verify your account immediately: http://compny-secure-login.net/verify

    Follow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC
    User's usual location: Karachi, Pakistan
    Time since email received: 10 minutes
    """

    async def test():
        print("🚀 Starting full Kestrion pipeline...\n")

        # Step 1: Intake
        intake_result = await run_intake_agent(test_incident, "1024")
        room_id = intake_result["room_id"]
        intake_link = intake_result["link"]
        print(f"✅ Intake done — Room: {room_id}")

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

        # Step 4: Risk Pass 1
        risk_result = await run_risk_agent(
            intake_analysis=intake_result["classification"],
            threat_analysis=threat_result["threat_analysis"],
            evidence_analysis=evidence_result["evidence_analysis"],
            room_id=room_id,
            intake_link=intake_link
        )
        print("✅ Risk Pass 1 done")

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
        print("✅ Red Team debate done")

        # Step 6: Response + Executive Summary
        response_result = await run_response_agent(
            all_findings=all_findings,
            final_risk=debate_result["risk_rebuttal"],
            room_id=room_id,
            intake_link=intake_link
        )
        print("✅ Response plan done")

        print("\n" + "="*50)
        print("🎯 FULL PIPELINE COMPLETE!")
        print(f"📋 Room ID: {room_id}")
        print("="*50)
        print("\nEXECUTIVE SUMMARY:")
        print(response_result["response_plan"])

    asyncio.run(test())