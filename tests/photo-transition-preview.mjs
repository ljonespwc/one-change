// Browser regression harness using the actual app and deterministic, read-only API responses.
// No database, email, generation or payment service is connected.
// Open /c/original-a, /c/edited-a, /c/failure-a, /c/timeout-a, /c/cancel-a,
// /c/reduced-a or /c/mobile-a. Next change exercises a portrait-to-square transition.
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const requests=[];
const counts=new Map();
function row(id){
  const second=id.endsWith('-b'),ratio=second?1:.75;
  const crop={x:.5,y:.5,zoom:1,width:768,height:768/ratio};
  return {id,name:second?'Alex':'Maya',change:second?'A clean shave':'Copper curls',description:second?'Should the beard go? You decide!':'Copper curls, yes or no??',image:'',originalImage:`/api/comparisons/${id}/image/original`,editedImage:`/api/comparisons/${id}/image/edited`,framing:{ratio,original:crop,edited:crop},counts:[0,0,0,0,0],total:0,myVote:null,status:'live',isOwner:false,feedLimit:100,inFeed:true};
}
const server=await createServer({root,configFile:false,cacheDir:'/private/tmp/onechange-transition-vite-cache',plugins:[react(),{
  name:'photo-transition-regression',
  transformIndexHtml(html){return html.replace('<head>','<head><script>localStorage.clear();sessionStorage.clear();localStorage.setItem("one-change-introduced","yes");localStorage.setItem("one-change-repeat-voting","on");localStorage.setItem("one-change-sound","off");</script>');},
  configureServer(server){server.middlewares.use((req,res,next)=>{
    const url=new URL(req.url,'http://127.0.0.1:3472');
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
        if(second&&scenario==='failure'&&side==='original'&&count===1){res.statusCode=503;record.status=503;record.finished=Date.now();return res.end();}
        const name=second?'alex':'maya';const bytes=readFileSync(root+`public/images/marketing/20261128/${name}-${side==='edited'?'proposed':'original'}.webp`);
        res.setHeader('Content-Type','image/webp');res.setHeader('Content-Length',bytes.length);record.status=200;record.finished=Date.now();res.end(bytes);
      },delay);
      res.on('close',()=>{clearTimeout(timer);if(!record.finished)record.cancelled=Date.now();});
      return;
    }
    let data;
    if(url.pathname==='/__test/requests')data=requests;
    else if(url.pathname==='/api/analytics/config')data={enabled:false};
    else if(url.pathname==='/api/session')data=(req.headers.referer||'').includes('/c/mobile-')?{user:{id:'isolated-photo-test',email:'photo-test@example.invalid'},profile:{gender:'Prefer not to say',ageRange:'35–44',personalStyle:'Prefer not to say'},participation:{votesGiven:0,opinionCounts:[0,0,0,0,0],unlocked:false,availableExtensions:0,activeLook:null}}:{user:null,profile:null,participation:null};
    else if(url.pathname==='/api/feed'){
      const ref=new URL(req.headers.referer||'/','http://127.0.0.1:3472');const scenario=ref.pathname.match(/\/c\/([a-z]+)-[ab]/)?.[1]||'original';
      const seen=(url.searchParams.get('seen')||'').split(',');data=[row(scenario+'-b')].filter(r=>!seen.includes(r.id));
    }else if(/^\/api\/comparisons\/[a-z]+-[ab]$/.test(url.pathname))data=row(url.pathname.split('/').at(-1));
    else {res.statusCode=404;data={error:'Not available in this read-only test.'};}
    res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));
  });}
}],server:{host:'127.0.0.1',port:3472,strictPort:true,fs:{allow:[root]}}});
await server.listen();console.log('Photo transition tests: http://127.0.0.1:3472/c/original-a');
