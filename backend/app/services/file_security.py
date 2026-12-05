
import pymupdf

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_PAGES = 100
MAX_TEXT_LENGTH = 500_000


class FileValidationError(Exception):
    pass


def validate_pdf(filename: str, content: bytes):

    if not filename.lower().endswith(".pdf"):
        raise FileValidationError(
            "Only PDF files are allowed."
        )

    if not content:
        raise FileValidationError(
            "The uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE:
        raise FileValidationError(
            "Maximum file size is 10 MB."
        )

    if not content.startswith(b"%PDF-"):
        raise FileValidationError(
            "Invalid PDF file."
        )

    try:
        with pymupdf.open(
            stream=content,
            filetype="pdf"
        ) as document:

            if document.needs_pass:
                raise FileValidationError(
                    "Password-protected PDFs are not supported."
                )

            if document.is_repaired:
                raise FileValidationError(
                    "The PDF is damaged or corrupted."
                )

            if not 1 <= document.page_count <= MAX_PAGES:
                raise FileValidationError(
                    f"PDF must contain 1 to {MAX_PAGES} pages."
                )

            pages = []
            total_characters = 0

            for index, page in enumerate(document, start=1):

                text = page.get_text("text").strip()

                total_characters += len(text)

                if total_characters > MAX_TEXT_LENGTH:
                    raise FileValidationError(
                        "The document contains too much text."
                    )

                if text:
                    pages.append({
                        "page": index,
                        "text": text
                    })

            if not pages:
                raise FileValidationError(
                    "No readable text found in the PDF."
                )

            return pages

    except FileValidationError:
        raise

    except Exception as error:
        raise FileValidationError(
            "Unable to read the PDF file."
        ) from error
