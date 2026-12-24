from pathlib import Path
import json
root=Path(__file__).resolve().parent
def read(f):return (root/f).read_text('utf-8-sig')
data=read('metrics.json')
assert len(json.loads(data)['periods'])==3
html=read('template.html').replace('__DATA__',data).replace('__LICENSE__',read('LICENSE').replace('<','&lt;').replace(chr(96),'&#96;'))
assert not any(x in html.lower() for x in ['olist','brazil','巴西','2018-','__data__'])
(root/'天猫双十一商家运营.html').write_text(html,encoding='utf8')
