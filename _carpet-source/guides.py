"""The four "Answers before you book" guides, as plain static pages. Called by build.py."""
import html

GUIDES = [
    {
        'slug': 'carpet-cleaning-cost-raleigh',
        'tag': 'Pricing guide',
        'title': 'How much does carpet cleaning cost in Raleigh?',
        'desc': 'What changes the price of professional carpet cleaning in Raleigh and the Triangle, and how to get an exact quote from a photo.',
        'body': [
            ('p', 'There is no single price for carpet cleaning, because no two homes are the same. A good company looks at what you actually need cleaned before giving you a number. Here is what changes the price, so you know what to expect when you ask for a quote.'),
            ('h2', 'What changes the price'),
            ('ul', [
                '<strong>How much carpet.</strong> The number and size of rooms, hallways and stairs. Stairs take more time per square foot than an open room.',
                '<strong>Condition.</strong> Heavy traffic lanes, ground-in dirt or carpet that has not been cleaned in years need more pre-treatment and more passes.',
                '<strong>Spots and pet accidents.</strong> Urine and set-in stains get a targeted treatment, which adds time and product.',
                '<strong>Access.</strong> We don’t move furniture. Rooms that are cleared before we arrive are faster to clean, and more of the carpet gets cleaned.',
            ]),
            ('h2', 'Why cheap “whole house” deals often disappoint'),
            ('p', 'Very low advertised prices usually cover only a small area, or a quick surface pass, and the real price shows up at your door. We prefer to give you a firm price before we start, based on photos of your rooms, so there are no surprises.'),
            ('h2', 'How to get an exact price'),
            ('ol', [
                'Text a photo of each room or the stairs to (984) 333-8199, or fill out the quote form.',
                'We reply with an exact price by text, usually the same day.',
                'Pick a time. The price we agree on is the price you pay.',
            ]),
            ('p', 'First-time customers get 10% off their first carpet or upholstery cleaning.'),
        ],
    },
    {
        'slug': 'couch-cleaning-cost',
        'tag': 'Pricing guide',
        'title': 'How much does couch cleaning cost in the Triangle?',
        'desc': 'What sets the price of sofa, sectional and upholstery cleaning in Raleigh, Durham and Cary, and how to get a quote from a photo.',
        'body': [
            ('p', 'Sofas come in every size and shape, so the price depends on the piece in front of us. A loveseat and an L-shaped sectional with a chaise are very different jobs. Here is how upholstery cleaning is usually priced.'),
            ('h2', 'What changes the price'),
            ('ul', [
                '<strong>Size and shape.</strong> The number of seats, back cushions and arms. Sectionals, chaises and corner pieces take longer.',
                '<strong>The back of the sofa.</strong> The outside back is not included unless you ask for it, because most sofas sit against a wall.',
                '<strong>Fabric.</strong> We test the fabric first. Delicate fabrics need a gentler method and more care.',
                '<strong>Condition.</strong> Body oils on arms and headrests, food spills and pet accidents need pre-treatment.',
                '<strong>Extra pieces.</strong> Dining chairs, recliners, ottomans and mattresses can be added to the same visit.',
            ]),
            ('h2', 'Combine pieces in one visit'),
            ('p', 'Every visit has a minimum. If you only have one small piece, adding a chair, a rug or a mattress to the same visit is usually the best value.'),
            ('h2', 'How to get an exact price'),
            ('p', 'Send a photo of the sofa from the front and one from the side to (984) 333-8199, or use the quote form. We will reply with an exact price, describe what is included, and offer you open times.'),
        ],
    },
    {
        'slug': 'pet-odor-carpet',
        'tag': 'Pet odor guide',
        'title': 'Can professional cleaning remove pet odor from carpet?',
        'desc': 'An honest look at what hot-water extraction and enzyme treatment can and cannot do for pet urine odor in carpet.',
        'body': [
            ('p', 'Often, yes, but it depends on how far the accident went. Pet urine does not stay on top of the carpet. It soaks down through the fibers, into the backing and sometimes into the pad underneath. The deeper it goes, the harder the odor is to remove.'),
            ('h2', 'What we do'),
            ('ul', [
                '<strong>Find the spots.</strong> Old accidents are not always visible, so we look for them before we start.',
                '<strong>Enzyme pre-treatment.</strong> Enzymes break down the urine itself instead of covering the smell with fragrance.',
                '<strong>Hot-water extraction.</strong> Hot water and professional solution rinse the fibers, and powerful suction pulls the residue back out.',
                '<strong>Deodorize and dry.</strong> Air movers speed up drying, which also helps keep odors from coming back.',
            ]),
            ('h2', 'What to expect honestly'),
            ('p', 'Fresh and surface accidents usually come out well. When urine has soaked into the pad or the subfloor many times, cleaning the carpet surface may reduce the odor but not remove it completely, and some urine stains change the color of the fibers for good. We will tell you what we see before we start, and we never promise 100% removal.'),
            ('h2', 'Tips until we arrive'),
            ('ul', [
                'Blot fresh accidents with a dry towel. Don’t scrub, which spreads the stain.',
                'Avoid strong household cleaners and steam irons on urine, which can set the stain and the odor.',
                'Keep your pet away from the area so it does not keep returning to the same spot.',
            ]),
        ],
    },
    {
        'slug': 'carpet-drying-time',
        'tag': 'Aftercare',
        'title': 'How long does carpet take to dry after cleaning?',
        'desc': 'Typical drying times after hot-water extraction, what speeds it up, and how to care for your carpet the first day.',
        'body': [
            ('p', 'Most carpets are dry in about 16 to 20 hours after hot-water extraction. Upholstery and mattresses can take a little longer. The exact time depends on the carpet, the weather and the airflow in your home.'),
            ('h2', 'What speeds up drying'),
            ('ul', [
                'Run the A/C or the heat and keep ceiling fans on.',
                'Open windows on a dry day.',
                'Keep doors open between rooms so air can move.',
            ]),
            ('h2', 'The first day after cleaning'),
            ('ul', [
                'Walk on the carpet in clean socks, not shoes or bare feet, until it is fully dry.',
                'Keep kids and pets off the area until it is dry.',
                'Wait until the carpet is dry before putting furniture back on it. If you must, place foil or plastic under the legs to protect the carpet.',
                'Be careful going from damp carpet to hard floors, which can be slippery.',
            ]),
            ('h2', 'Mattresses'),
            ('p', 'We prefer to clean mattresses early in the day, so they have the whole day to dry before you sleep on them.'),
            ('h2', 'How often to deep clean'),
            ('p', 'Vacuum weekly and book a professional deep clean every 6 months. Homes with pets, kids or heavy traffic do best every 3 months.'),
        ],
    },
]

