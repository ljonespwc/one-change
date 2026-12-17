// Browser regression harness using the actual app and deterministic, read-only API responses.
// No database, email, generation or payment service is connected.
// Open /c/original-a, /c/edited-a, /c/failure-a, /c/timeout-a, /c/cancel-a,
// /c/reduced-a or /c/mobile-a. Next change exercises a portrait-to-square transition.
// /c/retry-a fails twice. /c/long-a adds a progress banner, a long question and context.
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const port=Number(process.env.PHOTO_PREVIEW_PORT||3472),origin=`http://127.0.0.1:${port}`;
const requests=[];
const counts=new Map();
// Repeatable loop for /c/review-maya and /tests/laptop-preview.html.
const review = [
  ['maya', [13,13,74], 'Should I try copper curls?'],
  ['alex', [74,14,12], 'Should I lose the beard?', 'I’ve had it for years. I’m curious what you think of a clean shave.'],
  ['dalia', [29,38,33], 'Should I go makeup-free?'],
  ['lou', [52,23,25], 'Would fuller lips suit me?', 'I’m trying to decide whether this is a change I’d still like a year from now.'],
  ['mike', [10,10,80], 'What about a slimmer me?'],
];
function row(id){
  const pair=review.find(([name])=>id==='review-'+name);
  if(pair) {
    const [name,counts,description,context]=pair;
    const image='/images/marketing/20261128/'+name;
    const base=row('unvoted-a');
    return {...base,id,name:name[0].toUpperCase()+name.slice(1),description,context,change:description,
      originalImage:image+'-original.webp',editedImage:image+'-proposed.webp',counts,total:100};
  }
  if(id==='long-a')return {...row('ready-a'),id,
    description:'Would copper curls suit me better than my natural colour, or should I stick with what I have?',
    context:'I’ve had dark hair for years and I’m ready to try something warmer. I’d love to know which colour you prefer before I make the appointment.'};
  const second=id.endsWith('-b'),ratio=second?1:.75;
  const crop={x:id.startsWith('cropped-')?.2:.5,y:.5,zoom:id.startsWith('cropped-')?1.5:1,width:768,height:768/ratio};
  const voted=/^(voted|creator|ready|answered)-/.test(id);
  return {id,name:second?'Alex':'Maya',change:second?'A clean shave':'Copper curls',description:second?'Should I lose the beard?':'Should I try copper curls?',image:'',originalImage:`/api/comparisons/${id}/image/original`,editedImage:`/api/comparisons/${id}/image/edited`,framing:{ratio,original:crop,edited:crop},counts:[0,0,voted?1:0],total:voted?1:0,myVote:voted?1:null,status:'live',isOwner:false,feedLimit:100,inFeed:true};
}
const server=await createServer({root,configFile:false,cacheDir:`/private/tmp/onechange-photo-preview-${port}`,plugins:[react(),{
  name:'photo-transition-regression',
  transformIndexHtml(html,ctx){
    if(ctx.path==='/tests/laptop-preview.html')return html;
    if((ctx.originalUrl ?? ctx.path).startsWith('/c/review-'))return html.replace('<head>', '<head><script>localStorage.setItem("one-change-introduced","yes");localStorage.setItem("one-change-repeat-voting","on");</script>');
    return html.replace('<head>','<head><script>localStorage.clear();sessionStorage.clear();localStorage.setItem("one-change-introduced","yes");localStorage.setItem("one-change-repeat-voting",/^\\/c\\/(voted|creator|ready|unvoted|answered)-/.test(location.pathname)?"off":"on");localStorage.setItem("one-change-sound","off");</script>');},
  configureServer(server){server.middlewares.use((req,res,next)=>{
    const url=new URL(req.url,origin);
    if(url.pathname==='/__test/mobile-photos'){
      res.setHeader('Content-Type','text/html');
      return res.end('<!doctype html><html><head><title>OneChange phone preview</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f2f3f7}iframe{border:0;width:390px;max-width:100vw;height:min(844px,100dvh);background:white}</style></head><body><iframe title="OneChange phone preview" src="/c/original-a"></iframe></body></html>');
    }
    if(!url.pathname.startsWith('/api/') && url.pathname!=='/__test/requests')return next();
    res.setHeader('Cache-Control','private, no-store');
    if(req.method!=='GET'){res.statusCode=405;return res.end();}
    const image=url.pathname.match(/^\/api\/comparisons\/([a-z]+-[ab])\/image\/(original|edited)$/);
    if(image){
      const [,id,side]=image,scenario=id.slice(0,-2),second=id.endsWith('-b');
      const count=(counts.get(url.pathname)||0)+1;counts.set(url.pathname,count);
      const delayed=second&&((['original','cancel','timeout','reduced','mobile'].includes(scenario)&&side==='original')||(scenario==='edited'&&side==='edited'));
      const delay=delayed?(scenario==='timeout'?16500:3000):0;
      const record={url:url.pathname,count,delay,started:Date.now()};requests.push(record);
      const timer=setTimeout(()=>{
        if(res.destroyed)return;
        if(second&&side==='original'&&((scenario==='failure'&&count===1)||(scenario==='retry'&&count<=2))){res.statusCode=503;record.status=503;record.finished=Date.now();return res.end();}
        const name=second?'alex':'maya';const bytes=readFileSync(root+`public/images/marketing/20261128/${name}-${side==='edited'?'proposed':'original'}.webp`);
        res.setHeader('Content-Type','image/webp');res.setHeader('Content-Length',bytes.length);record.status=200;record.finished=Date.now();res.end(bytes);
      },delay);
      res.on('close',()=>{clearTimeout(timer);if(!record.finished)record.cancelled=Date.now();});
      return;
    }
    let data;
    if(url.pathname==='/__test/requests')data=requests;
    else if(url.pathname==='/api/analytics/config' || url.pathname==='/api/human-check')data={enabled:false};
    else if(url.pathname==='/api/session'){
      const scenario=(req.headers.referer||'').match(/\/c\/(mobile|voted|creator|ready|reaction|review|long|failure|retry|timeout|cancel|edited|original|reduced)-/)?.[1];
      const creator=scenario==='creator',ready=scenario==='ready'||scenario==='long';
      const votesGiven=creator?12:ready?10:scenario==='voted'?7:0;
      data=scenario?{user:{id:'isolated-photo-test',email:'photo-test@example.invalid'},profile:{gender:'Prefer not to say',ageRange:'35–44',changeIntent:'I’m just here to vote'},participation:{votesGiven,opinionCounts:[0,votesGiven,0],unlocked:creator||ready,progressToNextTarget:votesGiven%5,activeLook:creator?{id:'own-change',total:32,feedLimit:110}:null}}:{user:null,profile:null,participation:null};
    }
    else if(url.pathname==='/api/feed'){
      const ref=new URL(req.headers.referer||'/',origin);const scenario=ref.pathname.match(/\/c\/([a-z]+)-[ab]/)?.[1]||'original';
      const index=review.findIndex(([name])=>ref.pathname==='/c/review-'+name);
      if(index>=0) data=[row('review-'+review[(index+1)%review.length][0])];
      else {
        const seen=(url.searchParams.get('seen')||'').split(',');data=[row(scenario+'-b')].filter(r=>!seen.includes(r.id));
      }
    }else if(/^\/api\/comparisons\/[a-z]+-[ab]$/.test(url.pathname) || review.some(([name])=>url.pathname==='/api/comparisons/review-'+name))data=row(url.pathname.split('/').at(-1));
    else {res.statusCode=404;data={error:'Not available in this read-only test.'};}
    res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));
  });}
}],server:{host:'127.0.0.1',port,strictPort:true,fs:{allow:[root]}}});
await server.listen();console.log(`Photo transition tests: ${origin}/c/original-a`);
