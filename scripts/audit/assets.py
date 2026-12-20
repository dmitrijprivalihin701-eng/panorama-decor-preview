import re,json
from pathlib import Path
out=Path('audit-reports')
def media(r):
 def collect(v,name):
  if isinstance(v,str) and (re.search(r'\.(?:png|webp|avif|jpe?g)(?:[?#].*)?$',v,re.I) or name in ('img','image','thumbnail','sourceImage','imageBackup','largeImage','patternImage','photos') and v.startswith(('img/','https://'))):
   yield v,name
  elif isinstance(v,dict):
   for k,x in v.items():yield from collect(x,k)
  elif isinstance(v,list):
   for x in v:yield from collect(x,name)
 yield from collect(r,'')
if __name__=='__main__':
 urls={u for r in map(json.loads,(out/'records.jsonl').open()) for u,k in media(r)}
 (out/'urls.json').write_text(json.dumps(sorted(urls),ensure_ascii=False))
