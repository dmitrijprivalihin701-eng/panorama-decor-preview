"""Generate compact listing attributes from the current product details. Never infer technical properties."""
from pathlib import Path
import json,colorsys,re
out=Path('audit-reports')
images=json.loads((out/'images.json').read_text())
def shade(rgb):
 h,s,v=colorsys.rgb_to_hsv(*(i/255 for i in rgb));h*=360
 if v<.16:return 'Чёрный'
 if s<.075:return 'Белый' if v>.91 else 'Серый'
 if 20<=h<60 and s<.36 and v>.64:return 'Бежевый'
 if 8<=h<50 and v<.68:return 'Коричневый'
 if h<15 or h>=345:return 'Розовый' if v>.73 and s<.55 else 'Красный'
 return next(label for bound,label in [(42,'Оранжевый'),(69,'Жёлтый'),(168,'Зелёный'),(202,'Голубой'),(259,'Синий'),(315,'Фиолетовый'),(361,'Розовый')] if h<bound)
groups={'wallpaper':{},'art':{},'panel':{}}
for r in map(json.loads,(out/'records.jsonl').open()):
 d,i,k=r.get('d'),r['list'],r['type']
 if k not in groups or not d:continue
 a={name:v for name,v in d.get('specs',{}).items() if name in ['Покрытие','Основа','Раппорт','Длина','Ширина','Страна','Стыковка','Свойства','Тон','Стиль','Рисунок','Цвет','Помещение'] and v and not i.get('specs',{}).get(name)}
 if not i.get('specs',{}).get('Цвет') and not r['colors'] and not a.get('Цвет'):
  for u in [d.get('sourceImage'),i.get('img'),*(d.get('photos') or [])]:
   if u and re.search('/(samples|textures)/|/standart/|-design\\.',u) and u in images and images[u][-1]:
    a['Оттенок по фото']=shade(images[u][-1]);break
 if a:groups[k][r['key']]=a
for k,g in groups.items():
 print(k,len(g))
 Path('data/catalog-extra-'+k+'.json').write_text(json.dumps(g,ensure_ascii=False,separators=(',',':'))+'\n')
