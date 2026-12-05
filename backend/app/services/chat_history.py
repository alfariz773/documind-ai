import json

from app.database import get_connection


def save_conversation(
    document_id,
    question,
    answer,
    sources
):

    with get_connection() as connection:

        connection.executemany("""
            INSERT INTO chat_messages (
                document_id,
                role,
                content,
                sources
            )
            VALUES (?, ?, ?, ?)
        """, [
            (
                document_id,
                "user",
                question,
                "[]"
            ),
            (
                document_id,
                "assistant",
                answer,
                json.dumps(sources)
            )
        ])


def get_chat_history(document_id):

    with get_connection() as connection:

        rows = connection.execute("""
            SELECT
                id,
                document_id,
                role,
                content,
                sources,
                created_at
            FROM chat_messages
            WHERE document_id = ?
            ORDER BY id ASC
        """, (document_id,)).fetchall()

    messages = []

    for row in rows:

        message = dict(row)

        message["id"] = str(message["id"])

        message["sources"] = json.loads(
            message["sources"]
        )

        messages.append(message)

    return messages


def clear_chat_history(document_id):

    with get_connection() as connection:

        cursor = connection.execute("""
            DELETE FROM chat_messages
            WHERE document_id = ?
        """, (document_id,))

        return cursor.rowcount