import ollama

client = ollama.Client(host="http://localhost:11434")

text = "Hello, how are you?"

response = client.chat(
    model="qwen2.5:7b",
    messages=[
        {
            "role": "user",
            "content": f"Translate this English sentence into natural Mandarin Chinese. Only output the translation:\n\n{text}"
        }
    ]
)

print(response["message"]["content"])
