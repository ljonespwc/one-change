import type { StoredComparison } from './creator';
interface PageEnv { DB: D1Database; ASSETS?: Fetcher; APP_ORIGIN?: string; NO_INDEX?: string }
const escape = (value: string) => value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

// Permit link previews independently of the site's search-indexing setting.
// Uploaded preview images still enforce live-comparison access in their route.
export function robotsTxt(noIndex: boolean) {
  return `User-agent: Twitterbot
User-agent: facebookexternalhit
User-agent: LinkedInBot
Allow: /
Disallow: /api/
Allow: /api/comparisons/*/image/
Disallow: /mail

User-agent: *
${noIndex ? 'Disallow: /' : 'Disallow: /api/\nDisallow: /mail'}
`;
}

export async function publicPage(request: Request, env: PageEnv) {
  if (!env.ASSETS) return new Response('Not found', {status: 404});
  const url = new URL(request.url), origin = env.APP_ORIGIN || url.origin;
  const match = url.pathname.match(/^\/c\/([a-zA-Z0-9-]{1,80})$/);
  const look = match ? await env.DB.prepare("SELECT * FROM comparisons WHERE id=? AND status='live' AND moderation_status='visible'").bind(match[1]).first<StoredComparison>() : null;
  const isHomepage = url.pathname === '/' || url.pathname === '/welcome';
  const isContact = url.pathname === '/contact';
  const title = look ? `${look.description} — OneChange` : isContact ? 'Contact Lance — OneChange' : 'OneChange — Small change. Big possibilities.';
  const socialTitle = look || isContact ? title : 'Small change. Big possibilities.';
  const description = look
    ? 'See the original and proposed change. Give your opinion, then see what everyone thinks.'
    : isContact ? 'A question, a suggestion, or something we could do better? Send a note to Lance, the person behind OneChange.'
    : 'Thinking about a change? Find out what real people think. Honest opinions on your change, with no comments or attractiveness scores.';
  // Keep exact shared changes tied to their own edited photo.
  const imagePath = look ? (look.edited_key ? `/api/comparisons/${look.id}/image/edited` : look.image) : '/brand/homepage-social-20261126.jpg';
  const image = new URL(imagePath, origin).toString();
  const imageAlt = look ? `Proposed change: ${look.description}` : 'OneChange: Small change. Big possibilities. Original brown hair beside a proposed copper hair colour, with an “I’m into it” reaction.';
  // Welcome and tracking/return query strings describe the same public homepage.
  const canonical = new URL(look ? `/c/${look.id}` : isHomepage ? '/' : url.pathname, origin).toString();
  const response = await env.ASSETS.fetch(new Request(new URL('/index.html', origin), {method: request.method === 'HEAD' ? 'HEAD' : 'GET'}));
  const tags = [
    `<link rel="canonical" href="${escape(canonical)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="OneChange">',
    `<meta property="og:title" content="${escape(socialTitle)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(canonical)}">`,
    `<meta property="og:image" content="${escape(image)}">`,
    `<meta property="og:image:alt" content="${escape(imageAlt)}">`,
    ...(look ? [] : ['<meta property="og:image:type" content="image/jpeg">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">']),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escape(socialTitle)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${escape(image)}">`,
    `<meta name="twitter:image:alt" content="${escape(imageAlt)}">`,
  ].join('');
  const rewritten = new HTMLRewriter()
    .on('title', {element(e) {e.setInnerContent(title);}})
    .on('meta[name="description"]', {element(e) {e.setAttribute('content', description);}})
    .on('head', {element(e) {e.append(tags, {html: true});}})
    .transform(response);
  const headers = new Headers(rewritten.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (env.NO_INDEX === 'true' || match && !look || !isHomepage && !look) headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(rewritten.body, {status: match && !look ? 404 : response.status, headers});
}
