#!/usr/bin/env python3
"""Build one self-contained HTML file from the repo, for sharing in chat.
The repo itself stays split (no inline script, no inline style) — this
output is a preview only, so its CSP story does not apply to it."""
import base64, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/downloads/warsha-el-arish-preview.html'

def b64(path, mime):
    with open(path, 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode())

html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
css = open(os.path.join(ROOT, 'styles.css'), encoding='utf-8').read()
js = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()

for f in os.listdir(os.path.join(ROOT, 'assets/fonts')):
    if f.endswith('.woff2'):
        css = css.replace('assets/fonts/' + f, b64(os.path.join(ROOT, 'assets/fonts', f), 'font/woff2'))

for f in os.listdir(os.path.join(ROOT, 'assets/img')):
    if f.endswith('.jpg'):
        html = html.replace('assets/img/' + f, b64(os.path.join(ROOT, 'assets/img', f), 'image/jpeg'))

VENDOR = os.path.join(ROOT, 'assets/vendor')
gsap_src = open(os.path.join(VENDOR, 'gsap.min.js'), encoding='utf-8').read()
st_src = open(os.path.join(VENDOR, 'ScrollTrigger.min.js'), encoding='utf-8').read()
rev_src = open(os.path.join(ROOT, 'reveals.js'), encoding='utf-8').read()
html = html.replace('assets/favicon.svg', b64(os.path.join(ROOT, 'assets/favicon.svg'), 'image/svg+xml'))
html = re.sub(r'\s*<link rel="preload"[^>]*>', '', html)
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="app.js"></script>', '<script>\n' + js + '\n</script>')

# the deferred vendor scripts move to the end, inline, so they see the DOM
html = html.replace('<script src="assets/vendor/gsap.min.js" defer></script>\n', '')
html = html.replace('<script src="assets/vendor/ScrollTrigger.min.js" defer></script>\n', '')
html = html.replace('<script src="reveals.js" defer></script>\n', '')
tail = ('<script>\n' + gsap_src + '\n</script>\n'
        '<script>\n' + st_src + '\n</script>\n'
        '<script>\n' + rev_src + '\n</script>\n')
html = html.replace('</body>', tail + '</body>')

assert 'assets/' not in html, [m for m in re.findall(r'assets/[\w./-]+', html)][:5]
open(OUT, 'w', encoding='utf-8').write(html)
print(OUT, len(html.encode()) // 1024, 'KB')
