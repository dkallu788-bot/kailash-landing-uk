# Kailash Mansarovar Yatra 2027 — landing page for pilgrims from the UK

Static Google Ads landing page, published on Cloudflare Workers / Pages (`kailash-landing-uk`).

`index.html` + `assets/` are the supplied UK design (Kailash2027.zip, dist/) with:
Google Tag Manager added, British passports (with or without OCI) shown the fixed
Overland dates, the Google Ads click id kept on every event, and a motion layer
(`assets/motion.css`, `assets/motion.js`) for scroll reveals, hero motion and planner
feedback. Edit these files directly. Earlier designs are kept in `src/` (not published).

Tracking events and the UK chatbot script: see `TRACKING-AND-CHATBOT.md`.

Deploy (run inside this folder):

    npx wrangler deploy
