import whisper
import ollama

# 1. Speech to text
model = whisper.load_model("base")

result = model.transcribe("test.mp3")

english_text = result["text"]

print("English:")
print(english_text)


# 2. Translate
client = ollama.Client(host="http://localhost:11434")

response = client.chat(
    model="qwen2.5:7b",
    messages=[
        {
            "role": "user",
            "content": f"""
Translate this English sentence into natural Mandarin Chinese.
Only output the translation.

{english_text}
"""
        }
    ]
)

print("\nChinese:")
print(response["message"]["content"])
