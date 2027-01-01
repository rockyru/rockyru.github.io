// Phone menu for every page. A native dialog, so focus and Escape are handled by the browser.
{
const bar = document.querySelector('.bar, .topbar'), home = document.querySelector('.bar') ? '' : '/'; // on the homepage, links to its own sections stay in the page
const icon = d => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const DOWN = 'm7 10 5 5 5-5', RIGHT = 'M5 12h14m-6-6 6 6-6 6', OUT = 'M7 17 17 7M8 7h9v9', CHAT = 'M5 5h14v11h-8l-4 4v-4H5z';
const group = (title, links) => `<details name="nav"><summary>${title}<span>${icon(DOWN)}</span></summary>${links.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}</details>`;

const open = document.createElement('button');
open.type = 'button'; open.className = 'menu'; open.innerHTML = icon('M4 7h16M4 12h16M4 17h16');
open.setAttribute('aria-label', 'Open menu'); open.setAttribute('aria-haspopup', 'dialog');
bar.prepend(open);

const nav = document.createElement('dialog');
nav.id = 'mobile-nav'; nav.setAttribute('aria-label', 'Menu'); nav.setAttribute('data-lenis-prevent', '');
nav.innerHTML = `<header><button type="button" aria-label="Close menu">${icon('m6 6 12 12M6 18 18 6')}</button><a href="${home || '#top'}"><img src="/assets/rmb-mark.svg" alt="">Ruther Bergonia</a></header>
<nav aria-label="Phone menu">
${group('Products', [[home + '#products', 'See all five'], ['https://github.com/rockyru/nostd', 'nostd'], ['https://dxlab.cloud', 'DXLAB'], ['https://sprntr.dev', 'Sprntr'], ['https://cntxtqry.com', 'CNTXTQRY'], ['https://regov.app', 'RE:GOV']])}
${group('Work', [['/work/', 'All case studies'], ['/work/suri-research-information-system/', 'SURI'], ['/work/go-aral-graduate-support-platform/', 'GO-ARAL'], ['/work/aria-controlled-response-ai/', 'ARIA'], ['/work/race-platform-orchestration/', 'TRACE'], ['/work/rbuilds-ai-engineering-team/', 'RBUILDS']])}
<a href="/services/">Services</a>
<a href="/about-ruther-bergonia/">About</a>
<a href="/contact/">Contact</a>
<div class="go-to"><a href="${home}#ask">Ask Ru Bot<span>${icon(CHAT)}</span></a><a href="${home}#talk">Get in touch<span>${icon(RIGHT)}</span></a><a href="/assets/ruther-bergonia-resume.pdf">Résumé<span>${icon(RIGHT)}</span></a><a href="https://github.com/rockyru">GitHub<span>${icon(OUT)}</span></a></div>
</nav>`;
document.body.append(nav);
// Mark active mobile drawer link matching current pathname
const path = location.pathname.replace(/\/?$/, '/');
nav.querySelectorAll('a[href]').forEach(a => {
  const href = a.getAttribute('href');
  if (!href || /^https?:|#|assets/.test(href)) return;
  const norm = href.replace(/\/?$/, '/');
  if (norm === path) {
    a.setAttribute('aria-current', 'page');
    const det = a.closest('details');
    if (det) det.querySelector('summary')?.classList.add('is-current');
  }
});
open.addEventListener('click', () => { nav.showModal(); nav.scrollTop = 0; });
nav.addEventListener('click', e => { if (e.target.closest('header button, a')) nav.close(); });
nav.addEventListener('close', () => nav.querySelectorAll('details[open]').forEach(d => { d.open = false; }));
matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches && nav.open) nav.close(); });
}
