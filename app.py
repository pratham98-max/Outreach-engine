import sqlite3
import json
import requests
import re
from bs4 import BeautifulSoup
from urllib.parse import urlparse
from flask import Flask, render_template, request, jsonify
import ollama

app = Flask(__name__)

# --- Database Initialization (Structured Memory) ---
def init_db():
    with sqlite3.connect('outreach_memory.db') as conn:
        conn.execute('''CREATE TABLE IF NOT EXISTS history 
                     (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                      name TEXT, role TEXT, company TEXT, email TEXT,
                      profile_summary TEXT, generated_content TEXT,
                      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)''')
init_db()

# --- Helper: Email Extractor ---
def extract_email(text):
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    emails = re.findall(email_pattern, text)
    return emails[0] if emails else ""

# --- Helper: Web Scraper ---
def fetch_url_data(url):
    parsed = urlparse(url)
    if "linkedin.com" in parsed.netloc:
        return {"type": "LINKEDIN", "content": "LinkedIn detected. Paste 'About' section below."}
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        response = requests.get(url, timeout=10, headers=headers)
        soup = BeautifulSoup(response.text, 'html.parser')
        text = soup.get_text(separator=' ', strip=True)
        return {"type": "WEB", "content": text[:2000], "email": extract_email(text)}
    except Exception as e:
        return {"type": "ERROR", "content": str(e)}

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/fetch_url', methods=['POST'])
def handle_url():
    url = request.json.get('url')
    data = fetch_url_data(url)
    return jsonify(data)

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    profile_text = data.get('profile_text', '')
    target_email = data.get('target_email', '')
    
    # SYSTEM PROMPT: Enforces Homework-First Personalization & Brevity
    prompt = f"""
    PROSPECT PROFILE: {profile_text}
    
    TASK: Generate high-quality outreach.
    1. TONE: Match their style exactly (Technical/Casual/Formal).
    2. HOMEWORK: Reference a specific skill or project from their profile.
    3. EMAIL: 100 words max. Must start with 'Subject: [Subject]'.

    Return ONLY a valid JSON object:
    {{
      "name": "Full Name",
      "role": "Role",
      "company": "Company",
      "industry": "Industry",
      "tone": "Deep Tone Analysis",
      "email": "Subject: [Personalized]\\n\\n[Body with Homework references]",
      "linkedin": "Personalized DM",
      "whatsapp": "Contextual message"
    }}
    """
    try:
        response = ollama.chat(model='llama3', messages=[{'role': 'user', 'content': prompt}], format="json")
        output_raw = response['message']['content'].strip()
        res = json.loads(output_raw)
        
        with sqlite3.connect('outreach_memory.db') as conn:
            conn.execute("""INSERT INTO history (name, role, company, email, profile_summary, generated_content) 
                         VALUES (?, ?, ?, ?, ?, ?)""", 
                        (res.get('name'), res.get('role'), res.get('company'), target_email, profile_text[:100], output_raw))
        
        return jsonify({'output': output_raw})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/history', methods=['GET'])
def get_history():
    with sqlite3.connect('outreach_memory.db') as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM history ORDER BY id DESC").fetchall()
        return jsonify([dict(r) for r in rows])

if __name__ == '__main__':
    app.run(debug=True, port=5000)