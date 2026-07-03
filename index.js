/* ============================================================
   SHANU'S GPT — application logic
   Pure HTML + CSS + JavaScript frontend.
   All Gemini requests go through the secure PHP backend (api.php);
   the API key lives only on the server and is never exposed here.
   ============================================================ */

/* ------------------------------------------------------------
   1. Backend endpoint
   ------------------------------------------------------------ */
const API_ENDPOINT = "api.php";

/* ------------------------------------------------------------
   2. State (only chats + theme are stored locally)
   ------------------------------------------------------------ */
const STORE_KEYS = {
  chats: "shanus_gpt_chats",
  current: "shanus_gpt_current",
  theme: "shanus_gpt_theme",
};

let chats = [];          // [{ id, title, messages: [{role, text, image?}] }]
let currentChatId = null;
let pendingImage = null; // { dataUrl, mimeType, base64 }
let abortController = null;
let isGenerating = false;

/* ------------------------------------------------------------
   3. Element references
   ------------------------------------------------------------ */
const $ = (id) => document.getElementById(id);

const el = {
  app: $("app"),
  sidebar: $("sidebar"),
  overlay: $("overlay"),
  menuBtn: $("menuBtn"),
  sidebarClose: $("sidebarClose"),
  newChatBtn: $("newChatBtn"),
  clearChatBtn: $("clearChatBtn"),
  history: $("history"),
  themeToggle: $("themeToggle"),
  chatScroll: $("chatScroll"),
  messages: $("messages"),
  welcome: $("welcome"),
  suggestions: $("suggestions"),
  composer: $("composer"),
  input: $("input"),
  sendBtn: $("sendBtn"),
  stopBtn: $("stopBtn"),
  attachBtn: $("attachBtn"),
  fileInput: $("fileInput"),
  imagePreview: $("imagePreview"),
  previewImg: $("previewImg"),
  removeImage: $("removeImage"),
  toast: $("toast"),
};

/* ------------------------------------------------------------
   4. Helpers: storage
   ------------------------------------------------------------ */
function saveChats() {
  localStorage.setItem(STORE_KEYS.chats, JSON.stringify(chats));
  localStorage.setItem(STORE_KEYS.current, currentChatId || "");
}

function loadChats() {
  try {
    chats = JSON.parse(localStorage.getItem(STORE_KEYS.chats)) || [];
  } catch {
    chats = [];
  }
  currentChatId = localStorage.getItem(STORE_KEYS.current) || null;
  if (!chats.find((c) => c.id === currentChatId)) {
    currentChatId = chats[0] ? chats[0].id : null;
  }
}

function currentChat() {
  return chats.find((c) => c.id === currentChatId) || null;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ------------------------------------------------------------
   5. Theme
   ------------------------------------------------------------ */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0b0d10" : "#f7f7f8");
  localStorage.setItem(STORE_KEYS.theme, theme);
}

