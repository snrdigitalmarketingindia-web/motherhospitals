#!/usr/bin/env python3
"""
blog_next_steps.py — end-of-post block for every blog post (Dec 2026)
=====================================================================
Writes, between <!-- MHNEXT_START --> and <!-- MHNEXT_END --> markers:
  1. a "Free tools" strip (4 tool cards matched to the post's topic)
  2. a "Your next step" card: 3 related posts + 1 service page (plain, crawlable links)
  3. the 2-step WhatsApp "Ask a question" form (same as _components/lead-form.html; Telugu on Telugu posts)

On first run it replaces the old dark blog enquiry section (the Google Form box) and its submit
function. Re-running only refreshes the content between the markers (e.g. after new posts are added).

Skips: blog/index.html, redirect stubs (meta refresh).
Usage:  python3 scripts/blog_next_steps.py
"""
import glob, html, os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ── Ask-a-question form (keep in step with _components/lead-form.html) ─────
ASK = {
 'en': dict(h='Ask a question on WhatsApp', sub='Dr. E. Prashanthi Reddy · Mother Hospitals &amp; IVF Center, Boduppal · TSMC Reg: 50624',
   name='Your name', topic='Your question is about', choose='Choose one', o=['IVF / fertility', 'Pregnancy care', 'Gynaecology', 'Other'],
   msg='Your question', opt='(optional)', next='Continue →',
   ready='Your message is ready. WhatsApp will open with it filled in — you press send.',
   wa='💬 Open WhatsApp to send', back='← Edit', call='📞 Prefer to talk? Call 97059 93366',
   note='Nothing is saved or sent from this page. For heavy bleeding, severe pain or fainting, go to the nearest emergency department.'),
 'te': dict(h='మీ question అడగండి — WhatsApp లో', sub='Dr. E. Prashanthi Reddy · Mother Hospitals &amp; IVF Center, Boduppal · TSMC Reg: 50624',
   name='మీ పేరు', topic='మీ question దేని గురించి?', choose='Choose చేయండి', o=['IVF / fertility', 'Pregnancy care', 'Gynaecology', 'ఇంకేదైనా'],
   msg='మీ question', opt='(optional)', next='Continue →',
   ready='మీ message ready. WhatsApp open అవుతుంది, message already type అయి ఉంటుంది — send మీరే నొక్కాలి.',
   wa='💬 WhatsApp open చేయండి', back='← Edit చేయండి', call='📞 మాట్లాడాలా? Call చేయండి 97059 93366',
   note='ఈ page నుండి ఏదీ save అవ్వదు, ఎవరికీ వెళ్లదు. ఎక్కువ bleeding, భరించలేని నొప్పి లేదా కళ్లు తిరిగి పడిపోవడం ఉంటే వెంటనే దగ్గర్లోని emergency కి వెళ్లండి.'),
}
ASK_VALUES = ['ivf', 'pregnancy', 'gynaecology', 'other']


def ask_inner(lang='en'):
    t = ASK[lang]
    opts = ''.join(f'<option value="{v}">{o}</option>' for v, o in zip(ASK_VALUES, t['o']))
    return (f'<form class="mh-ask-form" data-mh-ask data-lang="{lang}" data-clarity-mask="true" novalidate>\n'
            f'<div data-step="1">\n'
            f'<label class="mh-ask-l">{t["name"]}<input type="text" class="mh-ask-name" autocomplete="name" maxlength="60"></label>\n'
            f'<label class="mh-ask-l">{t["topic"]}<select class="mh-ask-topic"><option value="">{t["choose"]}</option>{opts}</select></label>\n'
            f'<label class="mh-ask-l">{t["msg"]} <span class="mh-ask-opt">{t["opt"]}</span><textarea class="mh-ask-msg" rows="3" maxlength="500"></textarea></label>\n'
            f'<p class="mh-ask-err" role="alert" hidden></p>\n'
            f'<button type="submit" class="mh-ask-next">{t["next"]}</button>\n'
            f'</div>\n<div data-step="2" hidden>\n'
            f'<p class="mh-ask-ready">{t["ready"]}</p>\n<p class="mh-ask-preview"></p>\n'
            f'<a class="mh-ask-wa" href="https://wa.me/919052074999" target="_blank" rel="noopener noreferrer">{t["wa"]}</a>\n'
            f'<button type="button" class="mh-ask-back">{t["back"]}</button>\n</div>\n</form>\n'
            f'<p class="mh-ask-alt"><a class="mh-ask-call" href="tel:+919705993366">{t["call"]}</a></p>\n'
            f'<p class="mh-ask-note">{t["note"]}</p>\n'
            f'<script src="/assets/js/mh-ask.js?v=1" defer></script>')


