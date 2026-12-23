#!/usr/bin/env python3
"""Turns the design-canvas pages (dc/*.html) into the static site folder carpet-upholstery/."""
import re, sys, shutil, pathlib, json

SRC = pathlib.Path(__file__).parent
OUT = pathlib.Path(sys.argv[1])  # .../carpet-upholstery
SITE = 'https://www.gonzacleaning.com/carpet-upholstery/'

BLOBS = {
    'bca4ac74e9a69e7b84789009cb966a78': 'logo.png',
    '4a503246b3dff4b7cbdc160d4cab1cda': 'logo-g.png',
    'c1bce917fea5fec7b35398064a1df582': 'service-carpet.jpg',
    '6643f93b9c8b97a39f1403ca769338e0': 'service-sofa.jpg',
    'b68badd110539e1e021ae4a4a91b93ea': 'service-mattress.jpg',
    '7102748236a23c87f85a81e94969e663': 'carpet-living-room.jpg',
    '0ecd239e866972a147a22ca64a2c753e': 'service-pet.jpg',
    '1045fbfc6431b3e9f6620e6a912031f3': 'before-after-carpet.jpg',
    '15e00324b956f5d78faa07df369fad2e': 'equipment-van.jpg',
}
CITIES = ['Apex', 'Cary', 'Chapel-Hill', 'Clayton', 'Durham', 'Fuquay-Varina', 'Garner', 'Holly-Springs',
          'Knightdale', 'Morrisville', 'Raleigh', 'Wake-Forest']
CONSENT = ('<div style="display: flex; flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.45; color: #43536B; font-weight: 400; text-align: left">'
  '<label style="display: flex; gap: 10px; align-items: flex-start"><input type="checkbox" name="terms_consent" value="yes" required style="width: 18px; height: 18px; margin: 2px 0 0; flex: none">'
  '<span>I accept the <a href="/terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a> and acknowledge the <a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>'
  '<label style="display: flex; gap: 10px; align-items: flex-start"><input type="checkbox" name="sms_consent" value="yes" style="width: 18px; height: 18px; margin: 2px 0 0; flex: none">'
  '<span>I agree to receive text messages from GONZA Cleaning Services LLC about my quote, scheduling, appointment reminders and service updates at the phone number provided. Message frequency varies. Message &amp; data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.</span></label>'
  '</div>')
slug = lambda c: c.lower().replace(' ', '-')

