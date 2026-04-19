let conversationHistory = [];

const messagesDiv  = document.getElementById('messages');
const questionInput = document.getElementById('questionInput');
const askBtn       = document.getElementById('askBtn');

questionInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    askQuestion();
  }
});

async function askQuestion() {
  const question = questionInput.value.trim();
  if (!question) return;

  questionInput.value = '';
  askBtn.disabled = true;
  askBtn.textContent = 'Thinking...';

  addMessage('user', question);

  conversationHistory.push({
    role: 'user',
    content: question
  });

  const typingEl = showTyping();

  try {
    const response = await fetch('/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question,
        history: conversationHistory
      })
    });

    const data = await response.json();
    typingEl.remove();

    if (data.answer) {
      addMessage('ai', data.answer);
      conversationHistory.push({
        role: 'assistant',
        content: data.answer
      });
    } else if (data.error) {
      addMessage('ai', 'Error: ' + data.error);
    }

  } catch (error) {
    typingEl.remove();
    addMessage('ai', 'Could not reach the server. Is it running?');
    console.error(error);
  }

  askBtn.disabled = false;
  askBtn.textContent = 'Ask AI ↗';
  questionInput.focus();
}

function addMessage(role, text) {
  const div = document.createElement('div');
  div.className = 'message ' + role;
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  return div;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'message typing';
  div.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  return div;
}

function clearChat() {
  conversationHistory = [];
  messagesDiv.innerHTML = '<div class="message ai">Chat cleared! Ask me a new question 🎓</div>';
}