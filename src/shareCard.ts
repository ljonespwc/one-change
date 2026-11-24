import type { Comparison } from './comparison';
import { responseLabels } from './comparison';

export type SharePurpose = 'opinion' | 'results';
export const comparisonLink = (origin: string, id: string, purpose: SharePurpose) => `${origin}/c/${encodeURIComponent(id)}${purpose === 'results' ? '?view=results' : ''}`;

async function loadPhoto(source: string) {
  const image = new Image(); image.src = source;
  await image.decode(); return image;
}
function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, fill: string) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fillStyle = fill; ctx.fill();
}
function wrap(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number, lineHeight: number, paint = true) {
  let line = '', lines = 0;
  for (const word of value.split(/\s+/)) {
    if (ctx.measureText(line + word).width > width && line) { if (paint) ctx.fillText(line.trim(), x, y + lines * lineHeight); lines++; line = ''; }
    // Long unbroken captions still fit the card.
    for (const character of word) {
      if (ctx.measureText(line + character).width > width) { if (paint) ctx.fillText(line, x, y + lines * lineHeight); lines++; line = ''; }
      line += character;
    }
    line += ' ';
  }
  if (line) { if (paint) ctx.fillText(line.trim(), x, y + lines * lineHeight); lines++; }
  return lines;
}
export async function renderShareCard(item: Comparison, purpose: SharePurpose, capturedAt: Date): Promise<Blob> {
  await Promise.all([document.fonts.load('800 51px Jakarta'), document.fonts.load('600 21px Jakarta'), document.fonts.load('400 18px Jakarta')]);
  const images = await Promise.all([loadPhoto(item.originalImage || item.image), loadPhoto(item.editedImage || item.image)]);
  const ratio = item.framing?.ratio || 1;
  const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = ratio === 1 ? 1330 : 1500;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('The image couldn’t be made in this browser. You can still copy the link.');
  ctx.fillStyle = '#f5f5ff'; ctx.fillRect(0, 0, 1200, canvas.height);
  rounded(ctx, 32, 32, 1136, canvas.height - 64, 44, '#ffffff');
  ctx.fillStyle = '#243253'; ctx.font = '800 38px Jakarta, sans-serif'; ctx.fillText('onechange.', 78, 106);
  rounded(ctx, 780, 66, 342, 56, 28, purpose === 'results' ? '#e4f3ec' : '#eee8ff');
  ctx.fillStyle = purpose === 'results' ? '#326e55' : '#7251ac'; ctx.font = '700 19px Jakarta, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(purpose === 'results' ? 'HERE’S WHAT PEOPLE THOUGHT' : 'WHAT DO YOU THINK?', 951, 102); ctx.textAlign = 'left';
  ctx.fillStyle = '#243253';
  let titleSize = 51;
  do { ctx.font = `800 ${titleSize}px Jakarta, sans-serif`; if (wrap(ctx, item.description, 0, 0, 1044, 58, false) <= 3) break; titleSize -= 2; } while (titleSize >= 16);
  wrap(ctx, item.description, 78, 197, 1044, 58);
  const w = 510, h = w / ratio, top = 383;
  for (let i = 0; i < 2; i++) {
    const x = 78 + i * 534, side = i === 0 ? 'original' : 'edited', image = images[i], crop = item.framing?.[side];
    ctx.font = '700 25px Jakarta, sans-serif'; ctx.fillStyle = i ? '#7350b0' : '#5c6780'; ctx.fillText(i ? 'AI edit' : 'Original', x, top - 22);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, top, w, h, 24); ctx.clip();
    if (crop) {
      const scale = Math.max(w / crop.width, h / crop.height) * crop.zoom;
      const dw = crop.width * scale, dh = crop.height * scale;
      ctx.drawImage(image, x + (w - dw) * crop.x, top + (h - dh) * crop.y, dw, dh);
    } else ctx.drawImage(image, x - i * w, top, w * 2, image.naturalHeight * (w * 2 / image.naturalWidth));
    ctx.restore(); ctx.strokeStyle = i ? '#d7c9f0' : '#dce3ef'; ctx.lineWidth = 3; ctx.stroke();
  }
  const bottom = top + h + 42;
  if (purpose === 'results') {
    ctx.font = '800 31px Jakarta, sans-serif'; ctx.fillStyle = '#243253'; ctx.fillText(`${item.total.toLocaleString()} ${item.total === 1 ? 'vote' : 'votes'}. Here’s how people voted.`, 78, bottom);
    const colors = ['#d97a88', '#e4a782', '#e5c969', '#77bca1', '#54a58c'];
    responseLabels.forEach((label, i) => {
      const y = bottom + 32 + i * 40, percent = item.total ? item.counts[i] / item.total * 100 : 0;
      ctx.font = '600 21px Jakarta, sans-serif'; ctx.fillStyle = '#465370'; ctx.fillText(label, 78, y + 19);
      rounded(ctx, 325, y, 510, 23, 11, '#f0f2f8'); if (percent) rounded(ctx, 325, y, Math.max(5, 510 * percent / 100), 23, 11, colors[i]);
      ctx.fillStyle = '#465370'; ctx.fillText(`${Math.round(percent)}%  ·  ${item.counts[i]} ${item.counts[i] === 1 ? 'vote' : 'votes'}`, 868, y + 19);
    });
    ctx.font = '500 18px Jakarta, sans-serif'; ctx.fillStyle = '#6a748b';
    ctx.fillText(`Snapshot · ${capturedAt.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`, 78, canvas.height - 93);
    ctx.fillText('Open the link for the latest results.', 78, canvas.height - 65);
  } else {
    rounded(ctx, 78, bottom - 2, 1044, 204, 28, '#eef0ff');
    ctx.fillStyle = '#344bd0'; ctx.font = '800 48px Jakarta, sans-serif'; ctx.fillText('Good change? You tell us.', 113, bottom + 67);
    ctx.fillStyle = '#586789'; ctx.font = '500 27px Jakarta, sans-serif'; ctx.fillText('Open the link and vote on the change.', 113, bottom + 124);
    ctx.fillStyle = '#6a748b'; ctx.font = '600 24px Jakarta, sans-serif'; ctx.fillText('One change. Your honest opinion.', 78, canvas.height - 82);
  }
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The image didn’t save. Try again.')), 'image/png'));
}

