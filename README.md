# Kailash Mansarovar Yatra 2027 — landing page for pilgrims from the UK

Static Google Ads landing page, published on Cloudflare Workers / Pages (`kailash-landing-uk`).

`index.html` is built from `src/v4/` (layout, copy and styles in `src/v4/page.html`,
tracking in `src/v4/page.js`) plus `src/data.json` (departures, itinerary, FAQs,
inclusions, cancellation terms). The Typebot concierge is embedded at the end of
`src/v4/page.html`. Edit those, then:

    python src/v4/build.py

The previous design (v3, 4-step quote) is kept in `src/` (`python src/build.py`).

The main-page builder in `kailash-country-builder` skips the UK site.

Tracking events and the UK chatbot script: see `TRACKING-AND-CHATBOT.md`.

Deploy (run inside this folder):

    npx wrangler deploy
