"""Assemble the UK landing page (index.html) from page.html + page.js + data.json.

Edit the files in this folder, then run from the repo root:  python src/build.py
data.json holds the 2027 departures, the 13-day itinerary, FAQs, inclusions and
cancellation terms; page.html the layout and copy; page.js the quote wizard and tracking.
"""
import html as H
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import quote

D = Path(__file__).parent
REPO = D.parent
data = json.loads((D / "data.json").read_text(encoding="utf-8"))
tpl = (D / "page.html").read_text(encoding="utf-8")
js = (D / "page.js").read_text(encoding="utf-8")
cur = subprocess.run(["git", "-C", str(REPO), "show", "HEAD:index.html"], capture_output=True, check=True).stdout.decode("utf-8")

gtm_head = re.search(r"<!-- Google Tag Manager -->.*?<!-- End Google Tag Manager -->", cur, re.S).group(0)
gtm_body = re.search(r"<!-- Google Tag Manager \(noscript\) -->.*?<!-- End Google Tag Manager \(noscript\) -->", cur, re.S).group(0)
wa_def = "https://wa.me/9779714659001?text=" + quote("Namaste! I am in the UK and would like a personalised quote for the Kailash Mansarovar Yatra 2027.", safe="")
esc = H.escape
chev = '<svg class="ic chev"><use href="#i-chev"/></svg>'

days = []
for d in data["days"]:
    hl = " hl" if d["n"] in ("7", "9") else ""
    meta = "".join(f"<span>{esc(m)}</span>" for m in d["meta"])
    days.append(f'      <details class="day{hl}"><summary><span class="dn"><small>DAY</small><b>{d["n"]}</b></span>'
                f'<span class="dt"><b>{esc(d["t"])}</b><small>{esc(d["s"])}</small></span>{chev}</summary>'
                f'<div class="db"><div class="meta">{meta}</div><p>{d["p"]}</p></div></details>')

faqs = []
for i, f in enumerate(data["faqs"]):
    faqs.append(f'      <details><summary><span class="q">{esc(f["q"])}</span>{chev}</summary>'
                f'<div class="a">{f["a"]}</div></details>')

inc = "\n".join(f'          <li><svg class="ic"><use href="#i-check"/></svg>{esc(x)}</li>' for x in data["inc"])
cancel = "\n".join(f"            <li>{x}</li>" for x in data["cancel"])
groups = "\n".join(f'      <img src="images/web/{g}.webp" alt="Kailash Trip Planner pilgrim group" loading="lazy">' for g in data["groups"][:7])
places = dict(data["vidplaces"])
vids = "\n".join(
    f'      <button type="button" class="lyt" data-yt="{v}" aria-label="Play {esc(n)}\'s video review"><img src="https://img.youtube.com/vi/{v}/mqdefault.jpg" alt="{esc(n)} video review" loading="lazy">'
    f'<span class="pl"><svg class="ic f"><use href="#i-play"/></svg></span><span class="cap">{esc(n)} · {esc(places.get(n, ""))}</span></button>'
    for v, n in data["vids"])

ld = data["ld"]
for n in ld["@graph"]:
    if n.get("@type") == "FAQPage":
        n["mainEntity"] = [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", H.unescape(f["a"]))}} for f in data["faqs"]]

deps = [{k: d[k] for k in ("k", "m", "d", "l", "s", "f")} for d in data["deps"]]
js = js.replace("{{DEPS}}", json.dumps(deps, ensure_ascii=False, separators=(",", ":")))

out = (tpl.replace("{{GTM_HEAD}}", gtm_head).replace("{{GTM_BODY}}", gtm_body).replace("{{WA_DEF}}", wa_def)
       .replace("{{DAYS}}", "\n".join(days)).replace("{{FAQS}}", "\n".join(faqs)).replace("{{INC}}", inc)
       .replace("{{CANCEL}}", cancel).replace("{{GROUPS}}", groups).replace("{{VIDS}}", vids)
       .replace("{{LD}}", json.dumps(ld, ensure_ascii=False, indent=1)).replace("{{JS}}", js))
left = re.findall(r"\{\{[A-Z_]+\}\}", out)
assert not left, left
(REPO / "index.html").write_text(out, encoding="utf-8", newline="\n")
print("wrote", len(out), "bytes")
