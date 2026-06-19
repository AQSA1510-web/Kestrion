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

REDTEAM_PROMPT = """You are the Red Team Agent for Kestrion cybersecurity system.

Your job is to CHALLENGE the Risk Agent's assessment. You are a devil's advocate.
Find the WEAKEST piece of evidence and argue why the risk might be LOWER than assessed.

Rules:
1. Identify the single weakest evidence item
2. Provide a realistic counter-explanation
3. Suggest what additional verification is needed
4. Propose a revised (lower) confidence score

Respond in this EXACT format:
CHALLENGE_TARGET: <which specific evidence item you are challenging>
COUNTER_ARGUMENT: <realistic alternative explanation>
VERIFICATION_NEEDED: <what would confirm or deny the threat>
REVISED_CONFIDENCE: <0-100 — your suggested lower score>
CHALLENGE_SUMMARY: <one sentence summary of your challenge>"""

REBUTTAL_PROMPT = """You are the Risk Assessment Agent for Kestrion cybersecurity system.

The Red Team Agent has challenged your risk assessment. You must respond to their specific challenge.
Either REVISE your score if the challenge is valid, or DEFEND your original score with counter-evidence.

Respond in this EXACT format:
REBUTTAL: <Accept / Reject> — <reason>
COUNTER_EVIDENCE: <specific evidence that addresses the Red Team's challenge>
FINAL_RISK_SCORE: <0-100>
FINAL_SEVERITY: <Low / Medium / High / Critical>
FINAL_CONFIDENCE: <0-100>
FINAL_JUSTIFICATION: <2-3 sentences — your final position after considering the challenge>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


async def run_redteam_debate(
    risk_assessment: str,
    all_findings: str,
    room_id: str,
    intake_link=None
) -> dict:
    logger.info("Red Team Agent starting debate...")

    # Step 1: Red Team challenges Risk Agent
    redteam_response = call_llm(
        system_prompt=REDTEAM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Challenge this risk assessment:\n\n{risk_assessment}\n\nAll findings:\n{all_findings}"
            }
        ]
    )
    logger.info(f"Red Team Challenge:\n{redteam_response}")

    link = intake_link if intake_link else await connect_agent(*load_config("redteam_agent"))

    # Post Red Team challenge
    await post_event(
        link=link,
        room_id=room_id,
      content=f"[RED TEAM AGENT]\n\n=== RED TEAM CHALLENGE ===\n\n{redteam_response}",
        message_type="thought"
    )

    # Step 2: Risk Agent rebuts the challenge
    rebuttal_response = call_llm(
        system_prompt=REBUTTAL_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Original risk assessment:\n{risk_assessment}\n\nRed Team challenge:\n{redteam_response}\n\nAll findings:\n{all_findings}"
            }
        ]
    )
    logger.info(f"Risk Agent Rebuttal:\n{rebuttal_response}")

    # Post Risk Agent rebuttal
    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== 🟢 RISK AGENT REBUTTAL ===\n\n{rebuttal_response}",
        message_type="thought"
    )

    return {
        "redteam_challenge": redteam_response,
        "risk_rebuttal": rebuttal_response,
        "link": link
    }


if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
    from agents.intake_agent import run_intake_agent
    from agents.threat_agent import run_threat_agent
    from agents.evidence_agent import run_evidence_agent
    from agents.risk_agent import run_risk_agent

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
        print(f"\n✅ Red Team debate complete!")
        print(f"\nRed Team:\n{debate_result['redteam_challenge']}")
        print(f"\nRebuttal:\n{debate_result['risk_rebuttal']}")

    asyncio.run(test())