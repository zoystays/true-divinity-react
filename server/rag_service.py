import json
import math
import os
import re
from pathlib import Path
from typing import Optional

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="True Divinity RAG Service")

RAG_PATH = Path(__file__).resolve().parent / "data" / "truedivinity-rag.json"
CHUNKS = []
IDF = {}
CHUNK_VECS = []

STOP_WORDS = {
    "the", "is", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with",
    "what", "who", "where", "when", "why", "how", "about", "are", "was", "were",
    "this", "that", "these", "those", "can", "you", "me", "my", "your", "it",
    "do", "does", "means", "meaning", "explain", "tell", "say", "tamil", "english",
}

EXPANSIONS = {
    "author": ["srichakra", "gnaneswar", "senthil", "1967", "november", "educationalist"],
    "aasiriyar": ["srichakra", "gnaneswar", "author", "senthil"],
    "birthday": ["november", "1967", "born", "dob", "birth"],
    "moksha": ["liberation", "salvation", "eternal", "soul", "rebirth"],
    "salvation": ["moksha", "liberation", "eternal", "soul", "rebirth"],
    "mukthi": ["moksha", "liberation", "salvation", "eternal", "soul"],
    "soul": ["atman", "athma", "energy", "afterlife"],
    "athma": ["soul", "atman", "energy"],
    "god": ["cosmic", "energy", "almighty", "divine"],
    "kadavul": ["god", "cosmic", "energy", "almighty"],
    "death": ["afterlife", "soul", "dispersal", "cremated", "buried"],
    "ஆசிரியர்": ["srichakra", "gnaneswar", "author"],
    "மோட்சம்": ["moksha", "liberation", "salvation", "soul"],
    "ஆத்மா": ["soul", "atman", "energy"],
    "கடவுள்": ["god", "cosmic", "energy", "almighty"],
}


def tokenize(text: str):
    tokens = re.findall(r"[\w\u0B80-\u0BFF]{2,}", text.lower())
    return [t for t in tokens if t not in STOP_WORDS]


def build_index():
    global CHUNKS, IDF, CHUNK_VECS
    if not RAG_PATH.exists():
        return
    raw = json.loads(RAG_PATH.read_text(encoding="utf-8"))
    CHUNKS = raw.get("chunks", [])
    df = {}
    doc_tfs = []
    for c in CHUNKS:
        hay = f"{c.get('volume', '')} {c.get('title', '')} {c.get('text', '')}"
        toks = tokenize(hay)
        tf = {}
        for t in toks:
            tf[t] = tf.get(t, 0) + 1
        doc_tfs.append(tf)
        for t in tf:
            df[t] = df.get(t, 0) + 1
    n = max(len(CHUNKS), 1)
    IDF = {t: math.log((n + 1) / (cnt + 1)) + 1.0 for t, cnt in df.items()}
    CHUNK_VECS = []
    for tf in doc_tfs:
        vec = {t: cnt * IDF.get(t, 1.0) for t, cnt in tf.items()}
        norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
        CHUNK_VECS.append((vec, norm))


build_index()


class RetrieveRequest(BaseModel):
    query: str
    top_k: int = 4
    language: Optional[str] = None
    volume: Optional[int] = None
    chapter: Optional[int] = None


@app.get("/health")
def health():
    return {"status": "ok", "chunks": len(CHUNKS)}


@app.post("/retrieve")
def retrieve(req: RetrieveRequest):
    raw_toks = tokenize(req.query)
    if not raw_toks or not CHUNKS:
        return {"chunks": [], "top_score": 0.0, "count": 0}

    expanded = list(raw_toks)
    for t in raw_toks:
        if t in EXPANSIONS:
            expanded.extend(EXPANSIONS[t])

    q_tf = {}
    for t in expanded:
        q_tf[t] = q_tf.get(t, 0) + (2.0 if t in raw_toks else 1.0)
    q_vec = {t: w * IDF.get(t, 1.0) for t, w in q_tf.items()}
    q_norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0

    scored = []
    for idx, c in enumerate(CHUNKS):
        if req.language and c.get("language") and c.get("language") != req.language:
            continue
        vec, d_norm = CHUNK_VECS[idx]
        dot = sum(q_vec[t] * vec[t] for t in q_vec if t in vec)
        if dot <= 0:
            continue
        cos = dot / (q_norm * d_norm)
        # Scale to match Node.js score threshold expectations
        score = round(cos * 10.0, 4)
        matched = sum(1 for t in set(expanded) if t in vec)
        scored.append((score, matched, c))

    scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
    top = scored[: req.top_k]
    out_chunks = []
    for sc, mt, c in top:
        item = dict(c)
        item["_score"] = sc
        item["_matchedTerms"] = mt
        out_chunks.append(item)

    return {
        "chunks": out_chunks,
        "top_score": out_chunks[0]["_score"] if out_chunks else 0.0,
        "count": len(out_chunks),
    }
