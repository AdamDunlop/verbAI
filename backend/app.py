from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

import whisper
import ollama
import shutil
import os


app = FastAPI()


# -------------------------
# CORS
# -------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------
# Load AI Models
# -------------------------

print("Loading Whisper model...")

model = whisper.load_model("base")

print("Whisper ready!")


# Connect to Ollama
client = ollama.Client(
    host="http://localhost:11434"
)


# -------------------------
# Upload Settings
# -------------------------

UPLOAD_DIR = "../uploads"

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


# -------------------------
# Translation Endpoint
# -------------------------

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):

    print("\nReceived audio:", file.filename)


    # -------------------------
    # Save audio file
    # -------------------------

    filename = os.path.join(
        UPLOAD_DIR,
        file.filename
    )


    with open(filename, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )


    print("Saved:", filename)


    # -------------------------
    # Check audio size
    # -------------------------

    file_size = os.path.getsize(filename)

    print("File size:", file_size, "bytes")


    if file_size < 1000:
        return {
            "english": "",
            "chinese": "Audio file is too short."
        }


    # -------------------------
    # Whisper
    # Speech -> Text
    # -------------------------

    print("Transcribing...")


    result = model.transcribe(
        filename
    )


    english_text = result["text"].strip()


    print("English:")
    print(english_text)


    # -------------------------
    # No speech detected
    # -------------------------

    if not english_text:
        return {
            "english": "",
            "chinese": "No speech detected."
        }


    # -------------------------
    # Ollama
    # English -> Chinese
    # -------------------------

    print("Translating...")


    response = client.chat(
        model="qwen2.5:7b",
        messages=[
            {
                "role": "user",
                "content": f"""
Translate this English sentence into natural Mandarin Chinese.

Only output the translation.

English:
{english_text}
"""
            }
        ]
    )


    chinese_text = response["message"]["content"].strip()


    print("Chinese:")
    print(chinese_text)


    # -------------------------
    # Return API response
    # -------------------------

    return {
        "english": english_text,
        "chinese": chinese_text
    }
