// Klien kecil untuk Gemini API. Key dibaca dari .env (VITE_GEMINI_API_KEY), jangan di-hardcode.
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-3.5-flash-lite'];
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

export const hasGeminiKey = Boolean(API_KEY);

// Mengirim payload generateContent dan mengembalikan teks jawaban.
// Mencoba model cadangan jika model utama gagal, dengan jeda bertahap.
export async function generate(payload) {
  if (!API_KEY) throw new Error('VITE_GEMINI_API_KEY belum diatur');
  const delays = [800, 2000, 4000];
  let lastError;
  for (let attempt = 0; attempt < delays.length; attempt++) {
    const model = MODELS[attempt % MODELS.length];
    try {
      const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Gemini ${res.status}`);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
      if (!text) throw new Error('Jawaban Gemini kosong');
      return text;
    } catch (err) {
      lastError = err;
      await new Promise(r => setTimeout(r, delays[attempt]));
    }
  }
  throw lastError;
}
