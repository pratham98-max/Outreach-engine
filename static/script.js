/**
 * FETCH URL DATA
 */
async function fetchUrl() {
    const url = document.getElementById('urlInput').value;
    const status = document.getElementById('fetchStatus');
    const textArea = document.getElementById('profileText');
    const emailField = document.getElementById('targetEmail');

    status.innerText = "🔍 Fetching data and searching for emails...";
    try {
        const response = await fetch('/fetch_url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: url })
        });
        const data = await response.json();

        if (data.type === "LINKEDIN") {
            status.innerHTML = "⚠️ LinkedIn blocks scrapers. <b>Paste 'About' text below.</b>";
        } else {
            textArea.value = data.content;
            if (data.email) {
                emailField.value = data.email;
                status.innerText = `✅ Found email: ${data.email}`;
            } else {
                status.innerText = "✅ Fetched public data.";
            }
        }
    } catch (e) { status.innerText = "❌ Fetch failed."; }
}

/**
 * GENERATE OUTREACH
 */
async function generate() {
    const profileText = document.getElementById('profileText').value;
    const targetEmail = document.getElementById('targetEmail').value;
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');

    if (!profileText) return alert("Please provide prospect context!");

    loading.classList.remove('hidden');
    results.classList.add('hidden');

    try {
        const response = await fetch('/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profile_text: profileText, target_email: targetEmail })
        });
        const data = await response.json();
        const cleanJson = JSON.parse(data.output);

        document.getElementById('emailEditor').innerText = cleanJson.email;
        document.getElementById('linkedinEditor').innerText = cleanJson.linkedin;
        document.getElementById('whatsappEditor').innerText = cleanJson.whatsapp;
        document.getElementById('toneVal').innerText = cleanJson.tone;
        
        loading.classList.add('hidden');
        results.classList.remove('hidden');
        loadHistory();
    } catch (e) { alert("Generation failed. Check Ollama."); loading.classList.add('hidden'); }
}

/**
 * DIRECT SEND PROTOCOLS
 */
function sendEmail() {
    const recipient = document.getElementById('targetEmail').value;
    const text = document.getElementById('emailEditor').innerText.trim();
    
    const lines = text.split('\n');
    let subject = "Personalized Outreach";
    let body = text;

    // Extract Subject line if present
    if (lines[0].toLowerCase().includes('subject:')) {
        subject = lines[0].replace(/subject:/i, '').trim();
        body = lines.slice(1).join('\n').trim();
    }

    // VIRTUAL LINK FORCE TRIGGER
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const link = document.createElement('a');
    link.href = mailtoUrl;
    document.body.appendChild(link); // Required for some browsers
    link.click();
    document.body.removeChild(link);
}

function sendWhatsApp() {
    const text = document.getElementById('whatsappEditor').innerText.trim();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function sendLinkedIn() {
    const text = document.getElementById('linkedinEditor').innerText.trim();
    navigator.clipboard.writeText(text).then(() => {
        alert("Personalized DM copied! Opening LinkedIn Messaging...");
        window.open("https://www.linkedin.com/messaging/", '_blank');
    });
}

/**
 * KNOWLEDGE BASE
 */
async function loadHistory() {
    const tableBody = document.getElementById('historyTableBody');
    const response = await fetch('/history');
    const data = await response.json();
    tableBody.innerHTML = data.map(item => `
        <tr class="border-b border-slate-800">
            <td class="p-4 text-blue-400 font-mono">#${item.id}</td>
            <td class="p-4 text-slate-300">
                <div class="font-bold">${item.name || 'Unknown'} (${item.email || 'No Email'})</div>
                <div class="text-[10px] text-slate-500">${item.role} @ ${item.company}</div>
            </td>
            <td class="p-4 text-xs text-slate-500">${item.timestamp}</td>
        </tr>`).join('');
}

function fillMockData() {
    const val = document.getElementById('mockSelector').value;
    const mocks = {
        startup: "Alex. Founder @ EcoStream. Ex-Googler. Sustainable fashion focus. High energy.",
        corporate: "Director of Supply Chain. 20 years exp. MBA Wharton. ROI focused.",
        tech: "Principal Engineer. Expert in C++ and Distributed Systems. Direct tone."
    };
    if (val) document.getElementById('profileText').value = mocks[val];
}

window.onload = loadHistory;