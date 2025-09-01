// Frontend-only chatbot: clean single-file implementation
const DEFAULT_UNKNOWN = 'Maaf, saya tidak mengerti. Pertanyaan anda tidak tersedia di database!';

const $ = id => document.getElementById(id);

function appendMessage(text, sender) {
  const chatBox = $('chat-box');
  if (!chatBox) return;
  const div = document.createElement('div');
  div.className = `chat-message ${sender}`;
  div.innerText = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function normalize(s) {
  return (s || '').toLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
}

const RESPONSES = new Map([
  ["halo", "Halo! Ada yang bisa saya bantu?"],
  ["siapa kamu", "Saya adalah chatbot berbasis Prolog."],
  ["siapa anda", "Saya adalah chatbot berbasis Prolog."],
  ["apa kabar", "Saya tidak punya emosi, tapi saya selalu siap membantu."],
  ["terima kasih", "Sama-sama! Jika butuh bantuan lagi, tanya saja."],
  ["apa itu chatbot", "Chatbot adalah program komputer yang dirancang untuk berinteraksi dengan manusia."],
  ["siapa pembuatmu", "Saya dibuat oleh R."],
  ["kamu bisa apa", "Saya bisa membantu anda dalam hal apapun, tanyakan saja!"],
  ["kamu suka apa", "Saya tidak punya emosi, jadi saya tidak bisa suka atau tidak suka."],
  ["pusing", "Mungkin anda kekurangan cairan, minum air putih ya!"],
  ["mual", "Mungkin anda makan terlalu banyak, istirahat sejenak ya!"],
  ["saya lapar", "Mungkin anda perlu makan, jangan lupa makan ya!"],
  ["saya haus", "Mungkin anda kekurangan cairan, minum air putih ya!"],
  ["saya capek", "Mungkin anda perlu istirahat, istirahat sejenak ya!"],
  ["saya stres", "Mungkin anda perlu istirahat, istirahat sejenak ya!"],
  ["saya sedih", "Mungkin anda perlu istirahat, istirahat sejenak ya!"],
  ["saya senang", "Senang mendengarnya!"],
  ["saya bosan", "Mungkin anda perlu istirahat, istirahat sejenak ya!"],
  ["saya ingin tidur", "Mungkin anda perlu istirahat, istirahat sejenak ya!"],
  ["saya ingin makan", "Mungkin anda perlu makan, jangan lupa makan ya!"],
  ["saya ingin minum", "Mungkin anda kekurangan cairan, minum air putih ya!"],
  ["saya ingin bermain", "Anda ingin bermain apa?"],
  ["tidak tahu", "Anda tidak tahu apa?"],
  ["saya tidak tahu", "Anda tidak tahu apa?"],
  ["game", "Anda ingin bermain game?"],
  ["ya", "ok"],
  ["ok", "ya"],
  ["oke", "ya"],
  ["tidak", "Baiklah"],
]);

let LEARNED = new Map();

function loadLearnedFromLocalStorage() {
  try {
    const raw = localStorage.getItem('chatbot_learned');
    if (!raw) return;
    const obj = JSON.parse(raw);
    Object.keys(obj).forEach(k => LEARNED.set(k, obj[k]));
  } catch (e) { console.warn(e); }
}

function saveLearnedToLocalStorage() {
  try { localStorage.setItem('chatbot_learned', JSON.stringify(Object.fromEntries(LEARNED))); } catch (e) { console.warn(e); }
}

async function loadLearnedJson() {
  try {
    const res = await fetch('learned.json', { cache: 'no-store' });
    if (!res.ok) return;
    const obj = await res.json();
    Object.keys(obj).forEach(k => { if (!LEARNED.has(k)) LEARNED.set(k, obj[k]); });
  } catch (e) { /* ignore */ }
}

let fuse = null;
function buildFuse() {
  const keys = Array.from(new Set([...RESPONSES.keys(), ...LEARNED.keys()]));
  const list = keys.map(k => ({ k }));
  if (typeof Fuse !== 'undefined') {
    try { fuse = new Fuse(list, { keys: ['k'], threshold: 0.4, distance: 100 }); } catch (e) { fuse = null; }
  } else fuse = null;
}

function getReply(raw) {
  const key = normalize(raw);
  if (!key) return DEFAULT_UNKNOWN;

  if (LEARNED.has(key)) return LEARNED.get(key);
  if (RESPONSES.has(key)) return RESPONSES.get(key);

  for (const w of key.split(' ')) {
    if (LEARNED.has(w)) return LEARNED.get(w);
    if (RESPONSES.has(w)) return RESPONSES.get(w);
  }

  if (fuse) {
    const r = fuse.search(key, { limit: 1 });
    if (r && r.length) {
      const m = r[0].item.k;
      if (LEARNED.has(m)) return LEARNED.get(m);
      if (RESPONSES.has(m)) return RESPONSES.get(m);
    }
  }

  return DEFAULT_UNKNOWN;
}

function askToTeach(original) {
  if (!confirm('Saya tidak tahu jawaban untuk: "' + original + '". Mau mengajari saya jawaban untuk itu?')) return;
  const answer = prompt('Masukkan jawaban untuk: "' + original + '"');
  if (!answer) return;
  const key = normalize(original);
  LEARNED.set(key, answer);
  saveLearnedToLocalStorage();
  buildFuse();
  appendMessage('Terima kasih, saya sudah belajar: "' + original + '" → "' + answer + '"', 'bot');
}

function exportLearnedFile() {
  const blob = new Blob([JSON.stringify(Object.fromEntries(LEARNED), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'learned.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function importLearnedFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const obj = JSON.parse(e.target.result);
      Object.keys(obj).forEach(k => LEARNED.set(k, obj[k]));
      saveLearnedToLocalStorage(); buildFuse();
      appendMessage('Imported learned data (' + Object.keys(obj).length + ' entries).', 'bot');
    } catch (err) { appendMessage('Gagal mengimpor file: ' + err.message, 'bot'); }
  };
  reader.readAsText(file);
}

function setupUiExtras() {
  const container = document.querySelector('.chat-container');
  if (!container) return;
  const panel = document.createElement('div'); panel.style.display = 'flex'; panel.style.gap = '6px'; panel.style.padding = '6px';
  const exportBtn = document.createElement('button'); exportBtn.type = 'button'; exportBtn.innerText = 'Export learned'; exportBtn.onclick = exportLearnedFile;
  const importInput = document.createElement('input'); importInput.type = 'file'; importInput.accept = 'application/json'; importInput.onchange = e => importLearnedFile(e.target.files[0]);
  panel.appendChild(exportBtn); panel.appendChild(importInput); container.appendChild(panel);
}

function sendMessageHandler() {
  const input = $('user-input');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;
  appendMessage(raw, 'user');
  const reply = getReply(raw);
  appendMessage(reply, 'bot');
  if (reply === DEFAULT_UNKNOWN) askToTeach(raw);
  input.value = '';
}

function handleKeyPress(e) { if (e.key === 'Enter') sendMessageHandler(); }

async function init() {
  loadLearnedFromLocalStorage();
  await loadLearnedJson();
  buildFuse();
  setupUiExtras();

  const sendBtn = $('send-btn');
  if (sendBtn) sendBtn.addEventListener('click', sendMessageHandler);
  const input = $('user-input');
  if (input) input.addEventListener('keydown', handleKeyPress);
}

init();