def page(src, dest_dir, depth, title, desc, canonical, city=None):
    h = (SRC / src).read_text()
    up = '../' * depth
    assets = up + 'assets/'
    # images
    h = re.sub(r'/_blob/([0-9a-f]+)', lambda m: assets + 'img/' + BLOBS[m.group(1)], h)
    # head: replace the canvas runtime with ours + SEO basics
    head = (
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        f'<meta name="description" content="{desc}">\n'
        f'<link rel="canonical" href="{canonical}">\n'
        f'<meta property="og:title" content="{title}">\n<meta property="og:description" content="{desc}">\n'
        f'<meta property="og:image" content="{SITE}assets/img/service-carpet.jpg">\n'
        '<link rel="icon" href="/favicon.png">\n'
        f'<script src="{assets}config.js"></script>\n'
        f'<script src="{assets}gonza-forms.js" defer></script>\n'
        f'<script src="{assets}dc-lite.js" defer></script>\n'
        f'<script>window.GONZA_CITY_BASE={json.dumps(up)};</script>\n'
        f'<script src="{assets}links.js" defer></script>\n'
        f'<script src="{assets}ba.js" defer></script>'
    )
    h = h.replace('<script src="./support.js"></script>', head)
    h = re.sub(r'<title>[^<]*</title>', f'<title>{title}</title>', h)
    if city:
        h = h.replace('<body>', f'<body data-city="{city}">')
    # links between pages
    h = h.replace('href="#areas" style="color: #C9D6E8">All 16 cities', f'href="{up}#areas" style="color: #C9D6E8">All 16 cities')
    for c in ['Raleigh', 'Durham', 'Cary', 'Apex']:
        h = h.replace(f'href="#areas" style="color: #C9D6E8">{c}, NC', f'href="{up}{slug(c)}/" style="color: #C9D6E8">{c}, NC')
    h = h.replace('<a href="#areas" style="display: flex; align-items: center; gap: 8px; border: 1px solid #2A5287',
                  '<a href="#city-{{c}}" style="display: flex; align-items: center; gap: 8px; border: 1px solid #2A5287')
    h = h.replace('<li><a href="#top" style="display: block; border: 1px solid #D5E2EE',
                  '<li><a href="#city-{{n}}" style="display: block; border: 1px solid #D5E2EE')
    h = h.replace('· Privacy · Terms', '· <a href="/privacy.html" style="color: #C9D6E8">Privacy</a> · <a href="/terms.html" style="color: #C9D6E8">Terms</a>')
    if depth:  # city and thank-you pages: logo and "home" go to the main carpet page
        h = h.replace('<a href="#top" style="display: flex; align-items: center; gap: 14px; text-decoration: none">',
                      f'<a href="{up}" style="display: flex; align-items: center; gap: 14px; text-decoration: none">')
        h = h.replace('<a href="#top" style="font-size: 15px">Back to the home page', f'<a href="{up}" style="font-size: 15px">Back to the home page')
        h = re.sub(r'<a href="#top" style="color: #A9BDD8">Home</a>', f'<a href="{up}" style="color: #A9BDD8">Home</a>', h)

    # ---- forms: names, honest photo wording, send flags ----
    # hero step 2 (main page)
    h = h.replace('<form onSubmit="{{toStep3}}" style="display: flex; flex-direction: column; gap: 12px">',
                  '<form onSubmit="{{toStep3}}" style="display: flex; flex-direction: column; gap: 12px"><input type="hidden" name="service" value="{{svcName}}">')
    h = h.replace('ZIP code *<input type="text" inputmode="numeric" required="required"', 'ZIP code *<input name="zip" type="text" inputmode="numeric" required="required"')
    h = h.replace('What should we clean?<textarea rows="2"', 'What should we clean?<textarea name="details" rows="2"')
    h = h.replace('Photos of what you want cleaned *<input type="file" accept="image/*" multiple="multiple" required="required"',
                  'Photos (optional, you can also text them to us)<input name="photos" type="file" accept="image/*" multiple="multiple"')
    # hero step 3
    h = h.replace('<form onSubmit="{{sendHero}}"', '<form data-send onSubmit="{{sendHero}}"')
    h = h.replace('Full name *<input type="text"', 'Full name *<input name="name" type="text"')
    h = h.replace('(we text your price)<input type="tel"', '(we text your price)<input name="phone" type="tel"')
    h = h.replace('Email *<input type="email"', 'Email *<input name="email" type="email"')
    h = h.replace('<p style="margin: 0; color: #4A5B74">We’ll text you a price shortly.</p>',
                  '<p style="margin: 0; color: #4A5B74">We’ll text you a price shortly. Have photos? <a href="sms:+19843338199">Text them to (984) 333-8199</a>.</p>')
    # big quote form (main page)
    h = h.replace('<form id="quote" onSubmit="{{submitQuote}}"', '<form id="quote" data-send onSubmit="{{submitQuote}}"')
    h = h.replace('Name<input type="text" autocomplete="name" required', 'Name<input name="name" type="text" autocomplete="name" required')
    h = h.replace('Mobile phone<input type="tel" autocomplete="tel" required', 'Mobile phone<input name="phone" type="tel" autocomplete="tel" required')
    h = h.replace('Email<input type="email" required', 'Email<input name="email" type="email" required')
    h = h.replace('ZIP code<input type="text" inputmode="numeric" autocomplete="postal-code" required', 'ZIP code<input name="zip" type="text" inputmode="numeric" autocomplete="postal-code" required')
    h = h.replace('<input type="checkbox" style="width: 18px; height: 18px; margin: 0">{{k}}', '<input name="services" value="{{k}}" type="checkbox" style="width: 18px; height: 18px; margin: 0">{{k}}')
    h = h.replace('Rooms, pieces or stains<textarea rows="3"', 'Rooms, pieces or stains<textarea name="details" rows="3"')
    h = h.replace('Photos (optional)<input type="file" accept="image/*" multiple', 'Photos (optional)<input name="photos" type="file" accept="image/*" multiple')
    h = h.replace('<input name="email" type="email" required="required" autocomplete="email" style="border: 1.5px solid #D5E2EE; border-radius: 12px; padding: 13px 14px; font-size: 15px"></label>\n<div style="display: flex; gap: 10px">',
                  '<input name="email" type="email" required="required" autocomplete="email" style="border: 1.5px solid #D5E2EE; border-radius: 12px; padding: 13px 14px; font-size: 15px"></label>\n' + CONSENT + '\n<div style="display: flex; gap: 10px">')
    h = h.replace('<p style="margin: 0; font-size: 12px; color: #5B6B82; text-align: center">By sending, you agree to receive texts about your quote. Reply STOP to opt out.</p>\n', '')
    # big quote form
    h = h.replace('<button type="submit" style="background: #062451; color: #FFFFFF; border: 0; border-radius: 999px; padding: 18px; font-weight: 700; font-size: 16px; cursor: pointer">Request my free quote</button>',
                  CONSENT + '\n<button type="submit" style="background: #062451; color: #FFFFFF; border: 0; border-radius: 999px; padding: 18px; font-weight: 700; font-size: 16px; cursor: pointer">Request my free quote</button>')
    h = h.replace('By sending, you agree to receive texts from Gonza about your quote. Reply STOP anytime. Faster:', 'Faster:')
    # guides open their pages
    h = h.replace('<a href="#guides" style="background: #FFFFFF; border: 1px solid #E3ECF4; border-radius: 20px; padding: 26px;', '<a href="guides/{{g.slug}}/" style="background: #FFFFFF; border: 1px solid #E3ECF4; border-radius: 20px; padding: 26px;')
    # city form
    if city:
        h = h.replace('<form id="quote" style=', '<form id="quote" data-send data-standalone style=')
        h = h.replace('Name<input type="text" autocomplete="name"', 'Name<input name="name" type="text" autocomplete="name" required')
        h = h.replace('Mobile phone<input type="tel" autocomplete="tel"', 'Mobile phone<input name="phone" type="tel" autocomplete="tel" required')
        h = h.replace('What needs cleaning?<textarea rows="3"', 'What needs cleaning?<textarea name="details" rows="3"')
        h = h.replace('<button type="button" style="background: #062451; color: #FFFFFF; border: 0; border-radius: 999px; padding: 18px; font-weight: 700; font-size: 16px; cursor: pointer">Send my request</button>',
                      CONSENT + '<button type="submit" style="background: #062451; color: #FFFFFF; border: 0; border-radius: 999px; padding: 18px; font-weight: 700; font-size: 16px; cursor: pointer">Send my request</button>')
    # drop the hidden sample block that was never shown
    h = re.sub(r'<div style="display: none">\s*<figure style="margin: 0">.*?</figure>', '<div style="display: none">', h, flags=re.S)
    h = h.replace('<x-dc>', '<x-dc><template>', 1).replace('</x-dc>', '</template></x-dc>', 1)
    assert '/_blob/' not in h and 'support.js' not in h
    d = OUT / dest_dir
    d.mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(h)

