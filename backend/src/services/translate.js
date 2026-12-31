export async function translateText({ text, sourceLang = 'auto', targetLang = 'hi' }) {
  const provider = (process.env.TRANSLATION_PROVIDER || 'MyMemory').toLowerCase();
  const source = (sourceLang || 'auto').toLowerCase();
  const target = targetLang.toLowerCase();

  if (provider === 'mymemory') {
    const pair = `${source === 'auto' ? 'en' : source}|${target}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;
    const res = await fetch(url);
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (!translated) throw new Error('MyMemory returned an empty translation.');
    return { translatedText: translated, provider: 'MyMemory', sourceLang: source, targetLang: target };
  }

  const endpoint = process.env.TRANSLATION_ENDPOINT || 'https://libretranslate.com/translate';
  const payload = {
    q: text,
    source,
    target,
    format: 'text',
    ...(process.env.TRANSLATION_API_KEY ? { api_key: process.env.TRANSLATION_API_KEY } : {}),
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Translation provider returned HTTP ${res.status}.`);
  }
  const data = await res.json();
  return {
    translatedText: data.translatedText,
    provider: 'LibreTranslate',
    sourceLang: source,
    targetLang: target,
  };
}
