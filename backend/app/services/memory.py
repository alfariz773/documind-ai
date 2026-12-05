from app.services.chat_history import get_chat_history


MAX_HISTORY_MESSAGES = 6
MAX_MESSAGE_LENGTH = 600


def get_recent_history(
    document_id,
    limit=MAX_HISTORY_MESSAGES
):

    if not document_id or limit <= 0:
        return []

    history = get_chat_history(document_id)

    return history[-limit:]


def format_chat_history(messages):

    if not messages:
        return ""

    formatted_messages = []

    for message in messages:

        role = (
            "User"
            if message["role"] == "user"
            else "Assistant"
        )

        content = message["content"][
            :MAX_MESSAGE_LENGTH
        ]

        formatted_messages.append(
            f"{role}: {content}"
        )

    return "\n".join(formatted_messages)