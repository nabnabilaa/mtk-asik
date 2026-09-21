// Menerjemahkan string hasil extract-strings.mjs ke Bahasa Inggris memakai Gemini API.
// Pemakaian: node scripts/translate-strings.mjs <strings.json>
// Hasil digabung ke src/locales/en.json (string yang sudah ada tidak diterjemahkan ulang).
import fs from 'fs';

const env = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
const KEY = process.env.VITE_GEMINI_API_KEY || (env.match(/^VITE_GEMINI_API_KEY=(.*)$/m) || [])[1]?.trim();
if (!KEY) throw new Error('VITE_GEMINI_API_KEY belum diisi di .env');

const OUT = 'src/locales/en.json';
const strings = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const dict = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const todo = strings.filter(s => !(s in dict));

const PROMPT = `You translate an Indonesian elementary-school math learning app (grade 6) into natural, friendly English for kids.
Rules: keep numbers, math symbols, fractions, units, emoji, currency (Rp) and punctuation/spacing at start and end unchanged.
Keep proper names (Ciko, Pak Ardi, Rina...) as-is; "Pak"/"Bu" may become "Mr."/"Mrs.". Translate Indonesian decimal commas as-is (0,75 stays 0,75).
Keep leading/trailing punctuation like "..." or ":". If a string is already English or not translatable, return it unchanged.
Return ONLY a JSON array of strings with exactly the same length and order as the input.`;

const MODELS = ['gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];

async function callOnce(batch, model) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify(batch) }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    }),
  });
  if (!res.ok) throw Object.assign(new Error(`${res.status} ${model}`), { status: res.status });
  const data = await res.json();
  const arr = JSON.parse(data.candidates[0].content.parts.map(p => p.text || '').join(''));
  if (!Array.isArray(arr) || arr.length !== batch.length) throw new Error('panjang array tidak cocok');
  return arr.map(String);
}

// Mencoba beberapa model; jika hasil tidak cocok, batch dibelah dua.
async function translate(batch) {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return await callOnce(batch, MODELS[attempt % MODELS.length]);
    } catch (e) {
      console.warn(`  retry ${attempt + 1}: ${e.message}`);
      if (!e.status && batch.length > 1) {
        const mid = Math.ceil(batch.length / 2);
        return [...await translate(batch.slice(0, mid)), ...await translate(batch.slice(mid))];
      }
      await new Promise(r => setTimeout(r, e.status === 429 ? 20000 : 3000 * (attempt + 1)));
    }
  }
  console.warn(`  dilewati: ${batch.length} string`);
  return batch.map(() => null);
}

const SIZE = 60;
const batches = [];
for (let i = 0; i < todo.length; i += SIZE) batches.push(todo.slice(i, i + SIZE));
let done = 0;
const CONCURRENCY = 1;
for (let i = 0; i < batches.length; i += CONCURRENCY) {
  const group = batches.slice(i, i + CONCURRENCY);
  const results = await Promise.all(group.map(translate));
  group.forEach((b, gi) => b.forEach((s, j) => { if (results[gi][j] != null) dict[s] = results[gi][j]; }));
  done += group.reduce((a, b) => a + b.length, 0);
  fs.writeFileSync(OUT, JSON.stringify(dict, null, 1));
  console.log(`${done}/${todo.length}`);
}
