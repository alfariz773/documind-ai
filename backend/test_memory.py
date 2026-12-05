from app.database import init_db

from app.services.chat_history import (
    save_conversation,
    clear_chat_history
)

from app.services.query_rewriter import (
    rewrite_question
)


init_db()

document_id = "memory_test_document"

clear_chat_history(document_id)

try:

    save_conversation(
        document_id=document_id,
        question="Who is the project director?",
        answer="The project director is Maya Chen.",
        sources=[]
    )

    questions = [
        "What is her responsibility?",
        "What is her name?",
        "What is the project budget?",
        "Where is the project located?",
        "Who is she?"
    ]

    for question in questions:

        print("\n" + "=" * 50)

        rewritten = rewrite_question(
            question,
            document_id
        )

        print("Input:", question)

        print("Output:", rewritten)

finally:

    clear_chat_history(document_id)

    print("\nMemory test completed.")