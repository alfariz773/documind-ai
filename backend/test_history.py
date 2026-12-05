from app.database import init_db

from app.services.chat_history import (
    save_conversation,
    get_chat_history,
    clear_chat_history
)


init_db()

document_id = "test_history_document"

clear_chat_history(document_id)

save_conversation(
    document_id=document_id,
    question="What is the project budget?",
    answer="The project budget is €480,000.",
    sources=[
        {
            "filename": "project_aurora.pdf",
            "page": 3
        }
    ]
)

history = get_chat_history(document_id)

print("\nChat History:")

for message in history:

    print("\nRole:", message["role"])
    print("Content:", message["content"])
    print("Sources:", message["sources"])

assert len(history) == 2
assert history[0]["role"] == "user"
assert history[1]["role"] == "assistant"

assert get_chat_history("another_document") == []

print("\nDocument isolation test passed.")

deleted = clear_chat_history(document_id)

assert deleted == 2
assert get_chat_history(document_id) == []

print("Chat deletion test passed.")
print("All database tests passed.")