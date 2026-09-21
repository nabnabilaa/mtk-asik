import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Languages, Loader2 } from 'lucide-react';
import en from './locales/en.json';
import { generate, hasGeminiKey } from './lib/gemini';

// --- TEKS ANTARMUKA YANG DIKELOLA LANGSUNG (chatbot & tombol bahasa) ---
export const UI = {
  id: {
    chatGreeting: 'Halo! Aku Ciko. Ada soal matematika yang susah? Ketik di sini ya!',
    chatTitle: 'Tanya Ciko',
    chatPlaceholder: 'Ketik pertanyaanmu...',
    chatLoading: 'Sedang meracik jawaban ajaib...',
    chatError: 'Maaf, Ciko sedang error. Coba lagi ya!',
    chatOffline: 'Koneksi terputus. Pastikan internetmu lancar ya!',
    chatNoKey: 'Ciko belum tersambung ke Gemini API. Isi VITE_GEMINI_API_KEY di file .env dulu ya!',
    translating: 'Menerjemahkan...',
    switchTo: 'Ganti bahasa',
    pageTitle: 'AkademiMath - Belajar Matematika Interaktif',
  },
  en: {
    chatGreeting: "Hi! I'm Ciko. Got a tricky math problem? Type it here!",
    chatTitle: 'Ask Ciko',
    chatPlaceholder: 'Type your question...',
    chatLoading: 'Cooking up a magic answer...',
    chatError: "Oops, Ciko hit a snag. Please try again!",
    chatOffline: 'Connection lost. Please check your internet!',
    chatNoKey: 'Ciko is not connected to the Gemini API yet. Set VITE_GEMINI_API_KEY in the .env file first!',
    translating: 'Translating...',
    switchTo: 'Switch language',
    pageTitle: 'AkademiMath - Interactive Math Learning',
  },
};

const LANG_KEY = 'akademimath_lang';
const CACHE_KEY = 'akademimath_tr_en_v1';

const readStorage = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const writeStorage = (key, val) => { try { localStorage.setItem(key, val); } catch { /* storage tidak tersedia */ } };

