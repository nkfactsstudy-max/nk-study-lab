(function () {
  const WORKER_URL = "https://nk-study-ai.nkfactsstudy.workers.dev/"; // <-- Yahan apna Worker URL dalein

  // Chat UI ka style aur HTML
  const style = document.createElement("style");
  style.textContent = `
    #nk-ai-btn { position: fixed; bottom: 20px; right: 20px; background: #2563eb; color: #fff; border: none; border-radius: 50px; padding: 12px 18px; font-size: 15px; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 9999; }
    #nk-ai-box { display: none; position: fixed; bottom: 75px; right: 20px; width: 320px; max-width: 90vw; height: 420px; background: #fff; border-radius: 12px; box-shadow: 0 6px 24px rgba(0,0,0,0.25); flex-direction: column; overflow: hidden; z-index: 9999; font-family: sans-serif; border: 1px solid #ddd; }
    #nk-ai-head { background: #2563eb; color: #fff; padding: 12px; font-weight: bold; display: flex; justify-content: space-between; align-items: center; }
    #nk-ai-msgs { flex: 1; padding: 10px; overflow-y: auto; font-size: 14px; background: #f8fafc; display: flex; flex-direction: column; gap: 8px; }
    .nk-msg { padding: 8px 12px; border-radius: 10px; max-width: 82%; line-height: 1.4; word-wrap: break-word; }
    .nk-user { background: #2563eb; color: #fff; align-self: flex-end; }
    .nk-bot { background: #e2e8f0; color: #1e293b; align-self: flex-start; }
    .nk-bot a { color: #1d4ed8; font-weight: bold; text-decoration: underline; }
    #nk-ai-form { display: flex; border-top: 1px solid #ddd; }
    #nk-ai-input { flex: 1; border: none; padding: 10px; font-size: 14px; outline: none; }
    #nk-ai-send { background: #2563eb; color: #fff; border: none; padding: 0 15px; cursor: pointer; font-weight: bold; }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <button id="nk-ai-btn">💬 Study AI</button>
    <div id="nk-ai-box">
      <div id="nk-ai-head">
        <span>NK Study Lab AI</span>
        <span id="nk-ai-close" style="cursor:pointer;font-size:18px;">✖</span>
      </div>
      <div id="nk-ai-msgs">
        <div class="nk-msg nk-bot">Namaste! Main NK Study Lab AI hoon. Padhai se juda koi bhi sawal puchhein!</div>
      </div>
      <form id="nk-ai-form">
        <input id="nk-ai-input" type="text" placeholder="Apna sawal likhein..." maxlength="600" required />
        <button id="nk-ai-send" type="submit">Send</button>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);

  const btn = document.getElementById("nk-ai-btn");
  const box = document.getElementById("nk-ai-box");
  const closeBtn = document.getElementById("nk-ai-close");
  const form = document.getElementById("nk-ai-form");
  const input = document.getElementById("nk-ai-input");
  const msgs = document.getElementById("nk-ai-msgs");
  let history = [];

  btn.onclick = () => (box.style.display = box.style.display === "flex" ? "none" : "flex");
  closeBtn.onclick = () => (box.style.display = "none");

  function formatReply(text) {
    // [[file|Title]] ko clickable link mein badalna
    return text
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<a href="$1">$2</a>')
      .replace(/\n/g, "<br>");
  }

  function addMsg(text, isUser) {
    const div = document.createElement("div");
    div.className = "nk-msg " + (isUser ? "nk-user" : "nk-bot");
    if (isUser) div.textContent = text;
    else div.innerHTML = formatReply(text);
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    addMsg(q, true);
    history.push({ role: "user", content: q });
    const loading = addMsg("Soch raha hoon...", false);

    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8) })
      });
      const data = await res.json();
      const reply = data.reply || data.error || "Kuch dikkat aayi, dobara try karein.";
      loading.innerHTML = formatReply(reply);
      history.push({ role: "assistant", content: reply });
    } catch (err) {
      loading.textContent = "Network error! Internet ya Worker check karein.";
    }
  };
})();
    
