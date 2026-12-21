# Kailash Mansarovar Yatra 2027 — landing page for pilgrims from the UK

Static Google Ads landing page, published on Cloudflare Workers / Pages (`kailash-landing-uk`).

`index.html` is maintained by hand (rebuilt in December 2026 from the conversion review:
passport-specific dates, one enquiry flow, tracking events). It is no longer generated from
the main page; the builder in `kailash-country-builder` skips the UK site.

Tracking events and the UK chatbot script: see `TRACKING-AND-CHATBOT.md`.

Deploy (run inside this folder):

    npx wrangler deploy
