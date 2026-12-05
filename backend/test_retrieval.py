from app.services.vector_store import search_chunks
from app.services.hybrid_search import hybrid_search

DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

test_cases = [
    ("Who is the project director?", 1),
    ("How many engineers are involved?", 2),
    ("What is the project budget?", 3),
    ("How much water can SunDrop One produce daily?", 4),
    ("Where is the first field trial?", 5),
    ("How often should filters be replaced?", 6),
    ("What is the closing code?", 7)
]

semantic_correct = 0
hybrid_correct = 0

for question, expected_page in test_cases:

    semantic = search_chunks(
        query=question,
        document_id=DOCUMENT_ID,
        top_k=3
    )

    hybrid = hybrid_search(
        query=question,
        document_id=DOCUMENT_ID,
        top_k=3
    )

    semantic_page = (
        semantic[0]["metadata"]["page"]
        if semantic else None
    )

    hybrid_page = (
        hybrid[0]["metadata"]["page"]
        if hybrid else None
    )

    if semantic_page == expected_page:
        semantic_correct += 1

    if hybrid_page == expected_page:
        hybrid_correct += 1

    print(f"\nQuestion: {question}")
    print(f"Expected page: {expected_page}")
    print(f"Semantic search: {semantic_page}")
    print(f"Hybrid search: {hybrid_page}")
    print("-" * 50)

total = len(test_cases)

print("\n--- EVALUATION RESULTS ---")

print(
    f"Semantic Hit@1: "
    f"{semantic_correct / total * 100:.2f}%"
)

print(
    f"Hybrid Hit@1: "
    f"{hybrid_correct / total * 100:.2f}%"
)