CSS = """body{margin:0;background:#fff;color:#2B3A52;font:17px/1.65 Inter,Arial,sans-serif}
a{color:#0B6E99}a:hover{color:#062451}
header{border-bottom:1px solid #E3ECF4}
.bar{max-width:1100px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.bar img{height:52px;width:auto;display:block}
.btn{display:inline-block;background:#062451;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:700;font-size:15px}
.btn.alt{background:#12AFE0;color:#04193A}
.hero{background:#062451;color:#fff}
.hero div{max-width:820px;margin:0 auto;padding:56px 24px}
.hero p.tag{margin:0 0 12px;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#12AFE0;font-weight:700}
.hero h1{margin:0;font:800 clamp(32px,4.6vw,48px)/1.1 'Plus Jakarta Sans',Arial,sans-serif}
.crumb{font-size:14px;color:#A9BDD8;margin:0 0 24px}.crumb a{color:#A9BDD8}
article{max-width:820px;margin:0 auto;padding:48px 24px 24px}
article h2{font:800 26px/1.2 'Plus Jakarta Sans',Arial,sans-serif;color:#062451;margin:40px 0 12px}
article li{margin:8px 0}
.cta{max-width:820px;margin:24px auto 72px;padding:32px;border-radius:24px;background:#F2F8FC;border:1px solid #E3ECF4;box-sizing:border-box}
.cta h2{margin:0 0 8px;font:800 26px/1.2 'Plus Jakarta Sans',Arial,sans-serif;color:#062451}
.cta p{margin:0 0 18px}.cta .row{display:flex;flex-wrap:wrap;gap:12px}
.more{max-width:820px;margin:0 auto 72px;padding:0 24px}
.more h2{font:800 22px/1.2 'Plus Jakarta Sans',Arial,sans-serif;color:#062451}
footer{background:#041A3B;color:#C9D6E8;font-size:14px}
footer div{max-width:1100px;margin:0 auto;padding:32px 24px 110px;display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}
footer a{color:#fff}
.mbar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px;background:rgba(4,26,59,.96)}
.mbar a{flex:1;text-align:center;padding:15px;border-radius:999px;font-weight:700;text-decoration:none;background:#fff;color:#062451}
.mbar a+a{background:#12AFE0;color:#04193A}
@media(min-width:900px){.mbar{display:none}footer div{padding-bottom:32px}}"""