def ask_section(lang='en'):
    t = ASK[lang]
    la = ' lang="te"' if lang == 'te' else ''
    return (f'<section id="mh-ask" class="mh-ask-sec" aria-labelledby="mh-ask-h"{la}>\n<div class="mh-ask">\n'
            f'<h2 id="mh-ask-h">{t["h"]}</h2>\n<p class="mh-ask-sub">{t["sub"]}</p>\n' + ask_inner(lang) + '\n</div>\n</section>')


# ── Tools ───────────────────────────────────────────────────────────────────
TOOLS = {
 'ovulation-calculator': ('🥚', 'Ovulation Calculator', 'Your ovulation date and fertile window', 'మీ ovulation date, fertile days'),
 'period-tracker': ('📅', 'Period Tracker', 'Next period and fertile days', 'మీ next period, fertile days'),
 'best-days-to-conceive': ('💑', 'Best Days to Conceive', 'The best days to try this cycle', 'ఈ cycle లో try చేయడానికి మంచి రోజులు'),
 'due-date-calculator': ('🤰', 'Due Date Calculator', 'From LMP, scan or IVF transfer date', 'LMP, scan లేదా IVF transfer date నుండి'),
 'pregnancy-week-tracker': ('🤱', 'Pregnancy Week Tracker', 'Your week, trimester and baby size', 'మీ week, trimester, baby size'),
 'conception-calculator': ('🧬', 'Conception Date Calculator', 'Work back from your due date', 'Due date నుండి conception date'),
 'ivf-timeline-planner': ('📋', 'IVF Timeline Planner', 'A day-by-day IVF schedule', 'Day-by-day IVF schedule'),
 'endometrial-thickness-calculator': ('📏', 'Endometrial Thickness Checker', 'Is the lining ready for transfer?', 'Transfer కి lining సరిపోతుందా?'),
 'amh-interpreter': ('🧪', 'AMH Interpreter', 'What your AMH value means', 'మీ AMH value అర్థం'),
 'semen-analysis-interpreter': ('🔭', 'Semen Analysis Interpreter', 'Your report against WHO 2021 values', 'WHO 2021 values తో మీ report'),
 'pcos-assessment': ('💊', 'PCOS Check', 'Symptoms against the Rotterdam criteria', 'Rotterdam criteria తో symptoms check'),
 'fertility-assessment': ('🔬', 'Fertility Health Check', 'A 10-question fertility check', '10 questions తో fertility check'),
 'bmi-fertility-calculator': ('⚖️', 'BMI & Fertility', 'BMI with Asian cut-offs', 'Asian standards తో BMI'),
}

