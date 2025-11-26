# dataset_loader.py
import pandas as pd
import os
import chardet

CSV_PATH = os.path.join(os.path.dirname(__file__), "dataset", "cleaned_dataset.csv")

def detect_encoding(path, nbytes=20000):
    # try to detect encoding with chardet (if available)
    try:
        with open(path, "rb") as f:
            raw = f.read(nbytes)
        guess = chardet.detect(raw)
        return guess.get("encoding", "utf-8")
    except Exception:
        return "utf-8"

def get_dataset():
    print(f"Loading dataset from: {CSV_PATH}")
    if not os.path.exists(CSV_PATH):
        raise FileNotFoundError(f"{CSV_PATH} not found")
    enc = detect_encoding(CSV_PATH)
    try:
        # try default engine first
        return pd.read_csv(CSV_PATH, encoding=enc)
    except Exception:
        # fallback to python engine and common encodings
        for e in ("utf-8", "latin-1", "ISO-8859-1"):
            try:
                return pd.read_csv(CSV_PATH, encoding=e, engine="python", error_bad_lines=False)
            except Exception:
                continue
    # final attempt (may raise)
    return pd.read_csv(CSV_PATH, engine="python")