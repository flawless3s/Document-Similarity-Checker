import math
import string
from collections import Counter

def preprocess(text):
    text = text.lower()
    text = text.translate(str.maketrans('', '', string.punctuation))
    return text.split()

def jaccard_similarity(doc1, doc2):
    s1, s2 = set(doc1), set(doc2)
    return len(s1 & s2) / len(s1 | s2) if (s1 | s2) else 0

def dice_similarity(doc1, doc2):
    s1, s2 = set(doc1), set(doc2)
    return (2 * len(s1 & s2)) / (len(s1) + len(s2)) if (len(s1) + len(s2)) else 0

def overlap_coefficient(doc1, doc2):
    s1, s2 = set(doc1), set(doc2)
    return len(s1 & s2) / min(len(s1), len(s2)) if min(len(s1), len(s2)) else 0

def get_ngrams(words, n):
    return set(tuple(words[i:i+n]) for i in range(len(words)-n+1))

def ngram_jaccard_similarity(doc1, doc2, n=2):
    n1, n2 = get_ngrams(doc1, n), get_ngrams(doc2, n)
    return len(n1 & n2) / len(n1 | n2) if (n1 | n2) else 0

def compute_tf(words):
    tf = Counter(words)
    total = len(words)
    return {word: count / total for word, count in tf.items()}

def compute_idf(docs):
    N = len(docs)
    all_words = set(word for doc in docs for word in doc)
    idf = {}
    for word in all_words:
        containing = sum(1 for doc in docs if word in doc)
        idf[word] = math.log(N / (1 + containing))
    return idf

def compute_tf_idf(words, idf):
    tf = compute_tf(words)
    return {word: tf[word] * idf.get(word, 0) for word in tf}

def cosine_similarity(vec1, vec2):
    common = set(vec1.keys()) & set(vec2.keys())
    dot = sum(vec1[w] * vec2[w] for w in common)
    norm1 = math.sqrt(sum(v**2 for v in vec1.values()))
    norm2 = math.sqrt(sum(v**2 for v in vec2.values()))
    return dot / (norm1 * norm2) if norm1 and norm2 else 0
