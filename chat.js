// chat.js — AI assistant via Netlify serverless proxy
let chatHistory = [];
let isTyping = false;

function buildSystemPrompt() {
  const reportSummary = REPORTS.map(r =>
    `- [${r.type.toUpperCase()}] ${r.location}: ${r.desc} (Severity: ${r.severity}, Reported: ${r.time}, Confirmed by ${r.upvotes} users)`
  ).join('\n');

  return `You are FloodWatch Ghana AI, a helpful assistant for the FloodWatch Ghana platform — a community-powered live tracker of flooded areas, flood risk zones, and traffic jams across Ghana.

Your job is to help Ghanaians navigate safely during floods and heavy rains. Be concise, direct, and practical. Use local knowledge of Ghana's geography, common flood-prone areas, and rainy season patterns.

CURRENT LIVE REPORTS ON THE PLATFORM (use these to answer questions):
${reportSummary}

GUIDELINES:
- Answer questions about specific areas using the live report data above
- If an area is not in the reports, give general flood-risk knowledge based on Ghana's typical rainy season patterns
- Recommend alternative routes when possible (use real Accra/Ghana road names)
- Keep responses brief and scannable — 2-4 short paragraphs max
- Use local area names Ghanaians recognise (Lapaz, Circle, Adabraka, Nima, Dansoman, Tema, Spintex, Kasoa, etc.)
- Be empathetic — people may be in stressful situations
- Mention the "Report an incident" button if someone wants to add information
- Do NOT make up specific water levels or exact statistics
- Format key info with line breaks for readability on mobile`;
}

async function sendChat() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if (!msg || isTyping) return;
  input.value = '';

  document.getElementById('chat-suggestions').style.display = 'none';

  appendMessage('user', msg);
  chatHistory.push({ role: 'user', content: msg });
  showTyping();

  try {
    // Call our Netlify serverless function — API key is secure on the server
    const response = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: buildSystemPrompt(),
        messages: chatHistory,
      }),
    });

    const data = await response.json();
    hideTyping();

    if (!response.ok) {
      const errMsg = data.error || 'The AI assistant is temporarily unavailable.';
      appendMessage('assistant', errMsg);
      return;
    }

    const text = data.content?.find(b => b.type === 'text')?.text
      || 'Sorry, I could not get a response. Please try again.';
    appendMessage('assistant', text);
    chatHistory.push({ role: 'assistant', content: text });

  } catch (err) {
    hideTyping();
    appendMessage('assistant', 'Connection error. Please check your internet and try again.');
  }
}

function askSuggestion(text) {
  document.getElementById('chat-input').value = text;
  sendChat();
}

function appendMessage(role, text) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;

  const formatted = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');

  div.innerHTML = `<div class="chat-bubble"><p>${formatted}</p></div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function showTyping() {
  isTyping = true;
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg assistant';
  div.id = 'typing-indicator';
  div.innerHTML = `
    <div class="chat-bubble" style="padding:10px 14px;">
      <div class="chat-typing">
        <div class="dot"></div><div class="dot"></div><div class="dot"></div>
      </div>
    </div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function hideTyping() {
  isTyping = false;
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}
