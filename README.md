# Document Similarity Checker

A small web app that compares two documents (text or files) using several text-similarity metrics. The project provides a React + Vite frontend (UI for uploading/pasting documents) and a FastAPI backend that implements multiple similarity methods (cosine TF-IDF, Jaccard, Dice, Overlap, and n-gram Jaccard).

Key ideas:

- Paste or upload two documents (supported: .txt, .pdf, .docx).
- Choose a similarity method.
- Backend returns a similarity score (0.0–1.0) which the frontend displays as a percentage.

## Features

- Compare raw text or uploaded documents.
- Multiple similarity methods:
  - cosine (TF–IDF cosine similarity)
  - jaccard (set Jaccard similarity)
  - dice (Dice coefficient)
  - overlap (overlap coefficient)
  - ngram (n-gram Jaccard, default n=2)
- File extraction for .txt, .pdf, .docx (backend uses PyPDF2 and python-docx).
- Simple, responsive UI built with React and Vite.

## Repo structure (important files)

- `backend/` - FastAPI backend
  - `main.py` - API endpoints `/compare_texts` and `/compare_files`
  - `requirements.txt` - Python dependencies
  - `utils/file_utils.py` - file text extraction helpers
  - `utils/text_utils.py` - preprocessing and similarity algorithms
- `src/` - React frontend (Vite)
  - `App.jsx` - main UI and API calls
- `package.json` - frontend scripts and deps

## API

1. POST /compare_texts

Request (application/json):

```
{
  "text1": "...",
  "text2": "...",
  "method": "cosine"   // optional: cosine|jaccard|dice|overlap|ngram
}
```

Response:

```
{
  "similarity_score": 0.8723
}
```

2. POST /compare_files

Form data (multipart/form-data):

- file1: uploaded file (or a text blob)
- file2: uploaded file (or a text blob)
- method: cosine|jaccard|dice|overlap|ngram (default: cosine)

Response same as above.

Supported file extensions: `.txt`, `.pdf`, `.docx`.

## Quick start (development)

Follow these steps to run the backend and frontend locally. Commands assume a Windows PowerShell environment.

1. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
# From inside backend/ run the server on port 8000
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

2. Frontend

Open a second terminal at the project root and run:

```powershell
npm install
npm run dev
```

The frontend will run with Vite (usually at http://localhost:5173). The frontend expects the backend to be available at http://localhost:8000 by default.

## Usage examples

Compare two text inputs (JSON):

```bash
curl -X POST "http://localhost:8000/compare_texts" \
  -H "Content-Type: application/json" \
  -d '{"text1":"This is a test.","text2":"This is a test too.","method":"cosine"}'
```

Compare two files with curl (multipart/form-data):

```bash
curl -X POST "http://localhost:8000/compare_files" \
  -F "file1=@/path/to/doc1.pdf" \
  -F "file2=@/path/to/doc2.pdf" \
  -F "method=ngram"
```

If you paste text into the frontend, it will be sent as a small text file when the backend `/compare_files` endpoint is used.

## Development notes

- Backend uses FastAPI. Core processing lives in `backend/utils/text_utils.py`:
  - `preprocess(text)` lowercases and strips punctuation then tokenizes on whitespace.
  - TF–IDF is computed across the two documents for cosine similarity.
- File extraction supports `.txt`, `.pdf`, `.docx` in `backend/utils/file_utils.py`.
- CORS in `backend/main.py` currently allows all origins (`allow_origins=["*"]`) for development — lock this down in production.

## Testing and validation

- Manual: use the frontend UI or the curl examples above to validate endpoints.
- Unit tests are not included; adding small pytest tests for `text_utils` functions is a recommended next step.

## Contributing

Feel free to open issues or create pull requests. Suggested improvements:

- Add unit tests for similarity functions.
- Add more robust file parsing (OCR for images/PDFs).
- Add authentication and rate-limiting for public deployments.

## License

This project does not include a license file in the repository. Add a `LICENSE` file if you want to make the project open-source.

---


