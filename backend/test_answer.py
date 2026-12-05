import time

from app.services.rag import generate_answer

DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

question = "What is the project budget?"

start = time.perf_counter()

result = generate_answer(
    question=question,
    document_id=DOCUMENT_ID
)

end = time.perf_counter()

print("Question:", question)
print("Answer:", result["answer"])
print("Sources:", result["sources"])
print("Response time:", round(end - start, 2), "seconds")