# topic: (slug keywords, service page, service anchor EN, service anchor TE, 4 tools)
TOPICS = [
 ('tww', ['hcg', 'after-embryo-transfer', 'symptoms', 'spotting', 'tarwata-rest'],
  '/ivf-treatment-hyderabad.html', 'IVF treatment in Hyderabad', 'Mother Hospitals లో IVF treatment',
  ['due-date-calculator', 'ivf-timeline-planner', 'pregnancy-week-tracker', 'endometrial-thickness-calculator']),
 ('ivfpreg', ['heartbeat', 'bleeding', 'first-trimester', 'pregnancy-after-ivf', 'early-pregnancy', 'ivf-pregnancy-vs', 'twin'],
  '/maternity-care-hyderabad.html', 'Pregnancy and maternity care at Mother Hospitals', 'Mother Hospitals లో pregnancy, maternity care',
  ['due-date-calculator', 'pregnancy-week-tracker', 'ivf-timeline-planner', 'conception-calculator']),
 ('rm', ['miscarriage'],
  '/recurrent-miscarriage-treatment-hyderabad.html', 'Recurrent miscarriage care in Hyderabad', 'Mother Hospitals లో recurrent miscarriage care',
  ['pregnancy-week-tracker', 'due-date-calculator', 'fertility-assessment', 'bmi-fertility-calculator']),
 ('preg', ['scan', 'growth', 'delivery', 'c-section', 'high-risk', 'tinavali'],
  '/maternity-care-hyderabad.html', 'Maternity care in Hyderabad', 'Mother Hospitals లో maternity care',
  ['due-date-calculator', 'pregnancy-week-tracker', 'conception-calculator', 'bmi-fertility-calculator']),
 ('cost', ['cost'],
  '/ivf-cost-hyderabad.html', 'IVF cost in Hyderabad — what is included', 'IVF cost Hyderabad — ఏం ఉంటాయి',
  ['ivf-timeline-planner', 'fertility-assessment', 'amh-interpreter', 'semen-analysis-interpreter']),
 ('iui', ['iui'],
  '/iui-treatment-hyderabad.html', 'IUI treatment in Hyderabad', 'Mother Hospitals లో IUI treatment',
  ['ovulation-calculator', 'semen-analysis-interpreter', 'fertility-assessment', 'period-tracker']),
 ('eggfreeze', ['egg-freezing', 'unused-frozen'],
  '/egg-freezing-hyderabad.html', 'Egg freezing in Hyderabad', 'Mother Hospitals లో egg freezing',
  ['amh-interpreter', 'fertility-assessment', 'ivf-timeline-planner', 'bmi-fertility-calculator']),
 ('pcos', ['pcos', 'pmos', 'irregular', 'periods-miss', 'glp1'],
  '/pcos-treatment-hyderabad.html', 'PCOS treatment in Hyderabad', 'Mother Hospitals లో PCOS treatment',
  ['pcos-assessment', 'period-tracker', 'ovulation-calculator', 'bmi-fertility-calculator']),
 ('amh', ['amh', 'afc', 'fsh', 'egg-quality', 'after-35', '38-40', 'over-30', 'late-marriage', 'mot-over'],
  '/low-amh-treatment-hyderabad.html', 'Low AMH treatment at Mother Hospitals', 'Mother Hospitals లో low AMH treatment',
  ['amh-interpreter', 'ivf-timeline-planner', 'fertility-assessment', 'bmi-fertility-calculator']),
 ('icsi', ['icsi'],
  '/icsi-treatment-hyderabad.html', 'ICSI treatment in Hyderabad', 'Mother Hospitals లో ICSI treatment',
  ['semen-analysis-interpreter', 'ivf-timeline-planner', 'fertility-assessment', 'amh-interpreter']),
 ('male', ['sperm', 'azoospermia', 'tesa', 'male'],
  '/male-infertility-treatment-hyderabad.html', 'Male infertility treatment in Hyderabad', 'Mother Hospitals లో male infertility treatment',
  ['semen-analysis-interpreter', 'fertility-assessment', 'ivf-timeline-planner', 'bmi-fertility-calculator']),
 ('endo', ['endometriosis'],
  '/endometriosis-treatment-hyderabad.html', 'Endometriosis treatment in Hyderabad', 'Mother Hospitals లో endometriosis treatment',
  ['period-tracker', 'fertility-assessment', 'ivf-timeline-planner', 'pcos-assessment']),
 ('lap', ['laparoscopy', 'blocked-fallopian'],
  '/laparoscopy-hyderabad.html', 'Laparoscopy at Mother Hospitals', 'Mother Hospitals లో laparoscopy',
  ['fertility-assessment', 'period-tracker', 'ovulation-calculator', 'ivf-timeline-planner']),
 ('gyn', ['cyst', 'fibroid', 'menopause', 'gynaecologist', 'thyroid'],
  '/gynaecology-hyderabad.html', 'Gynaecology care at Mother Hospitals', 'Mother Hospitals లో gynaecology care',
  ['period-tracker', 'pcos-assessment', 'fertility-assessment', 'bmi-fertility-calculator']),
 ('conceive', ['garbham', 'signs-of-infertility', 'unexplained', 'stress', 'night-shifts', 'baccha', 'family-pressure', 'naturally'],
  '/ivf-treatment-hyderabad.html', 'Fertility and IVF treatment in Hyderabad', 'Mother Hospitals లో fertility, IVF treatment',
  ['ovulation-calculator', 'best-days-to-conceive', 'period-tracker', 'fertility-assessment']),
 ('ivf', [''],
  '/ivf-treatment-hyderabad.html', 'IVF treatment in Hyderabad', 'Mother Hospitals లో IVF treatment',
  ['ivf-timeline-planner', 'endometrial-thickness-calculator', 'amh-interpreter', 'due-date-calculator']),
]
LOCAL = ['boduppal', 'uppal', 'east-hyderabad', 'ghatkesar', 'kothapet', 'lb-nagar', 'nacharam', 'why-east', 'specialist-east']
STOP = {'hyderabad', 'telugu', 'blog', 'guide', 'india', '2026', 'the', 'and', 'what', 'to', 'for', 'of', 'in', 'a', 'is', 'can', 'you',
        'with', 'after', 'how', 'when', 'it', 'explained', 'complete', 'treatment', 'ivf', 'options'}


def topic_of(slug):
    for t in TOPICS:
        if any(k in slug for k in t[1]):
            return t
    return TOPICS[-1]


