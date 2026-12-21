"""Build the UK landing page (v4) into index.html from page.html + page.js + ../data.json.

Run from the repo root:  python src/v4/build.py
"""
import html as H
import json
import re
from pathlib import Path
from urllib.parse import quote

D = Path(__file__).parent
REPO = D.parent.parent
data = json.loads((D.parent / "data.json").read_text(encoding="utf-8"))
tpl = (D / "page.html").read_text(encoding="utf-8")
js = (D / "page.js").read_text(encoding="utf-8")
GTM = "GTM-5ZDQ4GC4"
gtm_head = ("<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\n"
            "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\n"
            "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n"
            "'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n"
            f"}})(window,document,'script','dataLayer','{GTM}');</script>\n<!-- End Google Tag Manager -->")
gtm_body = (f'<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM}"\n'
            'height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->')
wa_def = "https://wa.me/9779714659001?text=" + quote("Namaste! I am in the UK and would like a quote for the Kailash Mansarovar Yatra 2027.", safe="")
esc = H.escape

days = "\n".join(
    f'      <div class="day"><div class="dn">Day<b>{d["n"]}</b></div><div><h4>{esc(d["t"])}</h4>'
    f'<p class="meta">{esc(" · ".join([d["s"]] + d["meta"]))}</p><p>{d["p"]}</p></div></div>'
    for d in data["days"])
faqs = "\n".join(
    f'      <details><summary><span>{esc(f["q"])}</span><i class="pm">+</i></summary><div class="a">{f["a"]}</div></details>'
    for f in data["faqs"])
inc = "\n".join(f'          <li><svg class="ic"><use href="#i-check"/></svg>{esc(x)}</li>' for x in data["inc"])
cancel = "\n".join(f"      <li>{x}</li>" for x in data["cancel"])
groups = "\n".join(f'      <img src="images/web/{g}.webp" alt="Kailash Trip Planner pilgrim group" loading="lazy">'
                   for g in ["group-kailash-view", "group-mansarovar", "group-kora-path", "certificate", "group-kora-valley", "group-plateau", "group-darchen"])
places = dict(data["vidplaces"])
vids = "\n".join(
    f'      <button type="button" class="lyt" data-yt="{v}" aria-label="Play {esc(n)}\'s video review"><img src="https://img.youtube.com/vi/{v}/mqdefault.jpg" alt="{esc(n)} video review" loading="lazy">'
    f'<span class="pl"><svg class="ic f"><use href="#i-play"/></svg></span><span class="cap">{esc(n)}<small>{esc(places.get(n, ""))}</small></span></button>'
    for v, n in data["vids"])

ld = data["ld"]
for n in ld["@graph"]:
    if n.get("@type") == "FAQPage":
        n["mainEntity"] = [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", H.unescape(f["a"]))}} for f in data["faqs"]]

deps = [{k: d[k] for k in ("k", "m", "d", "l", "s", "f")} for d in data["deps"] if d["k"] == "tat"]
js = js.replace("{{DEPS}}", json.dumps(deps, ensure_ascii=False, separators=(",", ":")))
out = (tpl.replace("{{GTM_HEAD}}", gtm_head).replace("{{GTM_BODY}}", gtm_body).replace("{{WA_DEF}}", wa_def)
       .replace("{{DAYS}}", days).replace("{{FAQS}}", faqs).replace("{{INC}}", inc).replace("{{CANCEL}}", cancel)
       .replace("{{GROUPS}}", groups).replace("{{VIDS}}", vids)
       .replace("{{LD}}", json.dumps(ld, ensure_ascii=False, indent=1)).replace("{{JS}}", js))
left = re.findall(r"\{\{[A-Z_]+\}\}", out)
assert not left, left
(REPO / "index.html").write_text(out, encoding="utf-8", newline="\n")
print("wrote", len(out), "bytes")
