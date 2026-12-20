"""Run from repository root. Read-only decode, content cache and sharpness triage."""
from pathlib import Path
import hashlib, json, concurrent.futures, os
from PIL import Image,ImageFilter,ImageStat
def check(pair):
 name,sha=pair
 try:
  with Image.open(name) as im:
   im.load()
   w,h=im.size
   im.thumbnail((300,300))
   rgb=im.convert('RGB')
   grey=rgb.convert('L')
   edge=grey.filter(ImageFilter.FIND_EDGES)
   detail=ImageStat.Stat(edge.crop((2,2,edge.width-2,edge.height-2))).stddev[0]
   c=ImageStat.Stat(rgb).median
   small=max(w,h)
   grade='D' if small<480 else 'C' if small<1200 or detail<4 else 'B' if small<1800 or detail<12 else 'A'
   reason='меньше 480 px' if small<480 else 'меньше 1200 px' if small<1200 else 'мало контуров, проверить однотонность' if detail<4 else ''
   return [sha,w,h,grade,reason,round(detail,2),c]
 except Exception as e:return [sha,0,0,'D',str(e),0,[]]
if __name__=='__main__':
 out=Path('audit-reports');out.mkdir(exist_ok=True)
 db=out/'media.jsonl'
 cache={r[0]:r for line in db.read_text().splitlines() if line.strip() for r in [json.loads(line)]} if db.exists() else {}
 names={}
 for p in Path('img').rglob('*'):
  if p.suffix.lower() not in ('.jpg','.jpeg','.png','.webp','.avif'):continue
  names[str(p)]=hashlib.sha256(p.read_bytes()).hexdigest()
 work={sha:n for n,sha in names.items() if sha not in cache}
 with concurrent.futures.ProcessPoolExecutor(5) as pool,db.open('a') as f:
  for i,r in enumerate(pool.map(check,[(n,s) for s,n in work.items()],chunksize=8)):
   f.write(json.dumps(r)+'\n');cache[r[0]]=r
   if i%250==0:f.flush();print(i,len(work),flush=True)
 (out/'images.json').write_text(json.dumps({k:cache[v] for k,v in names.items()},ensure_ascii=False))
