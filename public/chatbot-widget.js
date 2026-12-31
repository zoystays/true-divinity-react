(function () {
  if (window.__TDChatbotWidgetLoaded) return;
  window.__TDChatbotWidgetLoaded = true;

  const s = document.currentScript;
  const attr = (k, fallback) => (s && s.getAttribute(k)) || fallback;

  const apiUrl = attr('data-api-url', attr('data-api', window.TRUE_DIVINITY_CHAT_API || '/api/ai/chat'));
  const chatbotId = attr('data-chatbot-id', 'true-divinity');
  const rawTheme = attr('data-theme', 'orange'); // orange | burnt-orange | light | dark
  const theme = rawTheme === 'orange' ? 'burnt-orange' : rawTheme;
  const primary = attr('data-primary-color', '#C65D24');
  const botName = attr('data-name', attr('data-title', 'True Divinity AI'));
  const subtitleText = attr('data-subtitle', 'AI Assistant • Books & Author');
  const logoUrl = attr('data-logo', '');
  const mode = attr('data-mode', 'floating'); // floating | fullscreen
  const size = attr('data-size', 'standard'); // compact | standard | large
  const welcomeMsg = attr(
    'data-welcome',
    'Hello! I have memorized all 4 volumes of my books. Ask me anything about my prefaces, chapters, or FAQs!'
  );
  const suggestionsRaw = attr('data-suggestions', '');
  const suggestions = suggestionsRaw
    ? suggestionsRaw.split(',').map((x) => x.trim()).filter(Boolean)
    : [];

  const isDark = theme === 'dark';
  const bgMain = isDark ? '#111827' : '#FFF7F0';
  const bgCard = isDark ? '#1F2937' : '#FFFFFF';
  const textMain = isDark ? '#F9FAFB' : '#352A25';
  const borderCol = isDark ? '#374151' : '#FED7AA';

  const sizeMap = {
    compact: { w: '330px', h: '440px' },
    standard: { w: '380px', h: '540px' },
    large: { w: '440px', h: '620px' },
  };
  const dims = sizeMap[size] || sizeMap.standard;

  const sessionKey = `td_sid_${chatbotId}`;
  let sessionId = '';
  try {
    sessionId = localStorage.getItem(sessionKey) || '';
    if (!sessionId) {
      sessionId = `${chatbotId}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(sessionKey, sessionId);
    }
  } catch {
    sessionId = `${chatbotId}-${Math.random().toString(36).slice(2, 10)}`;
  }

  const host = document.createElement('div');
  host.id = 'td-chatbot-widget-host';
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
      .td-launcher {
        position: fixed; bottom: 20px; right: 20px; z-index: 99999;
        width: 56px; height: 56px; border-radius: 50%; border: none; cursor: pointer;
        background: ${primary}; color: #fff; font-size: 24px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        display: ${mode === 'fullscreen' ? 'none' : 'flex'}; align-items: center; justify-content: center;
      }
      .td-box {
        position: fixed; z-index: 99999;
        ${
          mode === 'fullscreen'
            ? 'inset: 0; width: 100vw; height: 100vh; border-radius: 0;'
            : `bottom: 88px; right: 20px; width: min(${dims.w}, calc(100vw - 24px)); height: min(${dims.h}, calc(100vh - 110px)); border-radius: 16px;`
        }
        background: ${bgCard}; overflow: hidden;
        border: ${mode === 'fullscreen' ? 'none' : `1px solid ${borderCol}`};
        box-shadow: 0 16px 40px rgba(0,0,0,0.18);
        display: ${mode === 'fullscreen' ? 'flex' : 'none'}; flex-direction: column;
      }
      .td-box.open { display: flex; }
      .td-box.min { height: auto; }
      .td-header {
        background: ${primary}; color: #fff; padding: 12px 16px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .td-brand { display: flex; align-items: center; gap: 10px; }
      .td-logo { width: 28px; height: 28px; border-radius: 8px; object-fit: cover; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-weight: 700; }
      .td-title { font-weight: 700; font-size: 15px; }
      .td-sub { font-size: 11px; opacity: 0.9; }
      .td-actions { display: flex; gap: 8px; align-items: center; }
      .td-btn {
        background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.4); border-radius: 14px;
        color: #fff; font-size: 11px; padding: 4px 10px; cursor: pointer;
      }
      .td-icon-btn {
        background: none; border: none; color: #fff; font-size: 18px; cursor: pointer; padding: 2px 6px;
      }
      .td-msgs {
        flex: 1; overflow-y: auto; padding: 16px; background: ${bgMain};
        display: flex; flex-direction: column; gap: 12px;
      }
      .td-box.min .td-msgs, .td-box.min .td-footer { display: none; }
      .td-msg {
        max-width: 82%; padding: 10px 14px; border-radius: 14px;
        font-size: 14px; line-height: 1.5; white-space: pre-wrap; word-break: break-word;
      }
      .td-msg.user { align-self: flex-end; background: ${primary}; color: #fff; border-bottom-right-radius: 4px; }
      .td-msg.bot { align-self: flex-start; background: ${bgCard}; color: ${textMain}; border: 1px solid ${borderCol}; border-bottom-left-radius: 4px; }
      .td-footer { background: ${bgMain}; padding: 8px 12px 12px; border-top: 1px solid ${borderCol}; }
      .td-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
      .td-chip {
        background: ${bgCard}; color: ${textMain}; border: 1px solid ${borderCol};
        border-radius: 16px; padding: 4px 10px; font-size: 12px; cursor: pointer;
      }
      .td-form { display: flex; gap: 8px; align-items: center; }
      .td-input {
        flex: 1; padding: 10px 14px; border: 1px solid ${borderCol}; border-radius: 999px;
        background: ${bgCard}; color: ${textMain}; font-size: 14px; outline: none;
      }
      .td-send {
        background: ${primary}; color: #fff; border: none; border-radius: 50%;
        width: 38px; height: 38px; font-weight: 700; font-size: 15px; cursor: pointer;
      }
      .td-send:disabled { opacity: 0.6; cursor: not-allowed; }
    </style>
    <button class="td-launcher" aria-label="Open ${botName}">💬</button>
    <div class="td-box" role="dialog" aria-label="${botName}">
      <div class="td-header">
        <div class="td-brand">
          ${logoUrl ? `<img class="td-logo" src="${logoUrl}" alt="${botName}" />` : `<div class="td-logo">✦</div>`}
          <div>
            <div class="td-title">${botName}</div>
            <div class="td-sub">${subtitleText}</div>
          </div>
        </div>
        <div class="td-actions">
          <button type="button" class="td-btn td-clear">Clear</button>
          ${mode === 'fullscreen' ? '' : '<button type="button" class="td-icon-btn td-min" aria-label="Minimize">−</button>'}
          ${mode === 'fullscreen' ? '' : '<button type="button" class="td-icon-btn td-close" aria-label="Close">×</button>'}
        </div>
      </div>
      <div class="td-msgs"></div>
      <div class="td-footer">
        ${suggestions.length ? `<div class="td-chips">${suggestions.map((q) => `<button type="button" class="td-chip">${q}</button>`).join('')}</div>` : ''}
        <form class="td-form">
          <input class="td-input" type="text" placeholder="Type your message..." />
          <button class="td-send" type="submit">➤</button>
        </form>
      </div>
    </div>
  `;

  const launcher = shadow.querySelector('.td-launcher');
  const box = shadow.querySelector('.td-box');
  const titleEl = shadow.querySelector('.td-title');
  const msgsEl = shadow.querySelector('.td-msgs');
  const form = shadow.querySelector('.td-form');
  const input = shadow.querySelector('.td-input');
  const sendBtn = shadow.querySelector('.td-send');
  const clearBtn = shadow.querySelector('.td-clear');
  const minBtn = shadow.querySelector('.td-min');
  const closeBtn = shadow.querySelector('.td-close');

  let loading = false;

  function addMessage(sender, text) {
    const div = document.createElement('div');
    div.className = `td-msg ${sender === 'You' ? 'user' : 'bot'}`;
    div.textContent = text;
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  addMessage('Author', welcomeMsg);

  if (launcher) {
    launcher.addEventListener('click', () => {
      box.classList.add('open');
      box.classList.remove('min');
      launcher.style.display = 'none';
      input.focus();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      box.classList.remove('open');
      if (launcher) launcher.style.display = 'flex';
    });
  }

  if (minBtn) {
    minBtn.addEventListener('click', () => {
      box.classList.toggle('min');
    });
  }

  clearBtn.addEventListener('click', () => {
    msgsEl.innerHTML = '';
    addMessage('Author', welcomeMsg);
  });

  shadow.querySelectorAll('.td-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.textContent;
      form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || loading) return;

    addMessage('You', q);
    input.value = '';
    loading = true;
    sendBtn.disabled = true;
    titleEl.textContent = `${botName} (Thinking...)`;

    const botEl = addMessage('Author', '...');
    let accumulated = '';

    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-chatbot-id': chatbotId,
          'x-session-id': sessionId,
        },
        body: JSON.stringify({ message: q, stream: true }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              if (payload.token) {
                accumulated += payload.token;
                botEl.textContent = accumulated;
                msgsEl.scrollTop = msgsEl.scrollHeight;
              } else if (payload.reply && !accumulated) {
                accumulated = payload.reply;
                botEl.textContent = accumulated;
              }
            } catch {}
          }
        }
      } else {
        const data = await res.json().catch(() => ({}));
        botEl.textContent = data.reply || data.error || 'Unable to get a response.';
      }
    } catch {
      botEl.textContent = 'Connection error. Please try again.';
    } finally {
      loading = false;
      sendBtn.disabled = false;
      titleEl.textContent = botName;
    }
  });
})();
