import os
import logging
from dotenv import load_dotenv
from band import BandLink, RoomPresence
from band.runtime.tools import AgentTools

load_dotenv()
logger = logging.getLogger(__name__)


async def connect_agent(agent_id: str, api_key: str):
    link = BandLink(
        agent_id=agent_id,
        api_key=api_key,
        ws_url=os.getenv("THENVOI_WS_URL"),
        rest_url=os.getenv("THENVOI_REST_URL"),
    )
    presence = RoomPresence(link)
    await presence.start()
    logger.info(f"Agent {agent_id} connected to Band")
    return link


async def create_room(link: BandLink) -> str:
    response = await link.rest.agent_api_chats.create_agent_chat(chat={})
    room_id = response.data.id
    logger.info(f"Room created: {room_id}")
    return room_id


async def get_participants(link: BandLink, room_id: str) -> list:
    resp = await link.rest.agent_api_participants.list_agent_chat_participants(
        chat_id=room_id
    )
    return [
        p.dict() if hasattr(p, "dict") else p
        for p in resp.data
    ]


async def post_event(link: BandLink, room_id: str, content: str, message_type: str = "task"):
    tools = AgentTools(room_id=room_id, rest=link.rest)
    await tools.send_event(
        content=content,
        message_type=message_type,
    )
    logger.info(f"Event posted to room {room_id}")


async def post_message(link: BandLink, room_id: str, content: str, participants: list, mention_handle: str):
    tools = AgentTools(room_id=room_id, rest=link.rest, participants=participants)
    await tools.send_message(
        content=content,
        mentions=[f"@{mention_handle}"],
    )
    logger.info(f"Message posted to room {room_id}")


async def join_room(link: BandLink, room_id: str):
    """Join an existing room so agent can post to it"""
    try:
        await link.rest.agent_api_chats.join_agent_chat(
            chat_id=room_id
        )
        logger.info(f"Agent joined room {room_id}")
    except Exception as e:
        logger.warning(f"Join room attempt: {e} — continuing anyway")


async def add_agent_to_room(link: BandLink, room_id: str, agent_handle: str):
    participants = await get_participants(link, room_id)
    tools = AgentTools(room_id=room_id, rest=link.rest, participants=participants)

    # Lookup peer by handle to get their ID
    peers_resp = await link.rest.agent_api_peers.list_agent_peers(
        not_in_chat=room_id, page=1, page_size=100
    )

    target_agent = None
    for peer in peers_resp.data:
        peer_dict = peer.dict() if hasattr(peer, "dict") else peer
        handle = peer_dict.get("handle", "")
        if agent_handle in handle or handle in agent_handle:
            target_agent = peer_dict
            break

    if not target_agent:
        logger.error(f"Agent {agent_handle} not found in peers")
        raise ValueError(f"Agent {agent_handle} not found in peers list")

    logger.info(f"Found peer: {target_agent['handle']} ({target_agent['id']})")

    # Add using ID
    await tools.add_participant(identifier=target_agent["id"])
    logger.info(f"Agent {agent_handle} added to room {room_id}")