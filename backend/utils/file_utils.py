import PyPDF2
import docx

def extract_text_from_file(file):
    filename = file.filename.lower()
    content = file.file.read()

    if filename.endswith(".txt"):
        return content.decode("utf-8")

    elif filename.endswith(".pdf"):
        reader = PyPDF2.PdfReader(file.file)
        text = "".join(page.extract_text() or "" for page in reader.pages)
        return text

    elif filename.endswith(".docx"):
        document = docx.Document(file.file)
        text = "\n".join(p.text for p in document.paragraphs)
        return text

    else:
        raise ValueError("Unsupported file type")
