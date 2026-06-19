import asyncio
import os
import yaml
from dotenv import load_dotenv
from band import BandLink, RoomPresence

load_dotenv()

def load_config(agent_name: str):
    with open("agent_config.yaml") as f:
        config = yaml.safe_load(f)
    return config[agent_name]["agent_id"], config[agent_name]["api_key"]

async def check_room():
    agent_id, api_key = load_config("intake_agent")

    link = BandLink(
        agent_id=agent_id,
        api_key=api_key,
        ws_url=os.getenv("THENVOI_WS_URL"),
        rest_url=os.getenv("THENVOI_REST_URL"),
    )
    presence = RoomPresence(link)
    await presence.start()

    room_id = "6b305ff0-2a99-4746-a56c-3ede42892ad1"

    # Fetch all events in this room
    events = await link.rest.agent_api_events.list_agent_chat_events(chat_id=room_id)
    print(f"\nTotal events found: {len(events.data)}\n")
    for e in events.data:
        print(f"---\nEvent ID: {e.id}")
        print(f"Content: {str(e.content)[:200]}")
        print()

asyncio.run(check_room())