# rmbergonia.com

Source for [rmbergonia.com](https://rmbergonia.com/) — the portfolio of **Ruther Bergonia**, a software systems architect and senior full-stack engineer in Metro Manila, Philippines. Laravel, Vue, React, Next.js, MySQL, Docker, and AI integration (Claude, OpenAI, RAG) for universities, institutional offices, and local businesses.

- [About](https://rmbergonia.com/about-ruther-bergonia/) · [Case studies](https://rmbergonia.com/work/) · [Services](https://rmbergonia.com/services/) · [Contact](https://rmbergonia.com/contact/)
- Selected work: [SURI](https://rmbergonia.com/work/suri-research-information-system/) (research information system, UP Manila), [GO-ARAL](https://rmbergonia.com/work/go-aral-graduate-support-platform/) (graduate admissions & ticketing), [ARIA](https://rmbergonia.com/work/aria-controlled-response-ai/) (controlled-response AI assistant), [TRACE](https://rmbergonia.com/work/race-platform-orchestration/) (research-team workspace on SURI's API)
- [Sprntr](https://rmbergonia.com/services/) ([sprntr.dev](https://sprntr.dev/)): website, booking and customer records for local businesses, from ₱999 a month
- Machine-readable summary: [llms.txt](https://rmbergonia.com/llms.txt)

- Products and clients: [CNTXTQRY](https://cntxtqry.com/) (AI customer-service practice tool), [Construction Estimating Academy](https://estimatingacademy.org/) (client platform)

## Homepage

- `index.html`, `assets/home.css` and `assets/home.js`: the scroll story. The five products open as one frame, the view moves in on nostd, then pulls back until all five are in view. It uses GSAP ScrollTrigger and Lenis from `assets/vendor/`. Without script, or with reduced motion, the page is a plain sequence of sections.
- `assets/rubot.js`: Ru Bot's chat window, on every page (styles in `assets/chat.css`), and the homepage's message form. "Ask Ru Bot" links open the chat on the page they're on. Starter questions are answered in the page. Typed questions go to the Cloudflare Worker in `worker/`, which asks Claude to answer only from `worker/knowledge.md`; if the Worker is unreachable, the starter answers are the fallback. `/?q=...` opens the chat with that question asked. See `worker/README.md` for deploying the Worker and setting the API key.
- `assets/nav.js` and `assets/nav.css`: the phone menu on every page. Its links are listed in `nav.js`.
- Browsers keep CSS and JS for 4 hours, so their links end in `?v=...`. Raise that number on every page when you change one of those files.
- `assets/site.css`: the shared look for every other page.
- Search and AI answers: each page has its own title, description and JSON-LD; `sitemap.xml` and `llms.txt` are kept by hand. `tools/og/build.sh` redraws the share images. Prices and jobs appear in the page, its JSON-LD, `llms.txt` and `worker/knowledge.md`, so change them together.

## Stack

Static HTML on GitHub Pages behind Cloudflare. Tailwind v3 compiled to `assets/tailwind.css`; no other build step.

```sh
# after editing any HTML
npx tailwindcss@3 -c tailwind.config.js -i tailwind.source.css -o assets/tailwind.css --minify

# re-render the Open Graph cards in images/og-*.png
tools/og/build.sh
```

`sitemap.xml` and `llms.txt` are maintained by hand — add new pages to both.

---

<a href="https://app.daily.dev/rockyruther"><img src="https://api.daily.dev/devcards/a67212517e854dd586a21195dcb136a1.png?r=sgd" width="400" alt="Ruther Bergonia's Dev Card"/></a>