export async function renderSiteShareCard():Promise<Blob> {
  await Promise.all([document.fonts.load('800 66px Jakarta'),document.fonts.load('600 28px Jakarta')]);
  const pair=await loadPhoto('/images/jules-copper-hair-pair.webp');
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1200;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('The image couldn’t be made.');
  ctx.fillStyle='#f0f5f3';ctx.fillRect(0,0,1200,1200);rounded(ctx,35,35,1130,1130,46,'#ffffff');
  ctx.fillStyle='#263358';ctx.font='800 37px Jakarta, sans-serif';ctx.fillText('onechange.',80,113);
  ctx.font='800 68px Jakarta, sans-serif';ctx.fillText('Good change?',80,218);ctx.fillStyle='#5262c5';ctx.fillText('You tell us.',80,301);
  for(let i=0;i<2;i++) {
    const x=80+i*530,top=386,w=510,h=510;
    ctx.fillStyle=i?'#7954ad':'#5d6881';ctx.font='600 25px Jakarta, sans-serif';ctx.fillText(i?'AI edit':'Original',x,top-20);
    ctx.save();ctx.beginPath();ctx.roundRect(x,top,w,h,24);ctx.clip();
    const half=pair.naturalWidth/2,side=Math.min(half,pair.naturalHeight);
    ctx.drawImage(pair,i*half+(half-side)/2,(pair.naturalHeight-side)/2,side,side,x,top,w,h);ctx.restore();
  }
  rounded(ctx,80,933,1040,145,25,'#f0edff');ctx.fillStyle='#384ab8';ctx.font='800 36px Jakarta, sans-serif';ctx.fillText('One change. Your honest opinion.',112,991);
  ctx.fillStyle='#596785';ctx.font='600 25px Jakarta, sans-serif';ctx.fillText('Open the link. Rate a look. Help someone decide.',112,1040);
  ctx.fillStyle='#6a748b';ctx.font='600 23px Jakarta, sans-serif';ctx.fillText('A haircut? New glasses? What would you try?',80,1128);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('The image didn’t save.')),'image/png'));
}