def title_of(h):
    m = re.search(r'<title>([^<]*)</title>', h)
    t = html.unescape(m.group(1)) if m else ''
    t = re.split(r'\s+\|\s+', t)[0].strip()
    return t


def words(slug):
    return {w for w in slug.split('-') if w not in STOP and not w.isdigit()}


def related(slug, posts, n=3):
    me = posts[slug]
    mt = topic_of(slug)[0]
    cands = []
    for s, p in posts.items():
        if s == slug:
            continue
        score = len(words(slug) & words(s)) * 2
        if topic_of(s)[0] == mt:
            score += 3
        if p['lang'] == me['lang']:
            score += 2
        if any(k in s for k in LOCAL):
            score -= 4
        cands.append((score, s))
    cands.sort(key=lambda x: (-x[0], x[1]))
    return [s for _, s in cands[:n]]


def block(slug, posts):
    p = posts[slug]
    lang = p['lang']
    t = topic_of(slug)
    te = lang == 'te'
    cards = ''.join(
        f'<li><a href="/{k}.html"><span class="ic" aria-hidden="true">{TOOLS[k][0]}</span><b>{TOOLS[k][1]}</b>'
        f'<span>{TOOLS[k][3] if te else TOOLS[k][2]}</span></a></li>' for k in t[5])
    rel = ''.join(f'<li><a href="/blog/{s}.html">{html.escape(posts[s]["title"])}</a></li>' for s in related(slug, posts))
    h_tools = 'మీ కోసం free tools' if te else 'Free tools for you'
    h_next = 'తర్వాత ఏం చదవాలి?' if te else 'Your next step'
    all_t = 'అన్ని free tools చూడండి →' if te else 'See all free tools →'
    svc = (f'<p class="mh-next-svc">ఇది కూడా చూడండి: <a href="{t[2]}">{t[4]}</a></p>' if te
           else f'<p class="mh-next-svc">See also: <a href="{t[2]}">{t[3]}</a></p>')
    return ('<!-- MHNEXT_START -->\n'
            f'<section class="mh-next-sec" aria-label="{"Free tools and next step" if not te else "Free tools, next step"}"{" lang=\"te\"" if te else ""}>\n<div class="mh-next-in">\n'
            f'<h2>{h_tools}</h2>\n<ul class="mh-tools">{cards}</ul>\n<a class="mh-tools-all" href="/fertility-tools.html">{all_t}</a>\n'
            f'<h2>{h_next}</h2>\n<div class="mh-next"><ul>{rel}</ul>\n{svc}</div>\n</div>\n</section>\n'
            + ask_section(lang) + '\n<!-- MHNEXT_END -->')


OLD_CTA = re.compile(r'<section(?: class="blog-cta-section")? style="background:linear-gradient\(150deg,#2d1b3d 0%,#1a0a2e 60%,'
                     r'#3d0a20 100%\);padding:60px 5%">[\s\S]*?</section>\s*<script>([\s\S]*?)</script>')
SUBMIT_FN = re.compile(r'function submitBLC\w*\(\)\{[\s\S]*?\n\}\n?')


def main():
    os.chdir(BASE)
    posts = {}
    for f in sorted(glob.glob('blog/*.html')):
        slug = os.path.basename(f)[:-5]
        h = open(f, encoding='utf-8').read()
        if slug == 'index' or 'http-equiv="refresh"' in h:
            continue
        lang = 'te' if re.search(r'<html[^>]*lang="te"', h) else 'en'
        posts[slug] = {'path': f, 'lang': lang, 'title': title_of(h)}
    changed = 0
    for slug, p in posts.items():
        h = open(p['path'], encoding='utf-8').read()
        new_block = block(slug, posts)
        if '<!-- MHNEXT_START -->' in h:
            n = re.sub(r'<!-- MHNEXT_START -->[\s\S]*?<!-- MHNEXT_END -->', lambda m: new_block, h)
        else:
            m = OLD_CTA.search(h)
            if m:
                rest = SUBMIT_FN.sub('', m.group(1)).strip()
                n = h[:m.start()] + new_block + (f'\n<script>\n{rest}\n</script>' if rest else '') + h[m.end():]
            else:
                i = h.find('<!-- FOOTER_START -->')
                if i < 0:
                    print('  no footer marker, skipped:', p['path'])
                    continue
                n = h[:i] + new_block + '\n' + h[i:]
        if n != h:
            open(p['path'], 'w', encoding='utf-8').write(n)
            changed += 1
    print(f'blog_next_steps.py: updated {changed}/{len(posts)} posts')


if __name__ == '__main__':
    main()
