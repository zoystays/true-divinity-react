const fs = require('fs');
const path = require('path');

const BASE = 'https://www.thetruedivinity.com';
const SEED_URLS = [
  `${BASE}/home`,
  `${BASE}/author`,
  `${BASE}/english-book`,
  `${BASE}/ebooks`,
  `${BASE}/blogs`,
  `${BASE}/contact-us`,
];

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTitle(html, fallback) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripHtml(m[1]) : fallback;
}

function chunkText(text, size = 700, overlap = 120) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }
  return chunks;
}

(async () => {
  const visited = new Set();
  const queue = [...SEED_URLS];
  const docs = [];

  while (queue.length > 0 && visited.size < 25) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const html = await res.text();
      const title = getTitle(html, url);
      const text = stripHtml(html);
      if (text.length > 100) {
        const chunks = chunkText(text);
        chunks.forEach((c, idx) => {
          docs.push({ id: `${url}#${idx}`, url, title, text: c });
        });
      }
      if (url.includes('/blogs')) {
        const matches =
          html.match(/https?:\/\/www\.thetruedivinity\.com\/blog\/[a-z0-9-]+|\/blog\/[a-z0-9-]+/gi) || [];
        for (const m of matches) {
          const full = m.startsWith('http') ? m : `${BASE}${m}`;
          if (!visited.has(full) && queue.length < 20) queue.push(full);
        }
      }
    } catch (e) {
      console.error('Failed:', url, e.message);
    }
  }

  const outDir = path.join(__dirname, '..', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'truedivinity-rag.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify({ generatedAt: new Date().toISOString(), pages: visited.size, chunks: docs }, null, 2)
  );
  console.log(`Saved ${docs.length} chunks from ${visited.size} pages to ${outPath}`);
})();
