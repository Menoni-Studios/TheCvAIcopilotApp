from PyPDF2 import PdfReader
import os
import tempfile


async def extract_text(file):
    filename = (file.filename or "").lower()
    contents = await file.read()

    suffix = ".docx" if filename.endswith(".docx") else ".pdf"
    temp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    try:
        temp.write(contents)
        temp.close()

        if filename.endswith(".docx"):
            from docx import Document

            doc = Document(temp.name)
            return "\n".join(p.text for p in doc.paragraphs)

        if filename.endswith(".pdf"):
            reader = PdfReader(temp.name)
            text = ""
            for page in reader.pages:
                text += page.extract_text() or ""
            return text

        raise ValueError("Only PDF and DOCX files are supported.")
    finally:
        try:
            os.unlink(temp.name)
        except OSError:
            pass
