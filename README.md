# Kailash Mansarovar Yatra 2027 — landing page for pilgrims from the UK

Static Google Ads landing page, published on Cloudflare Workers / Pages (`kailash-landing-uk`).

`index.html` is generated from the main landing page (`kailash-landing` repo) by
`build_country_pages.py` in the `kailash-country-builder` folder. Edit the country
text there, not here, then rebuild and redeploy:

    python build_country_pages.py
    npx wrangler deploy        (run inside this folder)
