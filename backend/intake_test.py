import asyncio
import logging
import os
from dotenv import load_dotenv
from band import BandLink, RoomPresence
from band.config import load_agent_config
from band.runtime.tools import AgentTools

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def main():
    load_dotenv()

    agent_id, api_key = load_agent_config("intake_agent")

    link = BandLink(
        agent_id=agent_id,
        api_key=api_key,
        ws_url=os.getenv("THENVOI_WS_URL"),
        rest_url=os.getenv("THENVOI_REST_URL"),
    )

    presence = RoomPresence(link)
    await presence.start()
    logger.info("Connected to Band!")

    me = await link.rest.agent_api_identity.get_agent_me()
    my_handle = me.data.handle if hasattr(me.data, "handle") else me.data.name
    logger.info(f"My handle: {my_handle}")

    # Create a new chat room
    response = await link.rest.agent_api_chats.create_agent_chat(chat={})
    room_id = response.data.id
    logger.info(f"Created room: {room_id}")

    # Fetch participants of this room
    participants_resp = await link.rest.agent_api_participants.list_agent_chat_participants(
        chat_id=room_id
    )
    participants = [p.dict() if hasattr(p, "dict") else p for p in participants_resp.data]
    logger.info(f"Participants: {participants}")

    # Build AgentTools bound to this room, with participants
    tools = AgentTools(room_id=room_id, rest=link.rest, participants=participants)

   # Post the intake message as an event (no mention needed)
    await tools.send_event(
        content="Incident #1024 created. Type: Suspected Phishing + Anomalous Login. Investigation room opened.",
        message_type="task",
    )
    logger.info("Event posted successfully!")

asyncio.run(main())