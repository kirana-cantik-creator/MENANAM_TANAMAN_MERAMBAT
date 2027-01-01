"""Membuat KIRANA-KEBUN-RAMBAT-mandiri.html (satu berkas) dan folder www/ untuk Capacitor."""
import base64, pathlib, re, shutil
r = pathlib.Path(__file__).parent
t = lambda p: (r / p).read_text(encoding='utf-8')
b64 = lambda p: base64.b64encode((r / p).read_bytes()).decode()
h = t('index.html')
h = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n', '', h)
h = h.replace('href="icons/icon-96.png"', 'href="data:image/png;base64,%s"' % b64('icons/icon-96.png'))
h = h.replace('<link rel="stylesheet" href="assets/css/style.css">', '<style>\n' + t('assets/css/style.css') + '</style>')
h = h.replace("var LOGO = 'assets/img/logo.webp';", "var STANDALONE = true; var LOGO = 'data:image/webp;base64,%s';" % b64('assets/img/logo.webp'))
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + t(m[1]) + '</script>', h)
(r / 'KIRANA-KEBUN-RAMBAT-mandiri.html').write_text(h, encoding='utf-8')
w = r / 'www'
shutil.rmtree(w, ignore_errors=True); w.mkdir()
for f in ['index.html', 'manifest.json', 'service-worker.js']: shutil.copy(r / f, w / f)
if (r / 'data').exists(): shutil.copytree(r / 'data', w / 'data')
for d in ['assets', 'icons']: shutil.copytree(r / d, w / d)
print('OK')
