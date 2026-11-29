import { useCallback, useEffect, useRef, useState } from 'react';

type Config = {enabled:boolean;siteKey:string|null};
type Turnstile = {
  render: (container:HTMLElement, options:Record<string,unknown>)=>string;
  reset: (id:string)=>void;
  remove: (id:string)=>void;
};
declare global { interface Window { turnstile?:Turnstile } }
let configRequest:Promise<Config>|undefined;
let scriptRequest:Promise<Turnstile>|undefined;
async function config() {
  if(!configRequest)configRequest=fetch('/api/human-check',{credentials:'same-origin',signal:AbortSignal.timeout(8000)})
    .then(async response=>{if(!response.ok)throw Error('Verification couldn’t load. Please try again.');return await response.json() as Config;})
    .catch(error=>{configRequest=undefined;throw error;});
  return configRequest;
}
async function script() {
  if(window.turnstile)return window.turnstile;
  if(!scriptRequest)scriptRequest=new Promise<Turnstile>((resolve,reject)=>{
    const node=document.createElement('script');
    const fail=()=>{clearTimeout(timer);node.remove();scriptRequest=undefined;reject(Error('Verification couldn’t load. Check your connection and try again.'));};
    const timer=setTimeout(fail,15_000);
    node.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    node.async=true;
    node.onload=()=>{if(!window.turnstile){fail();return;}clearTimeout(timer);resolve(window.turnstile);};
    node.onerror=fail;
    document.head.appendChild(node);
  });
  return scriptRequest;
}

/** Prepares checks in the background. Each protected request consumes a fresh token. */
export function useHumanCheck(action:'signin'|'vote', active=true) {
  const container=useRef<HTMLDivElement>(null);
  const prompt=useRef<HTMLDivElement>(null);
  const activeRef=useRef(active);
  activeRef.current=active;
  const mounted=useRef(true), generation=useRef(0);
  const ready=useRef<Promise<Config>|null>(null);
  const widget=useRef<string|null>(null);
  const token=useRef<{value:string;at:number}|null>(null);
  const restart=useRef(false);
  const inFlight=useRef(false), attempt=useRef(0);
  const pending=useRef<{resolve:(token:string)=>void;reject:(error:Error)=>void;timer:ReturnType<typeof setTimeout>}|null>(null);
  const [waiting,setWaiting]=useState(false),[interactive,setInteractive]=useState(false);
  const settle=useCallback((value?:string,error?:Error)=>{
    const request=pending.current;
    pending.current=null;
    if(request){clearTimeout(request.timer);if(error)request.reject(error);else request.resolve(value!);}
    if(mounted.current)setWaiting(false);
  },[]);
  const initialize=useCallback(()=>{
    if(ready.current)return ready.current;
    const current=generation.current;
    ready.current=(async()=>{
      const settings=await config();
      if(!settings.enabled)return settings;
      if(!settings.siteKey)throw Error('Verification is temporarily unavailable. Please try again shortly.');
      const client=await script();
      if(!mounted.current || generation.current!==current || !container.current)throw Error('Verification was cancelled. Your choice hasn’t been submitted.');
      widget.current=client.render(container.current,{
        sitekey:settings.siteKey,action,appearance:'interaction-only',execution:'render',size:action==='signin'?'compact':'flexible',theme:'light',
        retry:'never','refresh-expired':'auto','refresh-timeout':'auto',
        callback:(value:string)=>{
          if(generation.current!==current)return;
          restart.current=false;setInteractive(false);
          if(pending.current){token.current=null;restart.current=true;settle(value);}
          else token.current={value,at:Date.now()};
        },
        'before-interactive-callback':()=>{
          if(generation.current!==current)return;
          setInteractive(true);
        },
        'after-interactive-callback':()=>{if(generation.current===current)setInteractive(false);},
        'expired-callback':()=>{if(generation.current===current)token.current=null;},
        'error-callback':()=>{
          if(generation.current!==current)return;
          token.current=null;restart.current=true;setInteractive(false);
          settle(undefined,Error('Verification couldn’t finish. Your choice is still here. Please try again.'));
          return true;
        },
        'timeout-callback':()=>{
          if(generation.current!==current)return;
          token.current=null;restart.current=true;setInteractive(false);
          settle(undefined,Error('Verification timed out. Your choice is still here. Please try again.'));
        },
      });
      return settings;
    })().catch(error=>{if(generation.current===current)ready.current=null;throw error;});
    return ready.current;
  },[action,settle]);
  const release=useCallback(()=>{
    generation.current++;attempt.current++;
    settle(undefined,Error('Verification was cancelled. Your choice hasn’t been submitted.'));
    if(widget.current)window.turnstile?.remove(widget.current);
    widget.current=null;ready.current=null;token.current=null;restart.current=false;
  },[settle]);
  // The vote prompt also mounts on the loading screen while claiming a first opinion.
  // Never reuse a widget or cached proof after its actual DOM container is removed.
  const attach=useCallback((node:HTMLDivElement|null)=>{
    if(container.current===node)return;
    release();
    container.current=node;
    setInteractive(false);
    if(node && activeRef.current)void initialize().catch(()=>{});
  },[initialize,release]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{mounted.current=false;release();};
  },[release]);
  useEffect(()=>{if(active && container.current)void initialize().catch(()=>{});},[active,initialize]);
  useEffect(()=>{
    // Wait for React to show the instruction before bringing the whole check into view.
    if(waiting && interactive)prompt.current?.scrollIntoView({block:'center',behavior:'instant'});
  },[waiting,interactive]);
  const getToken=useCallback(async()=>{
    if(inFlight.current)throw Error('Verification is already in progress.');
    inFlight.current=true;
    const currentAttempt=++attempt.current;
    setWaiting(true);
    try {
      const settings=await initialize();
      if(!mounted.current || currentAttempt!==attempt.current)throw Error('Verification was cancelled. Your choice hasn’t been submitted.');
      if(!settings.enabled){setWaiting(false);return undefined;}
      const cached=token.current;
      token.current=null;
      if(cached && Date.now()-cached.at<240_000){restart.current=true;setWaiting(false);return cached.value;}
      return await new Promise<string>((resolve,reject)=>{
        pending.current={resolve,reject,timer:setTimeout(()=>{
          restart.current=true;
          settle(undefined,Error('Verification is taking too long. Your choice is still here. Please try again.'));
        },120_000)};
        if(restart.current || cached){restart.current=false;window.turnstile!.reset(widget.current!);}
      });
    } catch(error){if(mounted.current)setWaiting(false);throw error;}
    finally {inFlight.current=false;}
  },[initialize,settle]);
  const cancel=useCallback(()=>{
    attempt.current++;
    if(mounted.current)setWaiting(false);
    if(pending.current){restart.current=true;settle(undefined,Error('Verification was cancelled. Your choice hasn’t been submitted.'));}
  },[settle]);
  const prepare=useCallback(()=>{
    if(widget.current && restart.current && !pending.current){restart.current=false;token.current=null;window.turnstile?.reset(widget.current);}
  },[]);
  return {getToken,prepare,cancel,waiting,interactive,element:<div ref={prompt} className="human-check" data-action={action} data-interactive={interactive} hidden={!active && !waiting}>
    {interactive && action==='vote' && <p className="human-check-instruction" role="status"><strong>One quick check before you vote</strong><span>Check the box below to continue.</span></p>}
    <div ref={attach}/>
    {waiting && <p className="small muted" role="status">{interactive ? action==='vote' ? 'Your choice is still here.' : 'Please check the box to continue. Your choice is still here.' : 'Checking your connection…'}</p>}
  </div>};
}
