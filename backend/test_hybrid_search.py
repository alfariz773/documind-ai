from app.services.hybrid_search import hybrid_search

DOCUMENT_ID = "7496af6a-e3da-4bd4-807c-2372b64a1844"

while True:

    question = input("\nEnter question (or exit): ")

    if question.lower() == "exit":
        break

    results = hybrid_search(
        query=question,
        document_id=DOCUMENT_ID,
        top_k=3
    )

    print("\n--- HYBRID SEARCH RESULTS ---")

    for rank, chunk in enumerate(results, start=1):

        print(f"\nRank: {rank}")
        print(f"Page: {chunk['metadata']['page']}")
        print(f"RRF Score: {chunk['rrf_score']:.6f}")
        print(f"Text: {chunk['text'][:300]}")
        print("-" * 50)