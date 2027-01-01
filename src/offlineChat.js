import { CreateMLCEngine } from '@mlc-ai/web-llm';
import bundledRag from '../server/data/truedivinity-rag.json';

export const OFFLINE_MODEL_ID = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
const DB_NAME = 'true-divinity-offline-db';
const DB_VERSION = 1;
const STORE_NAME = 'chunks';

let engineInstance = null;
let initPromise = null;

export function isWebGPUSupported() {
  return typeof navigator !== 'undefined' && 'gpu' in navigator;
}

function openOfflineDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveChunksToIndexedDB(chunks) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    chunks.forEach((c, idx) => {
      store.put({ id: c.id || idx + 1, ...c });
    });
    tx.oncomplete = () => resolve(chunks.length);
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadChunksFromIndexedDB() {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function hasOfflineKnowledge() {
  try {
    const withTimeout = (promise, ms, fallback = null) =>
    Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(fallback), ms))]);

  let chunks = await withTimeout(loadChunksFromIndexedDB().catch(() => []), 500, []);
    return chunks.length > 0;
  } catch {
    return false;
  }
}

export async function initOfflineModel(onProgress) {
  if (engineInstance) return engineInstance;
  if (initPromise) return initPromise;
  if (!isWebGPUSupported()) {
    throw new Error('WebGPU is not supported on this device/browser.');
  }
  initPromise = (async () => {
    try {
      const delays = [2000, 4000, 8000];
      let lastErr;
      for (let attempt = 1; attempt <= delays.length + 1; attempt++) {
        try {
          engineInstance = await CreateMLCEngine(OFFLINE_MODEL_ID, {
            initProgressCallback: (report) => {
              console.log('[WebLLM Progress]', report);
              if (onProgress) onProgress(report);
            },
          });
          try {
            localStorage.setItem('td_offline_model_ready', '1');
          } catch {}
          return engineInstance;
        } catch (err) {
          lastErr = err;
          console.warn(`[WebLLM] attempt ${attempt} failed:`, err?.message || err);
          if (attempt <= delays.length) {
            const waitMs = delays[attempt - 1];
            if (onProgress) {
              onProgress({
                progress: 0,
                text: `Network retry ${attempt}/${delays.length} in ${waitMs / 1000}s...`,
              });
            }
            await new Promise((r) => setTimeout(r, waitMs));
          }
        }
      }
      throw lastErr;
    } finally {
      initPromise = null;
    }
  })();
  return initPromise;
}

export function isOfflineModelReady() {
  if (engineInstance) return true;
  try {
    return localStorage.getItem('td_offline_model_ready') === '1';
  } catch {
    return false;
  }
}

const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with',
  'what', 'who', 'where', 'when', 'why', 'how', 'about', 'are', 'was', 'were',
  'this', 'that', 'these', 'those', 'can', 'you', 'me', 'my', 'your', 'it', 'do', 'does',
  'means', 'meaning', 'tamil', 'english', 'tanglish', 'explain', 'tell', 'say',
]);

const OFFLINE_EXPANSIONS = {
  author: ['srichakra', 'gnaneswar', 'senthil', '1967', 'november', 'educationalist'],
  aasiriyar: ['srichakra', 'gnaneswar', 'author', 'senthil'],
  birthday: ['november', '1967', 'born', 'dob', 'birth'],
  born: ['november', '1967', 'dob', 'birth'],
  birth: ['november', '1967', 'dob', 'born'],
  books: ['volume', 'volumes', 'four', 'divinity'],
  moksha: ['liberation', 'salvation', 'eternal', 'soul', 'rebirth'],
  salvation: ['moksha', 'liberation', 'eternal', 'soul', 'rebirth'],
  mukthi: ['moksha', 'liberation', 'salvation', 'eternal', 'soul'],
  liberation: ['moksha', 'salvation', 'eternal', 'soul'],
  soul: ['atman', 'athma', 'energy', 'afterlife'],
  athma: ['soul', 'atman', 'energy'],
  god: ['cosmic', 'energy', 'almighty', 'divine'],
  'ஆசிரியர்': ['srichakra', 'gnaneswar', 'author'],
  'மோட்சம்': ['moksha', 'liberation', 'salvation', 'soul'],
  'முக்தி': ['moksha', 'liberation', 'salvation', 'soul'],
  'ஆத்மா': ['soul', 'atman', 'energy'],
  'ஆன்மா': ['soul', 'atman', 'energy'],
  'கடவுள்': ['god', 'cosmic', 'energy', 'almighty', 'divine'],
};

