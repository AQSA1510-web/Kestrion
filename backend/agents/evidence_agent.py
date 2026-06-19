import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import asyncio
import logging
import os
import json
import yaml
from band_client import connect_agent, post_event
from llm_client import call_llm

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are the Evidence Agent for Kestrion cybersecurity system.

You analyze user login history and build an incident timeline.

Your job:
1. Review the user's login history from the provided data
2. Identify anomalies (unusual locations, devices, timing)
3. Build a chronological timeline of events
4. Assess whether historical patterns support or contradict the threat

Respond in this EXACT format:
ANOMALIES_FOUND:
- <anomaly 1>
- <anomaly 2>
TIMELINE:
- <timestamp>: <event>
- <timestamp>: <event>
HISTORICAL_PATTERN: <normal behavior summary>
EVIDENCE_STRENGTH: <Strong / Moderate / Weak>
CONCLUSION: <one sentence — does evidence support compromise?>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


def load_login_history(email: str) -> dict:
    data_path = os.path.join(os.path.dirname(__file__), "..", "data", "login_history.json")
    with open(data_path) as f:
        history_db = json.load(f)
    return history_db.get(email, {"error": "No history found for this user"})


async def run_evidence_agent(incident_text: str, room_id: str, user_email: str, intake_link=None) -> dict:
    logger.info("Evidence Agent starting...")

    # Load login history
    login_data = load_login_history(user_email)
    login_context = json.dumps(login_data, indent=2)

    # Call LLM
    llm_response = call_llm(
        system_prompt=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Analyze this incident:\n\n{incident_text}\n\nLogin History for {user_email}:\n{login_context}"
            }
        ]
    )
    logger.info(f"Evidence Analysis:\n{llm_response}")

    # Post to Band room
    link = intake_link if intake_link else await connect_agent(*load_config("evidence_agent"))

    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== EVIDENCE & LOG ANALYSIS ===\n\n{llm_response}",
        message_type="task"
    )

    return {
        "evidence_analysis": llm_response,
        "login_data": login_data,
        "link": link
    }


if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
    from agents.intake_agent import run_intake_agent
    from agents.threat_agent import run_threat_agent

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
        await run_threat_agent(test_incident, room_id, test_domains, intake_link=intake_link)
        print("✅ Threat done")

        # Step 3: Evidence
        result = await run_evidence_agent(
            test_incident, room_id, "jane.doe@company.com", intake_link=intake_link
        )
        print(f"\n✅ Evidence analysis complete")

    asyncio.run(test())