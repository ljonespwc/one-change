import type { StoredComparison } from './creator';
interface PageEnv { DB: D1Database; ASSETS?: Fetcher; APP_ORIGIN?: string; NO_INDEX?: string }
const escape = (value: string) => value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export async function publicPage(request: Request,env: PageEnv) {
  if(!env.ASSETS)return new Response('Not found',{status:404});
  const url=new URL(request.url), origin=env.APP_ORIGIN||url.origin;
  const match=url.pathname.match(/^\/c\/([a-zA-Z0-9-]{1,80})$/);
  const look=match?await env.DB.prepare("SELECT * FROM comparisons WHERE id=? AND status='live'").bind(match[1]).first<StoredComparison>():null;
  const title=look?`${look.description} — One Change`:'One Change — one small change. What do you think?';
  const description=look?'See the original and the AI edit. Rate the change, then see what everyone thinks.':'Thinking about a new look? Compare one real photo with one AI edit and find out what people think.';
  // The exact edited photo is the preview; the destination always shows both.
  const image=look?(look.edited_key?`/api/comparisons/${look.id}/image/edited`:look.image):'/images/maya-pair.png';
  const canonical=new URL(look?`/c/${look.id}`:url.pathname,origin).toString();
  const response=await env.ASSETS.fetch(new Request(new URL('/index.html',origin),{method:request.method==='HEAD'?'HEAD':'GET'}));
  const tags=`<link rel="canonical" href="${escape(canonical)}"><meta property="og:type" content="website"><meta property="og:site_name" content="One Change"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(new URL(image,origin).toString())}"><meta name="twitter:card" content="summary_large_image">`;
  const rewritten=new HTMLRewriter().on('title',{element(e){e.setInnerContent(title);}}).on('meta[name="description"]',{element(e){e.setAttribute('content',description);}}).on('head',{element(e){e.append(tags,{html:true});}}).transform(response);
  const headers=new Headers(rewritten.headers);headers.set('Cache-Control','no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  if(env.NO_INDEX==='true' || match&&!look || !['/'].includes(url.pathname)&&!look)headers.set('X-Robots-Tag','noindex, nofollow');
  return new Response(rewritten.body,{status:match&&!look?404:response.status,headers});
}
