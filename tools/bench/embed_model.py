"""Puts a trained model.json into index.html (the line between '// <model>' and '// </model>')."""
import re, sys
model, html = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'index.html'
s = open(html, encoding='utf-8').read()
m = open(model).read().strip()
new, n = re.subn(r'(// <model>[^\n]*\n)var MODEL=.*?;\n(// </model>)', lambda g: g.group(1) + 'var MODEL=' + m + ';\n' + g.group(2), s, flags=re.S)
if n != 1:
    raise SystemExit('model markers not found')
open(html, 'w', encoding='utf-8').write(new)
print('model embedded in', html, f'({len(m) // 1024} KB)')