def render_body(body):
    out = []
    for kind, val in body:
        if kind in ('ul', 'ol'):
            out.append(f'<{kind}>' + ''.join(f'<li>{li}</li>' for li in val) + f'</{kind}>')
        else:
            out.append(f'<{kind}>{val}</{kind}>')
    return '\n'.join(out)

def page(g, site):
    others = ''.join(f'<li><a href="../{o["slug"]}/">{html.escape(o["title"])}</a></li>' for o in GUIDES if o is not g)
    url = f'{site}guides/{g["slug"]}/'
    ld = ('{"@context":"https://schema.org","@type":"Article","headline":' + __import__('json').dumps(g['title']) +
          ',"author":{"@type":"Organization","name":"Gonza Cleaning Services LLC"},"mainEntityOfPage":"' + url + '"}')
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(g['title'])} | Gonza Carpet &amp; Upholstery Care</title>
<meta name="description" content="{html.escape(g['desc'])}">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&amp;family=Inter:wght@400;600;700&amp;display=swap" rel="stylesheet">
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style>
</head>
<body>
<header><div class="bar"><a href="../../"><img src="../../assets/img/logo.png" alt="Gonza Cleaning Services LLC"></a><a class="btn" href="../../#quote">Get a Free Quote</a></div></header>
<section class="hero"><div>
<p class="crumb"><a href="../../">Carpet &amp; Upholstery</a> › <a href="../../#guides">Guides</a></p>
<p class="tag">{g['tag']}</p>
<h1>{html.escape(g['title'])}</h1>
</div></section>
<article>
{render_body(g['body'])}
</article>
<section class="cta">
<h2>Get your exact price today</h2>
<p>Text a photo of the rooms or furniture, or fill out the form. Your price is confirmed before we start.</p>
<div class="row"><a class="btn" href="../../#quote">Get My Free Quote</a><a class="btn alt" href="sms:+19843338199">Text a Photo: (984) 333-8199</a></div>
</section>
<section class="more"><h2>More answers</h2><ul>{others}</ul></section>
<footer><div><span>Gonza Carpet &amp; Upholstery Care · A service of Gonza Cleaning Services LLC · Raleigh, NC</span><span><a href="tel:+19843338199">(984) 333-8199</a> · <a href="mailto:contact@gonzacleaning.com">contact@gonzacleaning.com</a> · <a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></span></div></footer>
<nav class="mbar" aria-label="Contact"><a href="tel:+19843338199">Call Now</a><a href="sms:+19843338199">Text a Photo</a></nav>
</body>
</html>
"""

def build(out_dir, site):
    for g in GUIDES:
        d = out_dir / 'guides' / g['slug']
        d.mkdir(parents=True, exist_ok=True)
        (d / 'index.html').write_text(page(g, site))
