import ollama

def test_connection():
    print("--- 🧠 Testing Local LLM Connection ---")
    
    # Replace 'llama3' with the model you downloaded (e.g., 'mistral', 'gemma')
    response = ollama.chat(model='llama3', messages=[
        {
            'role': 'user',
            'content': 'Write a 1-sentence cold email subject line for a software engineer.'
        },
    ])
    
    print("Response from Local LLM:")
    print(response['message']['content'])

if __name__ == "__main__":
    test_connection()