const LangContext = createContext({ lang: 'id', setLang: () => {}, t: UI.id });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => (readStorage(LANG_KEY) === 'en' ? 'en' : 'id'));
  const setLang = (l) => { setLangState(l); writeStorage(LANG_KEY, l); };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = UI[lang].pageTitle;
  }, [lang]);

  return <LangContext.Provider value={{ lang, setLang, t: UI[lang] }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

// --- MESIN TERJEMAHAN OTOMATIS ---
// Semua materi ditulis dalam Bahasa Indonesia. Saat mode EN aktif, teks di layar diganti
// memakai kamus src/locales/en.json (hasil terjemahan Gemini). Teks yang belum ada di kamus
// (misal hasil gabungan angka dinamis) diterjemahkan langsung oleh Gemini lalu disimpan di cache.
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const isTranslatable = (key) => key.length >= 2 && /[A-Za-z]{2,}/.test(key);
const ATTRS = ['title', 'placeholder', 'aria-label'];
const SKIP_SELECTOR = '[data-no-translate], style, script, textarea, code';

let runtimeCache = {};
try { runtimeCache = JSON.parse(readStorage(CACHE_KEY)) || {}; } catch { runtimeCache = {}; }
const lookup = (key) => en[key] ?? runtimeCache[key];

const TRANSLATE_PROMPT = `You translate short UI and lesson texts from an Indonesian grade-6 math learning app into natural, friendly English for kids.
Keep numbers, math symbols, fractions, units, emoji and "Rp" unchanged. Keep names (Ciko, Rina, ...) unchanged.
Return ONLY a JSON array of strings with exactly the same length and order as the input.`;

function createTranslator(root, onPendingChange) {
  const texts = new Map();   // Text node -> { orig, tr }
  const attrs = new Map();   // Element -> { [attr]: { orig, tr } }
  const pending = new Map(); // key -> Set<Text node>
  const failed = new Set();
  let timer = null;
  let inFlight = 0;
  let stopped = false;

  const skipped = (el) => !el || el.closest(SKIP_SELECTOR);
  const reportPending = () => onPendingChange(pending.size + inFlight);

  const applyText = (node, tr) => {
    const orig = node.nodeValue;
    const val = orig.match(/^\s*/)[0] + tr + orig.match(/\s*$/)[0];
    texts.set(node, { orig, tr: val });
    if (orig !== val) node.nodeValue = val;
  };

  const handleText = (node) => {
    const rec = texts.get(node);
    if (rec && node.nodeValue === rec.tr) return;
    if (skipped(node.parentElement)) return;
    const key = norm(node.nodeValue);
    if (!isTranslatable(key)) return;
    const tr = lookup(key);
    if (tr != null) return applyText(node, tr);
    texts.delete(node);
    enqueue(key, node);
  };

  const handleAttrs = (el) => {
    if (skipped(el)) return;
    for (const name of ATTRS) {
      const cur = el.getAttribute(name);
      if (cur == null) continue;
      const rec = attrs.get(el)?.[name];
      if (rec && cur === rec.tr) continue;
      const tr = lookup(norm(cur));
      if (tr == null) continue;
      attrs.set(el, { ...attrs.get(el), [name]: { orig: cur, tr } });
      el.setAttribute(name, tr);
    }
  };

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return handleText(node);
    if (node.nodeType !== Node.ELEMENT_NODE || skipped(node)) return;
    handleAttrs(node);
    node.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')).forEach(handleAttrs);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = walker.nextNode())) handleText(t);
  };

  function enqueue(key, node) {
    if (failed.has(key) || !hasGeminiKey) return;
    if (!pending.has(key)) pending.set(key, new Set());
    pending.get(key).add(node);
    reportPending();
    clearTimeout(timer);
    timer = setTimeout(flush, 350);
  }

  async function flush() {
    const batch = [...pending.entries()].slice(0, 60);
    if (!batch.length) return;
    batch.forEach(([key]) => pending.delete(key));
    inFlight += batch.length;
    reportPending();
    try {
      const text = await generate({
        systemInstruction: { parts: [{ text: TRANSLATE_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(batch.map(([key]) => key)) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      });
      const out = JSON.parse(text);
      if (!Array.isArray(out) || out.length !== batch.length) throw new Error('Format terjemahan tidak cocok');
      batch.forEach(([key], i) => { runtimeCache[key] = String(out[i]); });
      writeStorage(CACHE_KEY, JSON.stringify(runtimeCache));
      if (!stopped) {
        batch.forEach(([key, nodes]) => nodes.forEach(n => {
          if (n.isConnected && norm(n.nodeValue) === key) applyText(n, runtimeCache[key]);
        }));
      }
    } catch {
      batch.forEach(([key]) => failed.add(key));
    } finally {
      inFlight -= batch.length;
      reportPending();
      if (pending.size) timer = setTimeout(flush, 350);
    }
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'characterData') handleText(m.target);
      else if (m.type === 'attributes') handleAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });

  walk(root);
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  return () => {
    stopped = true;
    observer.disconnect();
    clearTimeout(timer);
    pending.clear();
    texts.forEach((rec, node) => { if (node.nodeValue === rec.tr) node.nodeValue = rec.orig; });
    attrs.forEach((rec, el) => Object.entries(rec).forEach(([name, r]) => {
      if (el.getAttribute(name) === r.tr) el.setAttribute(name, r.orig);
    }));
    onPendingChange(0);
  };
}

// Pembungkus yang menerjemahkan semua isi di dalamnya saat bahasa = EN.
export function AutoTranslate({ children, className }) {
  const { lang, t } = useLang();
  const ref = useRef(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (lang !== 'en' || !ref.current) return;
    return createTranslator(ref.current, setPendingCount);
  }, [lang]);

  return (
    <div ref={ref} className={className}>
      {children}
      {pendingCount > 0 && (
        <div data-no-translate className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-white/95 border-2 border-indigo-100 text-indigo-600 text-xs font-bold px-3 py-2 rounded-full shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin" /> {t.translating}
        </div>
      )}
    </div>
  );
}

// Tombol ganti bahasa ID / EN.
export function LanguageToggle() {
  const { lang, setLang, t } = useLang();
  const opt = (code, label) => (
    <button
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      className={`px-2.5 py-1 rounded-lg text-xs font-black transition-colors ${lang === code ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
    >
      {label}
    </button>
  );
  return (
    <div data-no-translate className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl" role="group" aria-label={t.switchTo}>
      <Languages className="w-4 h-4 text-slate-400 mx-1" />
      {opt('id', 'ID')}
      {opt('en', 'EN')}
    </div>
  );
}
