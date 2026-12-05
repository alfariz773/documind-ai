
import time

from app.services.rag_streaming import (
    generate_streaming_answer
)


DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

question = "What is the project budget?"

start = time.perf_counter()

final_result = None

print("Question:", question)

for event in generate_streaming_answer(
    question=question,
    document_id=DOCUMENT_ID
):

    if event["type"] == "status":

        print("\n\n[STATUS]", event["message"])

    elif event["type"] == "delta":

        print(
            event["content"],
            end="",
            flush=True
        )

    elif event["type"] == "final":

        final_result = event

        print("\n\n--- FINAL ANSWER ---")

        print("Answer:", event["answer"])
        print("Sources:", event["sources"])


assert final_result is not None

assert (
    "480,000" in final_result["answer"]
    or "480000" in final_result["answer"]
)

assert {
    source["page"]
    for source in final_result["sources"]
} == {3}

print(
    "\nTotal time:",
    round(time.perf_counter() - start, 2),
    "seconds"
)

print("\nRAG streaming test PASSED!")
