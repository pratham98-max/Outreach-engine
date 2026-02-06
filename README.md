# OUTREACH.AI | Local-First Command Center

A privacy-focused outreach engine that uses **Local AI (Llama 3)** to generate hyper-personalized messages based on real-time web research.

## ✨ Key Features
- **Privacy-First AI:** All message generation happens offline via **Ollama**. No prospect data is sent to cloud LLMs.
- **Smart Research:** Automated URL fetching and email extraction via Regex and BeautifulSoup.
- **Local Knowledge Base:** Uses **SQLite** to maintain a structured memory of every interaction for insight reuse.
- **Direct Send Handlers:** Integrated URI protocols for one-click outreach via Email, WhatsApp, and LinkedIn.

## 🛠️ Setup Instructions
1. **Install Ollama:** Download from [ollama.com](https://ollama.com).
2. **Download Model:** Run `ollama run llama3` in your terminal.
3. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