def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / 'assets').mkdir(parents=True)
    shutil.copytree(SRC / 'img', OUT / 'assets' / 'img')
    for f in ['dc-lite.js', 'gonza-forms.js', 'links.js', 'config.js', 'ba.js']:
        shutil.copy(SRC / f, OUT / 'assets' / f)
    page('Main.html', '', 0, 'Carpet, Sofa & Mattress Cleaning in Raleigh, NC | Gonza Carpet & Upholstery Care',
         'Owner-operated hot-water extraction for carpets, sofas, sectionals and mattresses in Raleigh, Durham, Cary and the Triangle. Free quote from a photo.', SITE)
    page('Thank-you.html', 'thank-you', 1, 'Thanks, your request is in | Gonza Carpet & Upholstery Care',
         'Thanks for your request. We will text you your price shortly.', SITE + 'thank-you/')
    for c in CITIES:
        name = c.replace('-', ' ') if c != 'Fuquay-Varina' else c
        page(f'City-{c}.html', slug(c), 1, f'Carpet & Upholstery Cleaning in {name}, NC | Gonza',
             f'Owner-operated carpet, sofa and mattress cleaning in {name}, NC. Free quote from a photo, usually the same day.', SITE + slug(c) + '/', city=name)
    sys.path.insert(0, str(SRC)); import guides; guides.build(OUT, SITE)
    print('built', sorted(p.parent.name or '(main)' for p in OUT.rglob('index.html')))

main()
