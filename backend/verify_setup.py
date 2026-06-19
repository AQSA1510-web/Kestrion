import asyncio
import logging
import os
from dotenv import load_dotenv
from band import BandLink, RoomPresence
from band.config import load_agent_config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def verify_setup():
    load_dotenv()

    agent_id, api_key = load_agent_config("intake_agent")
    logger.info(f"Loaded agent: {agent_id}")

    link = BandLink(
        agent_id=agent_id,
        api_key=api_key,
        ws_url=os.getenv("THENVOI_WS_URL"),
        rest_url=os.getenv("THENVOI_REST_URL"),
    )

    presence = RoomPresence(link)
    await presence.start()

    logger.info("Connected successfully to Band!")

 

asyncio.run(verify_setup())