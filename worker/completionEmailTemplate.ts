// Approved inbox previews, 28 November 2026. Keep all three voices in sync.
const escape = (value: unknown) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const templates = [
  {
    "subject": "Your results are ready. A quick note from me.",
    "paragraphs": [
      "I’m Lance, the founder of OneChange. Thanks for giving it a try. Putting a possible change out there can feel personal, and I hope hearing from other people has helped you feel clearer about it.",
      "If there’s something I could make better, I’d love to hear it. Just reply to this email.",
      "And if OneChange helped you decide, a sentence or two about your experience would mean a lot. If you’re happy for me to share it on the site, please say so."
    ],
    "signoff": "Thanks again,",
    "founderTitle": true
  },
  {
    "subject": "Your next set of results is ready.",
    "paragraphs": [
      "Thanks for coming back to OneChange. Your next set of opinions is ready, and I hope it helps with your decision.",
      "It’s good to have you here again."
    ],
    "signoff": "All the best,",
    "founderTitle": false
  },
  {
    "subject": "Your latest results are ready.",
    "paragraphs": [
      "Another set of opinions is ready for you. Thanks for continuing to bring your ideas to OneChange.",
      "I hope this round gives you something useful to consider."
    ],
    "signoff": "Take care,",
    "founderTitle": false
  }
];

export function renderCompletionEmail(input: {variant:1|2|3; question:string; target:number; comparisonId:string; origin:string; unsubscribeToken:string}) {
  const base=new URL(input.origin);
  if(!['http:','https:'].includes(base.protocol))throw new Error('Invalid email origin');
  const item={...templates[input.variant-1],question:input.question,target:input.target,preheader:input.target+' opinions on your change. Your results are ready.'};
  const resultsUrl=new URL('/your-comparisons/'+encodeURIComponent(input.comparisonId),base).href;
  const preferenceUrl=new URL('/email-preferences/'+encodeURIComponent(input.unsubscribeToken),base).href;
  const logo=escape(new URL('/brand/logo-email.png?v=refined-20261126',base).href);
  const paragraphs = item.paragraphs.map(value => `<p style="margin:0 0 20px">${escape(value)}</p>`).join('');
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escape(item.subject)}</title>
<style>@media only screen and (max-width:600px){.email-shell{padding:12px 8px!important}.email-pad{padding:28px 22px!important}.results-card{padding:24px 20px!important}.email-heading{font-size:27px!important}}</style></head>
<body style="margin:0;padding:0;background:#f7f6fa;color:#29283b;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${escape(item.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f7f6fa"><tr><td class="email-shell" align="center" style="padding:32px 12px">
<table role="presentation" width="560" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:560px;border:1px solid #e9e5ed;border-radius:18px"><tr><td class="email-pad" style="padding:36px 36px 32px">
<a href="${escape(new URL('/welcome',base).href)}" style="text-decoration:none"><img src="${logo}" width="200" height="48" alt="OneChange — For a change, ask a human." style="display:block;width:200px;max-width:100%;height:auto;border:0"></a>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:30px"><tr><td class="results-card" bgcolor="#fff0e5" style="padding:28px 26px;border:1px solid #f3d9c5;border-radius:14px">
<h1 class="email-heading" style="font-size:29px;line-height:1.18;letter-spacing:-.7px;color:#201b32;margin:0 0 14px;font-weight:700">Your results are ready.</h1>
<p style="margin:0 0 6px;font-size:16px;line-height:1.5;color:#6c4c3d">${item.target} opinions on your change:</p>
<p style="margin:0 0 22px;font-size:18px;line-height:1.45;font-weight:700;color:#49313d">${escape(item.question)}</p>
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#6d3fd2" style="border-radius:10px;mso-padding-alt:14px 22px"><a href="${escape(resultsUrl)}" style="display:inline-block;padding:14px 22px;font-size:16px;line-height:20px;font-weight:700;text-decoration:none;color:#ffffff;border-radius:10px">See your results</a></td></tr></table>
</td></tr></table>
<div style="padding-top:28px;font-size:16px;line-height:1.65;color:#353345"><p style="margin:0 0 18px">Hi,</p>${paragraphs}<p style="margin:26px 0 0">${escape(item.signoff)}<br><strong style="font-size:18px;color:#201b32">Lance</strong>${item.founderTitle ? '<br><span style="font-size:14px;color:#767080">Founder, OneChange</span>' : ''}</p></div>
<p style="margin:30px 0 0;padding-top:20px;border-top:1px solid #ede9f0;color:#817989;font-size:12px;line-height:1.6">You’re receiving this because a change you posted reached its opinion target.<br><a href="${escape(preferenceUrl)}" style="color:#6d3fd2">Turn off completion emails</a></p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `Your results are ready.\n\n${item.target} opinions on your change:\n${item.question}\n\nSee your results: ${resultsUrl}\n\nHi,\n\n${item.paragraphs.join('\n\n')}\n\n${item.signoff}\nLance${item.founderTitle ? '\nFounder, OneChange' : ''}\n\nYou’re receiving this because a change you posted reached its opinion target.\nTurn off completion emails: ${preferenceUrl}`;
  return {subject:item.subject,html,text};
}
