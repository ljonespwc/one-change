// A browser's native install offer takes precedence over these manual guides.
export function installGuide(ua: string, touches: number) {
  const appleMobile = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touches > 0);
  if (/FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(ua)) return appleMobile ? 'external-ios' : 'external-android';
  if (appleMobile) {
    if (/CriOS\//.test(ua)) return 'ios-chrome';
    return /Safari\//.test(ua) && !/FxiOS|EdgiOS/.test(ua) ? 'ios' : 'external-ios';
  }
  if (/Android/.test(ua)) return 'android';
  const safari = ua.match(/Macintosh.*Version\/(\d+).*Safari\//);
  if (safari && Number(safari[1]) >= 17) return 'dock';
  if (/Edg\//.test(ua)) return 'edge';
  if (/Chrome\//.test(ua)) return 'desktop';
  return null;
}

export type Guide = NonNullable<ReturnType<typeof installGuide>>;

// Keep the wording stable when a native offer arrives after first paint.
export function installLabel(guide: Guide | null) {
  return guide === 'ios' || guide === 'ios-chrome' || guide === 'android' ||
    guide === 'external-ios' || guide === 'external-android'
    ? 'Add to Home Screen' : 'Keep OneChange Handy';
}
