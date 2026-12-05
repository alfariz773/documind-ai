import pymupdf


def extract_text_from_pdf(file_path):
    pages = []

    with pymupdf.open(file_path) as document:

        for page_number, page in enumerate(
            document, start=1
        ):
            text = page.get_text("text").strip()

            if text:
                pages.append({
                    "page": page_number,
                    "text": text
                })

    return pages