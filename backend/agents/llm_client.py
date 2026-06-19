import os
import requests
import logging
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

AIML_API_KEY = os.getenv("AIML_API_KEY")
BASE_URL = "https://api.aimlapi.com/v1/chat/completions"
MODEL = "claude-sonnet-4-6"


def call_llm(system_prompt: str, messages: list) -> str:
    headers = {
        "Authorization": f"Bearer {AIML_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            *messages
        ]
    }

    response = requests.post(BASE_URL, headers=headers, json=payload)
    response.raise_for_status()
    result = response.json()
    content = result["choices"][0]["message"]["content"]
    logger.info(f"LLM response received ({len(content)} chars)")
    return content