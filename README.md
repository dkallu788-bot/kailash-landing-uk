# Kailash Mansarovar Yatra 2027 — landing page for pilgrims from the UK

Static Google Ads landing page, published on Cloudflare Workers / Pages (`kailash-landing-uk`).

`index.html` is built from `src/` (layout and copy in `src/page.html`, quote wizard and
tracking in `src/page.js`, dates / itinerary / FAQs in `src/data.json`). Edit those, then:

    python src/build.py

The main-page builder in `kailash-country-builder` skips the UK site.

Tracking events and the UK chatbot script: see `TRACKING-AND-CHATBOT.md`.

Deploy (run inside this folder):

    npx wrangler deploy
