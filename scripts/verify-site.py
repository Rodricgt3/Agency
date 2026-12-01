from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json,re
ROOT=Path(__file__).resolve().parent.parent
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(convert_charrefs=True); self.path=path; self.ids=[]; self.refs=[]; self.public=[]; self.ignore=0
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ['script','style']: self.ignore+=1
        if 'id' in a: self.ids.append(a['id'])
        if tag in ['a','link','script','img']:
            ref=a.get('href') or a.get('src')
            if ref:self.refs.append(ref)
        for key in ['alt','aria-label','content']:
            if key in a and not a[key].startswith(('https://','http://')):self.public.append(a[key])
    def handle_endtag(self,tag):
        if tag in ['script','style']: self.ignore=max(0,self.ignore-1)
    def handle_data(self,data):
        if not self.ignore:self.public.append(data)
paths=[ROOT/'index.html',*[p for folder in ['planes','private-clients','web-leasing','live-studio'] for p in (ROOT/folder).rglob('*.html')]]
pages={p.resolve():Page(p) for p in paths}
issues=[]; checked=0
for path,page in pages.items():
    if len(page.ids)!=len(set(page.ids)):issues.append(f'{path}: ids duplicados')
    text=' '.join(page.public)
    if re.search(r'\bFOMO\b|ASTRADALE|LIVE ELITE',text,re.I): issues.append(f'{path}: identidad anterior')
    for ref in page.refs:
        u=urlsplit(ref)
        if u.scheme or u.netloc:continue
        target=(path.parent/unquote(u.path)).resolve() if u.path else path
        if target.is_dir():target=target/'index.html'
        checked+=1
        if not target.exists():issues.append(f'{path.relative_to(ROOT)}: falta {ref}')
        elif u.fragment and target in pages and unquote(u.fragment) not in pages[target].ids:issues.append(f'{path.relative_to(ROOT)}: ancla inexistente {ref}')
private=pages[(ROOT/'private-clients/index.html').resolve()]
for price in ['$1,899','$4,990','$7,899']:
    assert price in ' '.join(private.public),price
assert len(json.loads((ROOT/'web-leasing/config.json').read_text(encoding='utf-8'))['modules'])==13
assert [p['monthly'] for p in json.loads((ROOT/'web-leasing/config.json').read_text(encoding='utf-8'))['plans'].values()]==[320,690,1290]
assert not issues,'\n'.join(issues)
print(f'{len(paths)} páginas, {checked} enlaces/recursos y anclas locales, identidad, PRIVATE CLIENTS y 13 WEB MODS: OK')
