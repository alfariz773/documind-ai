from app.services.vector_store import search_chunks


while True:

    question = input("\nAsk a question: ")

    if question.strip().lower() == "exit":
        break

    if not question.strip():
        continue

    # results = search_chunks(question)
    results = search_chunks(question, top_k=3)

    print("\nSearch results:")

    for index, result in enumerate(results, start=1):

        print(f"\nResult {index}")

        print("Filename:", result["metadata"]["filename"])

        print("Page:", result["metadata"]["page"])

        print("Distance:", result["distance"])

        print("Content:", result["text"])

        print("-" * 50)