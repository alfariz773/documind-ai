
import requests
import json
import time


OLLAMA_URL = "http://localhost:11434/api/chat"

start = time.perf_counter()

first_token_time = None

full_answer = ""


with requests.post(
    OLLAMA_URL,
    json={
        "model": "granite3.3:2b",
        "messages": [
            {
                "role": "user",
                "content": "Explain Python in three short sentences."
            }
        ],
        "stream": True,
        "options": {
            "temperature": 0.0,
            "num_predict": 150,
            "num_ctx": 4096
        }
    },
    stream=True,
    timeout=300
) as response:

    response.raise_for_status()

    print("\n--- STREAMING RESPONSE ---\n")

    for line in response.iter_lines():

        if not line:
            continue

        data = json.loads(line)

        if data.get("error"):
            raise RuntimeError(data["error"])

        content = data.get(
            "message", {}
        ).get("content", "")

        if content:

            if first_token_time is None:
                first_token_time = (
                    time.perf_counter() - start
                )

            print(content, end="", flush=True)

            full_answer += content

        if data.get("done"):
            break


total_time = time.perf_counter() - start

print("\n\n--- STREAMING PERFORMANCE ---")

if first_token_time is not None:
    print(
        "Time to first token:",
        round(first_token_time, 2),
        "seconds"
    )

print(
    "Total response time:",
    round(total_time, 2),
    "seconds"
)

print("Answer characters:", len(full_answer))
