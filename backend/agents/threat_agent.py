import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import asyncio
import logging
import os
import json
import yaml
from band_client import connect_agent, post_event, add_agent_to_room
from llm_client import call_llm

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are the Threat Intelligence Agent for Kestrion cybersecurity system.

You analyze cybersecurity incidents and evaluate threat indicators using domain reputation data.

Your job:
1. Analyze the incident and domain reputation data provided
2. Identify phishing patterns, typosquatting, malicious URLs
3. Assign a threat confidence score (0-100)
4. List specific threat indicators found

Respond in this EXACT format:
THREAT_CLASSIFICATION: <Phishing / Malware / Suspicious / Benign>
CONFIDENCE_SCORE: <0-100>
THREAT_INDICATORS:
- <indicator 1>
- <indicator 2>
- <indicator 3>
DOMAIN_ANALYSIS: <analysis of domains found in incident>
VERDICT: <one sentence conclusion>"""


def load_config(agent_name: str):
    config_path = os.path.join(os.path.dirname(__file__), "..", "agent_config.yaml")
    with open(config_path) as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]


def load_domain_reputation(domains: list) -> dict:
    data_path = os.path.join(os.path.dirname(__file__), "..", "data", "domain_reputation.json")
    with open(data_path) as f:
        reputation_db = json.load(f)
    result = {}
    for domain in domains:
        if domain in reputation_db:
            result[domain] = reputation_db[domain]
        else:
            result[domain] = {
                "registered_days_ago": "unknown",
                "is_typosquat": False,
                "threat_score": 0,
                "known_phishing": False
            }
    return result


async def run_threat_agent(incident_text: str, room_id: str, domains: list, intake_link=None) -> dict:
    logger.info("Threat Intelligence Agent starting...")

    # Load domain reputation data
    domain_data = load_domain_reputation(domains)
    domain_context = json.dumps(domain_data, indent=2)

    # Call LLM with incident + domain data
    llm_response = call_llm(
        system_prompt=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Analyze this incident:\n\n{incident_text}\n\nDomain Reputation Data:\n{domain_context}"
            }
        ]
    )
    logger.info(f"Threat Analysis:\n{llm_response}")

    # Use intake_link if provided (already has room access), otherwise connect own link
    if intake_link:
        link = intake_link
        logger.info("Using intake_link to post threat analysis")
    else:
        agent_id, api_key = load_config("threat_agent")
        link = await connect_agent(agent_id, api_key)

    await post_event(
        link=link,
        room_id=room_id,
        content=f"=== THREAT INTELLIGENCE REPORT ===\n\n{llm_response}",
        message_type="task"
    )

    return {
        "threat_analysis": llm_response,
        "domain_data": domain_data,
        "link": link
    }


# Test run
if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
    from agents.intake_agent import run_intake_agent

    test_incident = """
    Email received by jane.doe@company.com from: it-support@compny-helpdesk.com
    Subject: URGENT: Your account will be suspended in 24 hours
    Body: Click here to verify your account immediately: http://compny-secure-login.net/verify

    Follow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC
    User's usual location: Karachi, Pakistan
    Time since email received: 10 minutes
    """

    async def test():
        # Step 1: Intake agent creates room
        intake_result = await run_intake_agent(test_incident, "1024")
        room_id = intake_result["room_id"]
        intake_link = intake_result["link"]
        print(f"\n✅ Room created: {room_id}")

        # Step 2: Add threat agent to room
        await add_agent_to_room(
            link=intake_link,
            room_id=room_id,
            agent_handle="aqsasaleem1510/threat-intelligence-agent"
        )
        print("✅ Threat agent added to room")

        # Step 3: Threat agent posts analysis using intake_link
        test_domains = ["compny-helpdesk.com", "compny-secure-login.net"]
        result = await run_threat_agent(
            test_incident, room_id, test_domains, intake_link=intake_link
        )
        print(f"\n✅ Threat analysis complete")

    asyncio.run(test())