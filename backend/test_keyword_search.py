from app.services.keyword_search import keyword_search


DOCUMENT_ID = "7496af6a-e3da-4bd4-807c-2372b64a1844"


while True:

    question = input("\nEnter question (or exit): ")

    if question.lower() == "exit":
        break

    results = keyword_search(
        query=question,
        document_id=DOCUMENT_ID,
        top_k=3
    )

    if not results:
        print("No matching chunks found.")
        continue

    print("\n--- KEYWORD SEARCH RESULTS ---")

    for rank, result in enumerate(results, start=1):

        print(f"\nRank: {rank}")

        print(f"Page: {result['metadata']['page']}")

        print(
            f"BM25 Score: "
            f"{result['keyword_score']:.4f}"
        )

        print(f"Text: {result['text'][:300]}")

        print("-" * 50)