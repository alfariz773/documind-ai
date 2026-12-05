from app.services.rag import generate_answer


print("Welcome to DocuMind AI")
print("Type 'exit' to quit.")


while True:

    question = input("\nYou: ")

    if question.strip().lower() == "exit":
        break

    if not question.strip():
        continue

    print("\nDocuMind AI is thinking...")

    try:

        result = generate_answer(question)

        print("\nAI:", result["answer"])

        print("\nRetrieved sources:")

        for source in result["sources"]:

            print(
                f"- {source['filename']} "
                f"| Page {source['page']}"
            )

    except Exception as error:

        print("Error:", error)