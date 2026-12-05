from app.services.vector_store import search_chunks
from app.services.keyword_search import keyword_search

DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

question = "How many engineers are involved?"

semantic = search_chunks(
    query=question,
    document_id=DOCUMENT_ID,
    top_k=10
)

keyword = keyword_search(
    query=question,
    document_id=DOCUMENT_ID,
    top_k=10
)

print("\n--- SEMANTIC SEARCH ---")

for rank, chunk in enumerate(semantic, start=1):
    print(rank, "Page:", chunk["metadata"]["page"])

print("\n--- KEYWORD SEARCH ---")

for rank, chunk in enumerate(keyword, start=1):
    print(rank, "Page:", chunk["metadata"]["page"])