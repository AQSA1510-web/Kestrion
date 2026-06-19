import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("AIML_API_KEY")

url = "https://api.aimlapi.com/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

payload = {
    "model": "claude-sonnet-4-6",
    "messages": [
        {"role": "user", "content": "Say hello in one short sentence."}
    ]
}

response = requests.post(url, headers=headers, json=payload)
print("Status code:", response.status_code)
print(response.json())