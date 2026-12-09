// Rebuild with: node scripts/render-homepage-social.mjs
// Uses approved marketing assets and the project's existing Sharp installation.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const asset=path=>join(root,'public',path);
const layers=[];
const svg=body=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${body}</svg>`);
async function text(value,x,y,size,color,weight='semibold') {
  const font=weight==='extrabold'?'ExtraBold':weight==='regular'?'Regular':'SemiBold';
  const input=await sharp({text:{text:`<span foreground="${color}">${value}</span>`,font:`Plus Jakarta Sans ${font} ${size}`,fontfile:asset(`fonts/jakarta-${weight}.ttf`),rgba:true,dpi:72}}).png().toBuffer();
  layers.push({input,left:x,top:y});
}

layers.push({input:svg(`<rect width="1200" height="630" fill="#fbf8f4"/><ellipse cx="1010" cy="324" rx="320" ry="286" fill="#f5dfcc"/><circle cx="1135" cy="60" r="26" fill="#d9d2fc"/><path d="M616 66h20m-10-10v20" stroke="#f4a24f" stroke-width="5" stroke-linecap="round"/><rect x="641" y="140" width="510" height="380" rx="25" fill="#d8c2ad" opacity=".35"/><rect x="635" y="129" width="510" height="380" rx="25" fill="#fff" stroke="#e4d9d0" stroke-width="2"/>`),left:0,top:0});
layers.push({input:await sharp(asset('brand/logo.svg')).resize(330).png().toBuffer(),left:48,top:48});
await text('A new look.',52,207,63,'#171238','extrabold');
await text('A big decision.',52,286,63,'#7756dd','extrabold');
await text('Get a fresh perspective',55,399,29,'#4f4863');
await text('before you decide.',55,440,29,'#4f4863');
await text('onechange.me',56,548,22,'#7756dd','extrabold');
await text('Which do you prefer?',710,75,28,'#70441f','extrabold');
for(const [i,side] of ['original','proposed'].entries()) {
  const photo=await sharp(asset(`images/marketing/20261128/lena-${side}.webp`)).resize(237,316).png().toBuffer();
  layers.push({input:photo,left:650+i*243,top:145});
}
await text('Original photo',705,475,17,'#5b526a');
await text('Proposed change',940,475,17,'#5b526a');
for (const x of [672,915]) {
  layers.push({input:svg(`<rect x="${x}" y="397" width="192" height="52" rx="26" fill="#ffffffef" stroke="#cbd1de"/>`),left:0,top:0});
  layers.push({input:await sharp(asset('reactions/soft-sculpted/into-it/rest.webp')).grayscale().resize(62,62).png().toBuffer(),left:x+1,top:391});
  await text('Prefer this',x+64,413,18,'#303a50','extrabold');
}
layers.push({input:svg('<rect x="780" y="530" width="220" height="52" rx="26" fill="#fff" stroke="#cbd1de"/>'),left:0,top:0});
layers.push({input:await sharp(asset('reactions/soft-sculpted/toss-up/rest.webp')).grayscale().resize(62,62).png().toBuffer(),left:785,top:524});
await text('No preference',847,545,18,'#303a50','extrabold');
const output=asset('brand/homepage-social-20261128.jpg');
await sharp({create:{width:1200,height:630,channels:3,background:'#fbf8f4'}}).composite(layers).jpeg({quality:90,mozjpeg:true,chromaSubsampling:'4:4:4'}).toFile(output);
console.log(`${output} (${readFileSync(output).length.toLocaleString()} bytes)`);
