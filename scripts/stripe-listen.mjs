// Local sandbox forwarding only. Never pass keys on the command line or print them.
import {readFileSync,writeFileSync,mkdirSync,chmodSync,existsSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {execFileSync,spawn} from 'node:child_process';
import {resolve} from 'node:path';
import Stripe from 'stripe';

const file=resolve('.dev.vars'),vars=parseEnv(readFileSync(file,'utf8'));
if(vars.BILLING_MODE!=='test' || !/^sk_test_[A-Za-z0-9]+$/.test(vars.STRIPE_TEST_SECRET_KEY || ''))throw Error('Configure BILLING_MODE=test and the sandbox key in .dev.vars first.');
const port=Number(process.env.BILLING_LOCAL_PORT || 3436);
if(!Number.isInteger(port) || port<1024 || port>65535)throw Error('Invalid local port.');
const stripe=new Stripe(vars.STRIPE_TEST_SECRET_KEY);
const account=await stripe.accounts.retrieve();
if(account.id!=='acct_1UffFxGdTbJ9pstP')throw Error('This key is not for the OneChange sandbox.');
mkdirSync('.wrangler',{recursive:true});
const localBinary=resolve('.wrangler/bin/stripe');
const binary=process.env.STRIPE_CLI_PATH || (existsSync(localBinary)?localBinary:'stripe');
const common=['--config',resolve('.wrangler/stripe-cli.toml'),'--project-name','onechange-sandbox','--device-name','onechange-local'];
const env={...process.env,STRIPE_API_KEY:vars.STRIPE_TEST_SECRET_KEY};
let secret;
try {secret=execFileSync(binary,[...common,'listen','--skip-update','--print-secret'],{env,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000}).trim();}
catch {throw Error('Could not start the Stripe CLI. Install the official Stripe CLI or set STRIPE_CLI_PATH.');}
if(!/^whsec_[A-Za-z0-9]+$/.test(secret))throw Error('Stripe did not return a webhook signing secret.');
// Re-read immediately before writing so other local settings are preserved.
const previous=readFileSync(file,'utf8').replace(/^STRIPE_TEST_WEBHOOK_SECRET=.*\n?/gm,'');
writeFileSync(file,previous.trimEnd()+'\nSTRIPE_TEST_WEBHOOK_SECRET='+secret+'\n',{mode:0o600});chmodSync(file,0o600);
console.log(`Sandbox webhook configured. Forwarding to http://localhost:${port}/api/billing/webhook. No live payments.`);
const child=spawn(binary,[...common,'listen','--skip-update','--events-from','@self','--events','checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired,refund.created,refund.updated,refund.failed,charge.refunded','--forward-to',`http://localhost:${port}/api/billing/webhook`],{env,stdio:['ignore','pipe','pipe']});
for(const stream of [child.stdout,child.stderr]){
  let pending='';
  stream.on('data',chunk=>{pending+=chunk;const lines=pending.split('\n');pending=lines.pop();for(const line of lines)console.log(line.replace(/(?:sk_test_|whsec_)[A-Za-z0-9]+/g,'[redacted]'));});
}
child.on('error',()=>{console.error('Stripe CLI stopped. Restart npm run billing:listen.');process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code || 0;});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