function initTheme() {
  const saved = localStorage.getItem(STORE_KEYS.theme);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

el.themeToggle.addEventListener("click", () => {
  const next =
    document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

/* ------------------------------------------------------------
   6. Toast
   ------------------------------------------------------------ */
let toastTimer = null;
function showToast(message, isError = false) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  el.toast.classList.toggle("error", isError);
  requestAnimationFrame(() => el.toast.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("show");
    setTimeout(() => (el.toast.hidden = true), 260);
  }, 3200);
}

/* ------------------------------------------------------------
   7. Markdown renderer (lightweight, no libraries)
   ------------------------------------------------------------ */
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderMarkdown(text) {
  const codeBlocks = [];

  // 1. Extract fenced code blocks
  let src = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: lang || "code", code: code.replace(/\n$/, "") });
    return `\u0000CODE${idx}\u0000`;
  });

  // 2. Escape remaining HTML
  src = escapeHtml(src);

  // 3. Inline code
  src = src.replace(/`([^`\n]+)`/g, (_, c) => `<code class="inline">${c}</code>`);

  // 4. Headings
  src = src.replace(/^###\s+(.*)$/gm, "<h3>$1</h3>");
  src = src.replace(/^##\s+(.*)$/gm, "<h2>$1</h2>");
  src = src.replace(/^#\s+(.*)$/gm, "<h1>$1</h1>");

  // 5. Bold / italic / strikethrough
  src = src.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  src = src.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  src = src.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  src = src.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  // 6. Links (with noreferrer for security)
  src = src.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // 7. Blockquotes
  src = src.replace(/^&gt;\s?(.*)$/gm, "<blockquote>$1</blockquote>");

  // 8. Horizontal rule
  src = src.replace(/^(---|\*\*\*)$/gm, "<hr />");

  // 9. Lists + paragraphs (line based)
  const lines = src.split("\n");
  let html = "";
  let listType = null; // "ul" | "ol"
  let paraBuffer = [];

  const flushPara = () => {
    if (paraBuffer.length) {
      html += `<p>${paraBuffer.join("<br />")}</p>`;
      paraBuffer = [];
    }
  };
  const closeList = () => {
    if (listType) {
      html += `</${listType}>`;
      listType = null;
    }
  };

  for (let line of lines) {
    const ulMatch = /^\s*[-*+]\s+(.*)$/.exec(line);
    const olMatch = /^\s*\d+\.\s+(.*)$/.exec(line);
    const isBlock = /^\s*<(h1|h2|h3|blockquote|hr|\u0000)/.test(line) || line.includes("\u0000CODE");

    if (ulMatch) {
      flushPara();
      if (listType !== "ul") {
        closeList();
        html += "<ul>";
        listType = "ul";
      }
      html += `<li>${ulMatch[1]}</li>`;
    } else if (olMatch) {
      flushPara();
      if (listType !== "ol") {
        closeList();
        html += "<ol>";
        listType = "ol";
      }
      html += `<li>${olMatch[1]}</li>`;
    } else if (line.trim() === "") {
      flushPara();
      closeList();
    } else if (isBlock) {
      flushPara();
      closeList();
      html += line;
    } else {
      if (listType) closeList();
      paraBuffer.push(line.trim());
    }
  }
  flushPara();
  closeList();

  // 10. Restore code blocks
  html = html.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => {
    const { lang, code } = codeBlocks[Number(i)];
    return `<div class="code-block">
      <div class="code-block-head">
        <span>${escapeHtml(lang)}</span>
        <button class="code-copy" type="button" data-code="${encodeURIComponent(code)}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
          Copy
        </button>
      </div>
      <pre><code>${escapeHtml(code)}</code></pre>
    </div>`;
  });

  return html;
}

/* ------------------------------------------------------------
   8. Rendering messages
   ------------------------------------------------------------ */
function updateWelcomeVisibility() {
  const chat = currentChat();
  const empty = !chat || chat.messages.length === 0;
  el.welcome.style.display = empty ? "flex" : "none";
  el.messages.style.display = empty ? "none" : "flex";
}

function scrollToBottom(smooth = true) {
  el.chatScroll.scrollTo({
    top: el.chatScroll.scrollHeight,
    behavior: smooth ? "smooth" : "auto",
  });
}

function createMessageElement(msg) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${msg.role === "user" ? "user" : "ai"}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = msg.role === "user" ? "You" : "S";
  avatar.setAttribute("aria-hidden", "true");

  const body = document.createElement("div");
  body.className = "msg-body";

  const role = document.createElement("div");
  role.className = "msg-role";
  role.textContent = msg.role === "user" ? "You" : "SHANU'S GPT";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (msg.image) {
    const img = document.createElement("img");
    img.className = "attached-img";
    img.src = msg.image;
    img.alt = "Attached image";
    img.loading = "lazy";
    bubble.appendChild(img);
  }

  const content = document.createElement("div");
  content.className = "content";
  if (msg.role === "user") {
    content.textContent = msg.text;
  } else {
    content.innerHTML = renderMarkdown(msg.text || "");
  }
  bubble.appendChild(content);

  body.appendChild(role);
  body.appendChild(bubble);

  wrap.appendChild(avatar);
  wrap.appendChild(body);
  return { wrap, bubble, content };
}

function addActionsToAiMessage(wrap, index) {
  const body = wrap.querySelector(".msg-body");
  const actions = document.createElement("div");
  actions.className = "msg-actions";

  const copyBtn = document.createElement("button");
  copyBtn.className = "action-btn";
  copyBtn.type = "button";
  copyBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy`;
  copyBtn.addEventListener("click", () => {
    const chat = currentChat();
    const text = chat?.messages[index]?.text || "";
    navigator.clipboard.writeText(text).then(() => showToast("Copied to clipboard")).catch(() => showToast("Failed to copy.", true));
  });

  const regenBtn = document.createElement("button");
  regenBtn.className = "action-btn";
  regenBtn.type = "button";
  regenBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg> Regenerate`;
  regenBtn.addEventListener("click", () => regenerate(index));

  actions.appendChild(copyBtn);
  actions.appendChild(regenBtn);
  body.appendChild(actions);
}

function renderAll() {
  el.messages.replaceChildren();
  const chat = currentChat();
  if (chat) {
    chat.messages.forEach((msg, i) => {
      const { wrap } = createMessageElement(msg);
      el.messages.appendChild(wrap);
      if (msg.role === "model") addActionsToAiMessage(wrap, i);
    });
  }
  updateWelcomeVisibility();
  attachCodeCopyHandlers();
  scrollToBottom(false);
}

/* Shared code-copy handler binder */
function bindCodeCopyButtons(container) {
  container.querySelectorAll(".code-copy").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const code = decodeURIComponent(btn.dataset.code || "");
      navigator.clipboard.writeText(code).then(() => {
        const original = btn.innerHTML;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.innerHTML = original), 1400);
      }).catch(() => {
        showToast("Failed to copy to clipboard.", true);
      });
    });
  });
}

function attachCodeCopyHandlers() {
  bindCodeCopyButtons(el.messages);
}

/* ------------------------------------------------------------
   9. Sidebar / history
   ------------------------------------------------------------ */
function renderHistory() {
  el.history.replaceChildren();
  if (chats.length === 0) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "No conversations yet";
    el.history.appendChild(empty);
    return;
  }
  chats.forEach((chat) => {
    const item = document.createElement("div");
    item.className = "history-item" + (chat.id === currentChatId ? " active" : "");

    const icon = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`;
    const title = document.createElement("span");
    title.className = "hi-title";
    title.textContent = chat.title || "New chat";

    const del = document.createElement("button");
    del.className = "hi-del";
    del.type = "button";
    del.setAttribute("aria-label", "Delete conversation");
    del.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg>`;
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteChat(chat.id);
    });

    item.insertAdjacentHTML("afterbegin", icon);
    item.appendChild(title);
    item.appendChild(del);
    item.addEventListener("click", () => {
      currentChatId = chat.id;
      saveChats();
      renderHistory();
      renderAll();
      closeSidebar();
    });

    el.history.appendChild(item);
  });
}

function deleteChat(id) {
  chats = chats.filter((c) => c.id !== id);
  if (currentChatId === id) currentChatId = chats[0] ? chats[0].id : null;
  saveChats();
  renderHistory();
  renderAll();
}

function newChat() {
  if (isGenerating) stopGeneration();
  const chat = { id: uid(), title: "New chat", messages: [] };
  chats.unshift(chat);
  currentChatId = chat.id;
  saveChats();
  renderHistory();
  renderAll();
  closeSidebar();
  el.input.focus();
}

function clearCurrentChat() {
  const chat = currentChat();
  if (!chat) return;
  if (isGenerating) stopGeneration();
  chat.messages = [];
  chat.title = "New chat";
  saveChats();
  renderHistory();
  renderAll();
}

/* ------------------------------------------------------------
   10. Sidebar open/close (mobile)
   ------------------------------------------------------------ */
function openSidebar() {
  el.app.classList.add("sidebar-open");
}
function closeSidebar() {
  el.app.classList.remove("sidebar-open");
}

el.menuBtn.addEventListener("click", openSidebar);
el.sidebarClose.addEventListener("click", closeSidebar);
el.overlay.addEventListener("click", closeSidebar);

/* ------------------------------------------------------------
   11. Composer: input, image upload
   ------------------------------------------------------------ */
function autoResize() {
  el.input.style.height = "auto";
  el.input.style.height = Math.min(el.input.scrollHeight, 200) + "px";
}

function updateSendState() {
  const hasText = el.input.value.trim().length > 0;
  el.sendBtn.disabled = !(hasText || pendingImage) || isGenerating;
}

el.input.addEventListener("input", () => {
  autoResize();
  updateSendState();
});

el.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    // Respect IME composition (CJK input)
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    if (!el.sendBtn.disabled) sendMessage();
  }
});

el.attachBtn.addEventListener("click", () => el.fileInput.click());

el.fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!allowed.includes(file.type)) {
    showToast("Only PNG, JPG, JPEG, or WEBP images are allowed.", true);
    el.fileInput.value = "";
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast("Image is too large (max 10MB).", true);
    el.fileInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    pendingImage = {
      dataUrl,
      mimeType: file.type,
      base64: String(dataUrl).split(",")[1],
    };
    el.previewImg.src = dataUrl;
    el.imagePreview.hidden = false;
    updateSendState();
  };
  reader.readAsDataURL(file);
  el.fileInput.value = "";
});

el.removeImage.addEventListener("click", clearPendingImage);

function clearPendingImage() {
  pendingImage = null;
  el.imagePreview.hidden = true;
  el.previewImg.src = "";
  updateSendState();
}

/* Suggestion cards */
el.suggestions.addEventListener("click", (e) => {
  const card = e.target.closest(".suggestion-card");
  if (!card) return;
  el.input.value = card.dataset.prompt || "";
  autoResize();
  updateSendState();
  el.input.focus();
});

/* ------------------------------------------------------------
   12. Sending / Gemini API
   ------------------------------------------------------------ */
el.sendBtn.addEventListener("click", () => sendMessage());
el.stopBtn.addEventListener("click", stopGeneration);
el.newChatBtn.addEventListener("click", newChat);
el.clearChatBtn.addEventListener("click", clearCurrentChat);

function buildContents(messages) {
  return messages.map((m) => {
    const parts = [];
    if (m.text) parts.push({ text: m.text });
    if (m.image) {
      const base64 = String(m.image).split(",")[1];
      const mime = String(m.image).substring(5, String(m.image).indexOf(";"));
      parts.push({ inline_data: { mime_type: mime, data: base64 } });
    }
    return { role: m.role === "user" ? "user" : "model", parts };
  });
}

async function sendMessage() {
  const text = el.input.value.trim();
  if (!text && !pendingImage) return;

  // Ensure a chat exists
  if (!currentChat()) {
    const chat = { id: uid(), title: "New chat", messages: [] };
    chats.unshift(chat);
    currentChatId = chat.id;
  }
  const chat = currentChat();

  const userMsg = { role: "user", text };
  if (pendingImage) userMsg.image = pendingImage.dataUrl;
  chat.messages.push(userMsg);

  // Title from first user message
  if (chat.messages.filter((m) => m.role === "user").length === 1) {
    chat.title = (text || "Image chat").slice(0, 40);
  }

  // Reset composer
  el.input.value = "";
  autoResize();
  clearPendingImage();
  saveChats();
  renderHistory();
  renderAll();

  await streamResponse();
}

async function regenerate(aiIndex) {
  if (isGenerating) return;
  const chat = currentChat();
  if (!chat) return;
  // Remove the target AI message and everything after it
  chat.messages = chat.messages.slice(0, aiIndex);
  saveChats();
  renderAll();
  await streamResponse();
}

async function streamResponse() {
  const chat = currentChat();
  if (!chat) return;

  isGenerating = true;
  setGeneratingUI(true);
  el.messages.setAttribute("aria-busy", "true");

  // Placeholder AI message with typing indicator
  const aiMsg = { role: "model", text: "" };
  chat.messages.push(aiMsg);
  const aiIndex = chat.messages.length - 1;

  const { wrap, content } = createMessageElement(aiMsg);
  el.messages.appendChild(wrap);
  updateWelcomeVisibility();
  content.innerHTML = `<div class="typing"><span></span><span></span><span></span></div>`;
  scrollToBottom();

  abortController = new AbortController();

  // Contents = all messages except the empty placeholder we just pushed
  const history = chat.messages.slice(0, aiIndex);
  let accumulated = "";
  let firstChunk = true;
  let renderPending = false;
  let lastRenderTime = 0;
  const RENDER_INTERVAL = 50; // ms — throttle DOM updates during streaming

  function scheduleStreamRender() {
    if (renderPending) return;
    const now = performance.now();
    const elapsed = now - lastRenderTime;
    if (elapsed >= RENDER_INTERVAL) {
      flushStreamRender();
    } else {
      renderPending = true;
      requestAnimationFrame(() => {
        renderPending = false;
        flushStreamRender();
      });
    }
  }

  function flushStreamRender() {
    lastRenderTime = performance.now();
    content.innerHTML =
      renderMarkdown(accumulated) + '<span class="cursor-caret"></span>';
    attachCodeCopyHandlersIn(content);
    scrollToBottom();
  }

  try {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: buildContents(history),
      }),
      signal: abortController.signal,
    });

    if (!res.ok) {
      let detail = "";
      try {
        const errJson = await res.json();
        detail = errJson?.error?.message || "";
      } catch {}
      throw new Error(friendlyError(res.status, detail));
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // Server-sent events are separated by blank lines
      const events = buffer.split("\n");
      buffer = events.pop() || "";

      for (const line of events) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr || jsonStr === "[DONE]") continue;
        try {
          const data = JSON.parse(jsonStr);
          const parts = data?.candidates?.[0]?.content?.parts;
          if (parts) {
            for (const p of parts) {
              if (p.text) accumulated += p.text;
            }
          }
        } catch {
          // partial JSON — ignore, will complete on next chunk
        }
      }

      if (firstChunk && accumulated) firstChunk = false;
      scheduleStreamRender();
    }

    if (!accumulated.trim()) {
      accumulated = "_(No response was generated. Try rephrasing your prompt.)_";
    }

    aiMsg.text = accumulated;
    content.innerHTML = renderMarkdown(accumulated);
    addActionsToAiMessage(wrap, aiIndex);
    attachCodeCopyHandlersIn(content);
    saveChats();
    scrollToBottom();
  } catch (err) {
    if (err.name === "AbortError") {
      if (accumulated.trim()) {
        aiMsg.text = accumulated;
        content.innerHTML = renderMarkdown(accumulated);
        addActionsToAiMessage(wrap, aiIndex);
        attachCodeCopyHandlersIn(content);
      } else {
        chat.messages.splice(aiIndex, 1);
        wrap.remove();
        updateWelcomeVisibility();
      }
      saveChats();
    } else {
      chat.messages.splice(aiIndex, 1);
      wrap.remove();
      updateWelcomeVisibility();
      showToast(err.message || "Something went wrong.", true);
    }
  } finally {
    isGenerating = false;
    abortController = null;
    setGeneratingUI(false);
    el.messages.removeAttribute("aria-busy");
    renderHistory();
  }
}

function attachCodeCopyHandlersIn(container) {
  bindCodeCopyButtons(container);
}

function friendlyError(status, detail) {
  if (status === 400) {
    if (/api key not valid/i.test(detail))
      return "The server's Gemini API key is invalid. Please check config.php.";
    return "Bad request: " + (detail || "the model rejected the input.");
  }
  if (status === 403)
    return "Access denied. The server's API key may be invalid or lacks permission for this model.";
  if (status === 404)
    return "Model not found. Update GEMINI_MODEL in config.php.";
  if (status === 429)
    return "Rate limit reached. Please wait a moment and try again.";
  if (status >= 500 && status < 502)
    return detail || "Server configuration error. Check config.php.";
  if (status >= 502) return "Could not reach the Gemini servers. Please try again.";
  return detail || `Request failed (HTTP ${status}).`;
}

function stopGeneration() {
  if (abortController) abortController.abort();
}

function setGeneratingUI(generating) {
  el.sendBtn.hidden = generating;
  el.stopBtn.hidden = !generating;
  el.attachBtn.disabled = generating;
  updateSendState();
}

/* ------------------------------------------------------------
   13. Security Contextmenu & Keyboard Shortcuts
   ------------------------------------------------------------ */
document.addEventListener('contextmenu', event => event.preventDefault());

document.addEventListener('keydown', function(event) {
  if (event.key === 'F12') {
    event.preventDefault();
  }
  if (event.ctrlKey && event.shiftKey && (event.key === 'I' || event.key === 'J' || event.key === 'C')) {
    event.preventDefault();
  }
  if (event.ctrlKey && event.key === 'U') {
    event.preventDefault();
  }
});

/* ------------------------------------------------------------
   14. Init
   ------------------------------------------------------------ */
function init() {
  initTheme();
  loadChats();
  renderHistory();
  renderAll();
  autoResize();
  updateSendState();
}

init();