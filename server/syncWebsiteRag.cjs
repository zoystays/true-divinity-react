const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAG_PATH = path.join(__dirname, 'data', 'truedivinity-rag.json');
const BACKUP_PATH = path.join(__dirname, 'data', 'truedivinity-rag.json.sync-bak');
const BASE_URL = 'https://www.thetruedivinity.com';
const SEED_URLS = [
  `${BASE_URL}/`,
  `${BASE_URL}/author`,
  `${BASE_URL}/english-book`,
  `${BASE_URL}/ebooks`,
  `${BASE_URL}/blogs`,
  `${BASE_URL}/contact-us`,
];

function cleanHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function runSync() {
  const rag = JSON.parse(fs.readFileSync(RAG_PATH, 'utf8'));
  const existingChunks = Array.isArray(rag.chunks) ? rag.chunks : [];
  const existingHashes = new Set(
    existingChunks.map((c) => crypto.createHash('sha256').update(String(c.text || '')).digest('hex'))
  );

  let discovered = 0;
  let added = 0;
  let unchanged = 0;

  for (const url of SEED_URLS) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;
      discovered++;
      const html = await res.text();
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : 'The True Divinity';
      const text = cleanHtml(html);
      if (text.length < 80) continue;

      const hash = crypto.createHash('sha256').update(text).digest('hex');
      if (existingHashes.has(hash)) {
        unchanged++;
        continue;
      }

      // Only append if not already substantially represented
      const snippet = text.slice(0, 1200);
      const snippetHash = crypto.createHash('sha256').update(snippet).digest('hex');
      if (!existingHashes.has(snippetHash)) {
        existingChunks.push({
          id: `sync-${Date.now()}-${added + 1}`,
          language: 'English',
          title,
          url,
          category: url.includes('author') ? 'author' : url.includes('book') || url.includes('blog') ? 'books' : 'website',
          lastUpdated: new Date().toISOString(),
          text: snippet,
        });
        existingHashes.add(snippetHash);
        added++;
      } else {
        unchanged++;
      }
    } catch {
      // Skip unreachable page safely
    }
  }

  if (added > 0) {
    fs.copyFileSync(RAG_PATH, BACKUP_PATH);
    rag.chunks = existingChunks;
    fs.writeFileSync(RAG_PATH, JSON.stringify(rag, null, 2), 'utf8');
  }

  console.log(JSON.stringify({
    status: 'ok',
    lastSyncTime: new Date().toISOString(),
    pagesDiscovered: discovered,
    newChunksAdded: added,
    unchangedPages: unchanged,
    totalChunks: existingChunks.length,
  }));
}

if (require.main === module) {
  runSync().catch((err) => {
    console.error('Sync failed:', err.message);
    process.exit(1);
  });
}

module.exports = { runSync };
