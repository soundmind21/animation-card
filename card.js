export const MAX_NAME = 20;

export function cleanName(raw) {
  const text = String(raw ?? '').replace(/[\p{Cc}\uFFFD]/gu, '').trim();
  return Array.from(text).slice(0, MAX_NAME).join('').trim();
}

export function parseNames(hash) {
  const params = new URLSearchParams(String(hash ?? '').replace(/^#/, ''));
  return { to: cleanName(params.get('to')), from: cleanName(params.get('from')) };
}

export function buildShareUrl(base, names) {
  const params = new URLSearchParams();
  for (const key of ['to', 'from']) {
    const value = cleanName(names[key]);
    if (value) params.set(key, value);
  }
  const page = String(base).split('#')[0];
  const query = params.toString();
  return query ? `${page}#${query}` : page;
}

export async function shareLink(url, nav) {
  if (nav.share) {
    try {
      await nav.share({ title: '연말 인사 카드가 도착했어요', url });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'InvalidStateError') return 'cancelled';
    }
  }
  try {
    await nav.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}
