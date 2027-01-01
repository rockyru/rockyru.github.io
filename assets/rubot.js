// Ru Bot's chat window, on every page, and the homepage's message form. Starter questions are answered here for free; typed questions stream from the Worker in /worker.
{
const $ = s => document.querySelector(s);
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const API = LOCAL ? 'http://127.0.0.1:8787/api' : '/api';
const MARK = '\x1E'; // splits the answer from the usage figures that follow it
const EMAIL = 'ruther.bergonia@gmail.com';
const mail = `[${EMAIL}](mailto:${EMAIL})`;
const form = $('#msg'); // only the homepage has the form

document.body.insertAdjacentHTML('beforeend', `<button class="ask" type="button" aria-haspopup="dialog" aria-label="Ask Ru Bot"><svg class="ru" viewBox="8 8 84 84" aria-hidden="true"><path d="M14 14h72v60H40L26 88V74H14z" fill="#fff"/><g fill="#202124"><rect x="36" y="36" width="9" height="18"/><rect x="55" y="36" width="9" height="18"/></g></svg><span>Ask Ru Bot</span></button>
<div class="chat" id="ask" role="dialog" aria-labelledby="askName" tabindex="-1"><div class="top"><svg class="ru" viewBox="8 8 84 84" aria-hidden="true"><path d="M14 14h72v60H40L26 88V74H14z" fill="#fff"/><g fill="#202124"><rect x="36" y="36" width="9" height="18"/><rect x="55" y="36" width="9" height="18"/></g></svg><div><span id="askName">Ru Bot</span><small>Answers for me, from this site</small></div><button class="x" id="askClose" type="button" aria-label="Close chat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11m0-11l-11 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>
<div class="log" id="log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation with Ru Bot" data-lenis-prevent><div><p>Hi. Ask what I build, which tools I use, or whether I fit your project.</p></div></div>
<div class="chips" id="chips"></div>
<form id="askForm"><input id="q" type="text" maxlength="600" aria-label="Your question" placeholder="Ask about my work" autocomplete="off"><button class="btn" id="askSend">Ask</button></form><div class="by"><p class="nt" id="askNote">Ru Bot is an AI and can make mistakes.</p>${form ? '<a href="#talk">Message me</a>' : `<a href="mailto:${EMAIL}">Email me</a>`}</div></div>`);
const log = $('#log'), q = $('#q'), send = $('#askSend'), note = $('#askNote');
let history = [], busy = false, spent = false;

// Also the fallback when the Worker can't be reached.
const STARTERS = [
  ['What do you build?', /build|built|project|product|portfolio/i, "Five products of my own: [nostd](https://github.com/rockyru/nostd), [DXLAB](https://dxlab.cloud), [Sprntr](https://sprntr.dev), [CNTXTQRY](https://cntxtqry.com) and [RE:GOV](https://regov.app). At work I lead [SURI](/work/suri-research-information-system/) for UP Manila and PULSE for 24/7 Fleet Services."],
  ['What tools do you use?', /laravel|php|stack|vue|react|skill|tool|tech/i, 'Mostly Laravel, Vue, React, Next.js, TypeScript and MySQL, on Docker and Nginx. For AI I work with Claude and OpenAI. The full list is on my [about page](/about-ruther-bergonia/).'],
  ['Where have you worked?', /work|where|job|experience|year|career|resume|cv/i, "UP Manila since 2021, first at the graduate office for the health sciences and since 2025 at the research grants office. Since October 2026 I'm also with 24/7 Fleet Services. My [résumé](/assets/ruther-bergonia-resume.pdf) has the rest."],
  ['Are you available?', /hire|available|availab|contact|email|reach|freelance/i, `Yes, I'm open to new work and client projects, remotely across time zones. ${form ? '[Send me a message](#talk) or email' : 'Email me at'} ${mail}. I reply within one business day.`],
];

// Small, safe Markdown: paragraphs, bullets, bold and links.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// New tab, so following a link doesn't lose the conversation
const link = (u, t) => `<a href="${u}"${/^(mailto:|#)/.test(u) ? '' : ' target="_blank" rel="noopener"'}>${t}</a>`;
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|mailto:[^\s)]+|#[\w-]+)\)/g, (m, t, u) => link(u, t))
  .replace(/(^|[\s(])(https?:\/\/[^\s<)]*[^\s<).,])/g, (m, pre, u) => pre + link(u, u))
  .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.]*\w)/g, (m, pre, u) => pre + link('mailto:' + u, u));