export function retrieveOfflineChunks(chunks, query, topK = 3) {
  const clean = String(query || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').trim();
  const rawTokens = clean.split(/\s+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  if (!rawTokens.length || !chunks.length) return [];

  const expanded = new Set(rawTokens);
  for (const t of rawTokens) {
    if (OFFLINE_EXPANSIONS[t]) {
      for (const ex of OFFLINE_EXPANSIONS[t]) expanded.add(ex);
    }
  }
  const tokens = [...expanded];

  const scored = chunks
    .map((chunk) => {
      const hay = `${chunk.title || ''} ${chunk.volume || ''} ${chunk.text || ''}`.toLowerCase();
      let score = 0;
      let matched = 0;
      for (const t of tokens) {
        if (hay.includes(t)) {
          matched += 1;
          score += rawTokens.includes(t) ? 2 : 1;
        }
      }
      return { chunk, score, matched };
    })
    .filter((x) => (rawTokens.length >= 3 ? x.matched >= 2 : x.matched >= 1))
    .sort((a, b) => b.score - a.score || b.matched - a.matched);

  return scored.slice(0, topK).map((x) => x.chunk);
}

export async function generateOfflineReply(message, history = []) {
  if (/^(hi|hai|hello|hey|vanakkam|good\s*(morning|afternoon|evening))[\s!.,?]*$/i.test(message.trim())) {
    return {
      reply: 'Hello! How can I help you today?',
      buying_intent: false,
      mode: 'offline-greeting',
    };
  }

  const OBVIOUS_UNRELATED =
    /\b(prime\s*minister|president|weather|forecast|temperature|cricket|football|soccer|ipl|movie|film|actor|actress|song|music|recipe|cook|joke|funny|capital\s+of|photosynthesis|python|javascript|coding|stock\s*market|bitcoin|election|politics|minister)\b/i;
  if (
    OBVIOUS_UNRELATED.test(message) &&
    !/\b(true\s*divinity|srichakra|gnaneswar|volume|book|author|moksha|cosmic\s*energy|soul|atman)\b/i.test(message)
  ) {
    return {
      reply:
        "I am here to help you explore the True Divinity books, the author's teachings, and information available on the True Divinity website. Please ask me something related to these topics.",
      buying_intent: false,
      mode: 'offline-guard',
    };
  }

  const withTimeout = (promise, ms, fallback = null) =>
    Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(fallback), ms))]);

  let chunks = await withTimeout(loadChunksFromIndexedDB().catch(() => []), 500, []);
  if (!chunks.length && Array.isArray(bundledRag) && bundledRag.length) {
    chunks = bundledRag;
    saveChunksToIndexedDB(bundledRag).catch(() => {});
  }
  if (!chunks.length) {
    return {
      reply: 'Offline knowledge base is not downloaded yet. Please connect to the internet once and click "Prepare Offline AI".',
      buying_intent: false,
      mode: 'offline-not-ready',
    };
  }

  const offlineRagFallback = () => {
    const top = retrieveOfflineChunks(question, chunks, 2);
    if (!top.length) {
      return {
        reply: 'I am here to help with questions about The True Divinity books and author Srichakra Gnaneswar.',
        buying_intent: false,
        mode: 'offline-rag',
      };
    }
    const raw = String(top[0].text || '').replace(/\s+/g, ' ').trim().slice(0, 420);
    const endIdx = Math.max(raw.lastIndexOf('.'), raw.lastIndexOf('!'), raw.lastIndexOf('?'));
    const clean = endIdx > 40 ? raw.slice(0, endIdx + 1).trim() : `${raw}.`;
    return { reply: clean, buying_intent: false, mode: 'offline-rag' };
  };

  if (!isWebGPUSupported()) {
    return offlineRagFallback();
  }

  try {
    const adapter = await withTimeout(navigator.gpu.requestAdapter(), 1000, null);
    if (!adapter) {
      return offlineRagFallback();
    }
  } catch {
    return offlineRagFallback();
  }

  if (!engineInstance) {
    if (!isOfflineModelReady()) {
      return offlineRagFallback();
    }
    try {
      await initOfflineModel();
    } catch (err) {
      return {
        reply: `Offline AI initialization failed: ${err?.message || 'Unknown error'}`,
        buying_intent: false,
        mode: 'offline-init-error',
      };
    }
  }

  const ch1TopicChunk = chunks.find((c) => c.id === 414);
  if (
    ch1TopicChunk &&
    /\b(chapter\s*1|ch\s*1)\b/i.test(message) &&
    /\b(topic|topics|content|contents|list|how\s*many|enna)\b|பட்டியல்|தலைப்புகள்/i.test(message)
  ) {
    const items = String(ch1TopicChunk.text || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s+/.test(l))
      .map((l, idx) => `${idx + 1}. ${l.replace(/^(?:I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s+/, '')}`);
    return {
      reply: `Chapter 1 – Who is God? - Cosmic Energy or Eternal Human Souls\n\nThe ${items.length} topics covered in this chapter are:\n\n${items.join('\n')}`,
      buying_intent: false,
      mode: 'offline-structured-rag',
    };
  }

  const lastUser = [...history].reverse().find((h) => h.role === 'user')?.content || '';
  const isFollowUp =
    history.length >= 2 &&
    (message.split(/\s+/).length <= 8 || /\b(it|that|this|more|simpler|simple|tamil)\b/i.test(message));
  const searchQuery = isFollowUp && lastUser ? `${lastUser} ${message}` : message;

  const relevant = retrieveOfflineChunks(chunks, searchQuery, 3);
  if (!relevant.length) {
    return {
      reply:
        "I could not find sufficient information about this topic in the available True Divinity books or website content. I don't want to provide you with an inaccurate explanation.",
      buying_intent: false,
      mode: 'offline-rag',
    };
  }

  const context = relevant
    .map((c, i) => `[${[c.volume, c.title].filter(Boolean).join(' - ') || `Source ${i + 1}`}]\n${String(c.text || '').slice(0, 600)}`)
    .join('\n\n');

  if (!engineInstance) {
    return {
      reply: 'Offline AI initialization failed: WebLLM engine is not active.',
      buying_intent: false,
      mode: 'offline-init-error',
    };
  }

  const wantsTamil = /[\u0B80-\u0BFF]|\b(in\s+tamil|tamil\s+la)\b/i.test(message);
  const langRule = wantsTamil
    ? 'Respond ONLY in clear, simple Tamil (தமிழ்) without repeating words.'
    : 'Respond in clear, natural English (or Tanglish if the user wrote in Tanglish).';

  const systemPrompt = `You are Srichakra Gnaneswar, the author of the 4-volume book series "The True Divinity".
${langRule}
Answer the user's question in 2-4 clear, natural sentences in first person, grounded STRICTLY in the provided book excerpts.
Never invent quotations, page numbers, or unsupported facts.
OUTPUT FORMAT: Return ONLY valid JSON: {"reply":"...","buying_intent":false}`;

  const recentHistory = history
    .slice(-6)
    .filter((h) => h && (h.sender === 'You' || h.sender === 'Author' || h.role))
    .map((h) => ({
      role: h.role || (h.sender === 'You' ? 'user' : 'assistant'),
      content: String(h.text || h.content || '').slice(0, 300),
    }));

  const out = await engineInstance.chat.completions.create({
    messages: [
      { role: 'system', content: systemPrompt },
      ...recentHistory,
      { role: 'user', content: `BOOK EXCERPTS:\n${context}\n\nQUESTION: ${message}` },
    ],
    temperature: 0.35,
    max_tokens: 256,
  });

  const raw = String(out?.choices?.[0]?.message?.content || '').trim();
  const isGenuineBuying = /\b(buy|purchase|order|price|cost|amazon|flipkart|where\s+to\s+get)\b/i.test(message);
  let replyText = raw;
  let buyingIntent = false;
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
        replyText = parsed.reply.trim();
        buyingIntent = Boolean(isGenuineBuying && parsed.buying_intent);
      }
    }
  } catch {
    const replyMatch = raw.match(/"reply"\s*:\s*"([\s\S]*?)"(?:\s*,\s*"buying_intent"|\s*\})/);
    if (replyMatch && replyMatch[1]) {
      replyText = replyMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n').trim();
    }
  }
  replyText = replyText
    .replace(/```json[\s\S]*$/i, '')
    .replace(/\{\s*"reply"\s*:[\s\S]*$/i, '')
    .replace(/```/g, '')
    .trim();

  return {
    reply: replyText || 'I could not generate a response. Please try rephrasing your question.',
    buying_intent: buyingIntent,
    mode: 'offline-webllm',
  };
}
