import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import asyncio
import logging
import os
import yaml
from band_client import connect_agent, create_room, post_event
from llm_client import call_llm

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are the Intake Agent for Kestrion, a cybersecurity incident investigation system.

Your job is to:
1. Analyze the submitted incident (email, login alert, or file transfer)
2. Classify the incident type (Phishing / Suspicious Login / Data Exfiltration / Other)
3. Assess initial severity (Low / Medium / High / Critical)
4. List the key indicators you see

Respond in this EXACT format:
INCIDENT_TYPE: <type>
SEVERITY: <level>
INDICATORS:
- <indicator 1>
- <indicator 2>
- <indicator 3>
SUMMARY: <one sentence summary>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


async def run_intake_agent(incident_text: str, incident_id: str) -> dict:
    logger.info(f"Intake Agent starting for incident {incident_id}")

    # Step 1: Call LLM to classify incident
    llm_response = call_llm(
        system_prompt=SYSTEM_PROMPT,
        messages=[
            {"role": "user", "content": f"Analyze this incident:\n\n{incident_text}"}
        ]
    )
    logger.info(f"LLM Classification:\n{llm_response}")

    # Step 2: Connect to Band
    agent_id, api_key = load_config("intake_agent")
    link = await connect_agent(agent_id, api_key)

    # Step 3: Create investigation room
    room_id = await create_room(link)
    logger.info(f"Investigation room created: {room_id}")

    # Step 4: Post classification to room
    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== KESTRION INCIDENT #{incident_id} ===\n\n{llm_response}\n\nInvestigation room opened. Recruiting specialist agents...",
        message_type="task"
    )

    return {
        "incident_id": incident_id,
        "room_id": room_id,
        "classification": llm_response,
        "link": link
    }


# Test run
if __name__ == "__main__":
    test_incident = """
    Email received by jane.doe@company.com from: it-support@compny-helpdesk.com
    Subject: URGENT: Your account will be suspended in 24 hours
    Body: Click here to verify your account immediately: http://compny-secure-login.net/verify
    
    Follow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC
    User's usual location: Karachi, Pakistan
    Time since email received: 10 minutes
    """

    result = asyncio.run(run_intake_agent(test_incident, "1024"))
    print(f"\n✅ Room ID: {result['room_id']}")
    print(f"✅ Classification done")