const md = t => t.trim().split(/\n\s*\n/).map(b => {
  const lines = b.split('\n'), li = /^\s*[-*•]\s+/;
  return lines.every(l => li.test(l)) ? `<ul>${lines.map(l => `<li>${inline(l.replace(li, ''))}</li>`).join('')}</ul>` : `<p>${lines.map(inline).join('<br>')}</p>`;
}).join('');

const down = () => { log.scrollTop = log.scrollHeight; };
function bubble(html, you) {
  const d = document.createElement('div'); if (you) d.className = 'you';
  d.innerHTML = html; log.append(d); down(); return d;
}
function setSpent(u) {
  if (!u || !u.limit) return;
  spent = (u.used || 0) >= u.limit; q.disabled = spent; send.disabled = spent || busy;
  if (spent) note.textContent = `You've used up your typed questions${u.resetAt ? ' until ' + new Date(u.resetAt).toLocaleDateString([], { month: 'long', day: 'numeric' }) : ''}. The buttons above still work.`;
}
function reply(el, text) { el.innerHTML = md(text); history.push({ role: 'assistant', content: text.slice(0, 600) }); down(); }

async function fromWorker(el) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 45000);
  let text = '';
  try {
    const res = await fetch(API + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ messages: history.slice(-6) }) });
    if (res.status === 429) {
      const d = await res.json().catch(() => ({}));
      if (d.error === 'budget') { setSpent(d); return `You've used up your typed questions for now. Email me at ${mail} and I'll answer for real.`; }
      return d.error || '';
    }
    if (!res.ok || !res.body) return '';
    const reader = res.body.getReader(), dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      text += dec.decode(value, { stream: true });
      const shown = text.split(MARK)[0]; if (shown.trim()) { el.innerHTML = md(shown); down(); }
    }
  } catch (e) { /* cut off or unreachable: keep whatever arrived */ } finally { clearTimeout(timer); }
  const [answer, usage] = text.split(MARK);
  if (usage) { try { setSpent(JSON.parse(usage)); } catch (e) {} }
  return answer.trim();
}

async function ask(text, canned) {
  text = text.trim(); if (!text || busy) return;
  busy = true; send.disabled = true; q.value = '';
  bubble(`<p>${esc(text)}</p>`, true); history.push({ role: 'user', content: text });
  const el = bubble('<span class="wait" role="img" aria-label="Ru Bot is answering"><i></i><i></i><i></i></span>');
  const answer = canned || await fromWorker(el);
  reply(el, answer || STARTERS.find(s => s[1].test(text))?.[2] || `I can't answer that right now. Email me at ${mail} and I'll reply within one business day.`);
  busy = false; send.disabled = spent;
}

// The window. On phones it fills the screen, so the page behind is switched off while it's open.
const chat = $('#ask'), tab = $('.ask'), small = matchMedia('(max-width: 560px)');
let opener = null;
const cover = on => { for (const e of document.body.children) if (e !== chat) e.inert = on; document.documentElement.style.overflow = on ? 'hidden' : ''; };
function openChat(from) {
  opener = from || tab; chat.classList.add('open'); tab.classList.add('off'); cover(small.matches);
  (matchMedia('(pointer: fine)').matches && !q.disabled ? q : chat).focus({ preventScroll: true }); // no surprise keyboard on phones
}
function closeChat(back = true) {
  if (!chat.classList.contains('open')) return;
  chat.classList.remove('open'); tab.classList.remove('off'); cover(false);
  if (back) opener.focus({ preventScroll: true });
}
// Any "Ask Ru Bot" button or link opens the chat on the page it's on. The links still work as plain links in a new tab.
document.addEventListener('click', e => {
  const b = e.target.closest('.ask, [data-ask], a[href="#ask"], a[href="/#ask"], a[href^="/?q="]');
  if (!b || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); openChat(b.closest('dialog') ? tab : b);
  if (b.search) askLinked(new URLSearchParams(b.search).get('q'));
});
$('#askClose').addEventListener('click', () => closeChat());
chat.addEventListener('keydown', e => { if (e.key === 'Escape') closeChat(); });
chat.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) closeChat(false); }); // then the page scrolls there
small.addEventListener('change', () => { if (chat.classList.contains('open')) cover(small.matches); });

