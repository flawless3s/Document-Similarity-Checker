from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils.file_utils import extract_text_from_file
from utils.text_utils import *
import traceback

app = FastAPI(title="Document Similarity Checker", version="1.0")

# Allow your React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend URL later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Text-to-Text Similarity
# -----------------------------
class TextRequest(BaseModel):
    text1: str
    text2: str
    method: str = "cosine"

@app.post("/compare_texts")
async def compare_texts(req: TextRequest):
    d1, d2 = preprocess(req.text1), preprocess(req.text2)

    if req.method == "jaccard":
        score = jaccard_similarity(d1, d2)
    elif req.method == "dice":
        score = dice_similarity(d1, d2)
    elif req.method == "overlap":
        score = overlap_coefficient(d1, d2)
    elif req.method == "ngram":
        score = ngram_jaccard_similarity(d1, d2)
    else:
        idf = compute_idf([d1, d2])
        tfidf1, tfidf2 = compute_tf_idf(d1, idf), compute_tf_idf(d2, idf)
        score = cosine_similarity(tfidf1, tfidf2)

    return {"similarity_score": round(score, 4)}

# -----------------------------
# File-to-File Similarity
# -----------------------------
@app.post("/compare_files")
async def compare_files(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...),
    method: str = Form("cosine")
):
    try:
        text1 = extract_text_from_file(file1)
        text2 = extract_text_from_file(file2)

        d1, d2 = preprocess(text1), preprocess(text2)

        if method == "jaccard":
            score = jaccard_similarity(d1, d2)
        elif method == "dice":
            score = dice_similarity(d1, d2)
        elif method == "overlap":
            score = overlap_coefficient(d1, d2)
        elif method == "ngram":
            score = ngram_jaccard_similarity(d1, d2)
        else:
            idf = compute_idf([d1, d2])
            tfidf1, tfidf2 = compute_tf_idf(d1, idf), compute_tf_idf(d2, idf)
            score = cosine_similarity(tfidf1, tfidf2)

        return {"similarity_score": round(score, 4)}

    except Exception as e:
        traceback.print_exc()
        return {"error": str(e)}

