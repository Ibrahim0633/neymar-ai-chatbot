const form = document.querySelector('#chatForm');
    const input = document.querySelector('#messageInput');
    const conversation = document.querySelector('#conversation');
    const welcome = document.querySelector('#welcome');
    const sendButton = document.querySelector('#sendButton');
    let messages = [];
    let busy = false;

    function resizeInput() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 150) + 'px';
    }
    input.addEventListener('input', resizeInput);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
    function addMessage(role, content, isError = false) {
      welcome.hidden = true;
      conversation.classList.add('active');
      const row = document.createElement('div');
      row.className = 'message ' + role;
      const speaker = document.createElement('div');
      speaker.className = 'speaker';
      speaker.textContent = role === 'user' ? 'You' : 'Neymar';
      const copy = document.createElement('div');
      copy.className = 'message-copy' + (isError ? ' error' : '');
      copy.textContent = content;
      row.append(speaker, copy);
      conversation.append(row);
      conversation.scrollTop = conversation.scrollHeight;
      return copy;
    }
    function setBusy(value) {
      busy = value;
      sendButton.disabled = value;
      input.disabled = value;
      document.querySelectorAll('.prompt').forEach((button) => { button.disabled = value; });
    }
    async function sendMessage(text) {
      const content = text.trim();
      if (!content || busy) return;
      messages.push({ role: 'user', content });
      addMessage('user', content);
      input.value = '';
      resizeInput();
      setBusy(true);
      const waiting = addMessage('assistant', 'Thinking…');
      waiting.classList.add('thinking');
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
        waiting.textContent = data.answer;
        waiting.classList.remove('thinking');
        messages.push({ role: 'assistant', content: data.answer });
      } catch (error) {
        waiting.textContent = error.message || 'Could not connect. Please try again.';
        waiting.classList.remove('thinking');
        waiting.classList.add('error');
        messages.pop();
      } finally {
        setBusy(false);
        input.focus();
        conversation.scrollTop = conversation.scrollHeight;
      }
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      sendMessage(input.value);
    });
    document.querySelectorAll('.prompt').forEach((button) => {
      button.addEventListener('click', () => sendMessage(button.dataset.prompt));
    });
    document.querySelector('#newChat').addEventListener('click', () => {
      if (busy) return;
      messages = [];
      conversation.replaceChildren();
      conversation.classList.remove('active');
      welcome.hidden = false;
      input.value = '';
      resizeInput();
      input.focus();
    });