for (const [label, , answer] of STARTERS) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
  b.addEventListener('click', () => ask(label, answer)); $('#chips').append(b);
}
$('#askForm').addEventListener('submit', e => { e.preventDefault(); ask(q.value); });
q.addEventListener('focus', () => fetch(API + '/chat/usage', { cache: 'no-store' }).then(r => r.ok && r.json()).then(setSpent).catch(() => {}), { once: true });

// Other pages link here: /#ask opens the chat, /?q=... opens it with that question asked
function askLinked(text) {
  const starter = STARTERS.find(s => s[0].toLowerCase() === text.trim().toLowerCase());
  ask(text.slice(0, 600), starter?.[2]);
}
const asked = new URLSearchParams(location.search).get('q');
const fromLink = () => { if (location.hash !== '#ask') return; window.history.replaceState(null, '', location.pathname); openChat(); };
if (asked) { window.history.replaceState(null, '', location.pathname); openChat(); askLinked(asked); }
fromLink(); addEventListener('hashchange', fromLink);

// Message form. The Worker wants a signed token that is at least 4 seconds old.
if (form) {
const say = (t, bad) => { const n = $('#msgNote'); n.textContent = t; n.classList.toggle('bad', !!bad); };
let token = '', siteKey = '', tokenAt = 0;
async function getToken() {
  try {
    const d = await (await fetch(API + '/contact/token', { cache: 'no-store' })).json();
    token = d.token || ''; tokenAt = Date.now(); siteKey = d.turnstileSiteKey || '';
    if (siteKey && !$('#cf-turnstile')) { const s = document.createElement('script'); s.id = 'cf-turnstile'; s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; document.head.append(s); }
  } catch (e) { /* sending will offer the email address instead */ }
}
const turnstileToken = () => new Promise(done => {
  if (!siteKey || !window.turnstile) return done('');
  const h = document.createElement('div'); h.className = 'hp'; document.body.append(h);
  const end = t => { done(t); h.remove(); };
  try { window.turnstile.render(h, { sitekey: siteKey, size: 'invisible', callback: end, 'error-callback': () => end('') }); } catch (e) { end(''); }
  setTimeout(() => end(''), 15000);
});
form.addEventListener('focusin', () => { if (!token) getToken(); }, { once: true });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(form)), bad = (id, t) => { say(t, true); $(id).focus(); };
  if (v.message.trim().length < 10) return bad('#mText', 'Add a little more about what you need.');
  if (v.name.trim().length < 2) return bad('#mName', 'Add your name so I know who to reply to.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) return bad('#mEmail', 'That email looks incomplete. It should be like name@example.com.');
  const b = $('#msgSend'); b.disabled = true; b.textContent = 'Sending'; let error = '';
  try {
    if (!token) await getToken();
    const early = 4300 - (Date.now() - tokenAt); if (token && early > 0) await new Promise(r => setTimeout(r, early));
    const res = await fetch(API + '/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, token, turnstile: await turnstileToken() }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) error = d.error || 'Something went wrong';
  } catch (x) { error = "Couldn't connect"; }
  b.disabled = false; b.textContent = 'Send message'; token = '';
  if (error) { say(`${error}. Your message is still here, so try again or email ${EMAIL}.`, true); getToken(); }
  else { say(`Sent. I'll reply to ${v.email.trim()} within one business day.`); form.reset(); getToken(); }
});
}
}
