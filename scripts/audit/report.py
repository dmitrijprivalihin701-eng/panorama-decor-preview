"""Build UTF-8 CSVs from the static catalogue and the resumable media checks."""
import csv,json,re,sys,collections,os
from pathlib import Path
from assets import media
root=Path('audit-reports')
out=root/'tables'
out.mkdir(parents=True,exist_ok=True)
names=['Скрытые товары','Качество фотографий','Без фото интерьера','Без категории','Ошибки категорий','Неполная классификация','Ошибки фильтров','Проверка цен','Без описания','Неполные характеристики','Неизвестное наличие','Калькуляторы','Функции','Возможные дубли','Битые ссылки','Исправления','Открытые задачи','Реестр','Файлы изображений','Справочник','Варианты','Показатели']
head=['Артикул','Название','Категория','Бренд','Коллекция','Ссылка на карточку','Проблема или результат','Источник проверки','Приоритет','Рекомендация','Статус']
extras={1:['Резервная копия','Условие восстановления'],2:['Изображение','Разрешение','Оценка','Дефект'],7:['Параметры','Ожидается','Фактически'],14:['Совпадение'],15:['Адрес','Результат'],18:['ID','Числовая цена, ₽','Статус наличия','Файлов с открытым изображением','Поля для уточнения'],19:['Путь','Разрешение','Оценка','Результат','SHA-256'],20:['Категория','Поле','Значение','Карточек'],21:['ID товара','Конфигурация','Данные проекта'],22:['Показатель','До','После','Методика']}
files={};ws={};counts=collections.Counter()
for n,name in enumerate(names,1):
 f=(out/f'{n:02} {name}.csv').open('w',encoding='utf-8-sig',newline='');files[n]=f;ws[n]=csv.writer(f);ws[n].writerow((head if n<19 else [])+extras.get(n,[]))
def write(n,row):
 ws[n].writerow(row);counts[n]+=1
def lines(path):
 if path.exists():
  with path.open() as f:
   for line in f:yield json.loads(line)
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')) if isinstance(x,(list,dict)) else x
def issue(n,ref,detail,source,priority,action,state='Открыто',extra=()):
 write(n,[*ref,detail,source,priority,action,state,*extra])
source='Каталог и данные карточки'
cats={'wallpaper':'Обои','art':'Фрески','panel':'Стеновые панели и рейки','profile':'Сопутствующие товары'}
url='https://dmitrijprivalihin701-eng.github.io/panorama-decor-preview/'
def ref(r):
 i=r['list'];return [i.get('sku'),i.get('title'),cats.get(r['type']),i.get('brand'),i.get('collection') or ', '.join(r['d'].get('collections',[])),url+i['href']]
stats=json.loads((root/'images.json').read_text())
remote={}
for filename in ['remote','archive']:
 for u,status,v in lines(root/(filename+'.jsonl')):
  if v and v[1]:stats[u]=v;remote[u]=200
  elif u not in stats and remote.get(u)!=404:remote[u]=status
for k,src,u,v in lines(root/'recovered.jsonl'):
 if u and v:stats[u]=v;remote[u]=200
def info(u):return stats.get(u) or stats.get(u.split('?')[0])
allfiles=set();seenhash={};seensku={};dicts=collections.Counter();variants=set()
def summarize(path,emit):
 m=collections.Counter()
 for r in lines(path):
  t=r['type'];i=r['list'];d=r['d'];b=ref(r);f=r.get('facets') or {};disc=r['discovery'];spec={**d.get('specs',{}),**d.get('specifications',{})}
  def problem(n,*args):
   if emit:issue(n,b,*args)
  m['Всего']+=1;m[b[2]]+=1
  if not i.get('category'):m['Без категории']+=1;problem(4,'Категория отсутствует',source,'P1','Сопоставить с видом товара')
  fields=[]
  for name,v in [('Бренд',b[3]),('Коллекция',b[4]),('Артикул',b[0])]+([] if t=='profile' else [('Цвет',disc.get('colors') or f.get('photoShade')),('Рисунок',disc.get('subjects')),('Стиль',disc.get('styles')),('Помещение',disc.get('rooms'))]):
   if not v:fields.append(name)
  if fields:
   m['Неполная классификация']+=1
   problem(6,', '.join(fields),source,'P2','Уточнить у поставщика или сверить оригинал')
  missing=[]
  if t=='wallpaper':
   for n,k in [('Основа','base'),('Покрытие','coat'),('Страна','country'),('Раппорт','repeat'),('Ширина','rollWidth'),('Длина','rollLength'),('Свойства','features')]:
    if not (f.get(k) or spec.get(n) or (n in ['Ширина','Длина'] and d.get('size'))):missing.append(n)
   if not spec.get('Стыковка'):missing.append('Стыковка')
  elif t=='art':
   if not (d.get('textures') or d.get('texture')):missing.append('Фактура')
   if not (d.get('referenceSize') or d.get('size') or d.get('minimumArea') or spec.get('Размер')):missing.append('Размер или ограничения')
  else:
   if not d.get('size') and not (i.get('id') or '').startswith('rr-'):missing.append('Размер')
   if t=='panel' and not (f.get('thickness') or spec.get('Толщина') or (i.get('id') or '').startswith(('rr-','dzsp-standart-'))):missing.append('Толщина')
  if not(d.get('material') or spec.get('Материал') or spec.get('Состав')):missing.append('Материал')
  if missing:m['Неполные характеристики']+=1;problem(10,', '.join(missing),source,'P2','Запросить паспорт изделия')
  filtergap=[*fields,*missing] if t!='profile' else []
  if filtergap:
   m['Недостающие значения фильтров']+=1
   problem(7,'Нет данных для части применимых параметров',source,'P2','Заполнить подтверждённые значения','Требует проверки',[', '.join(filtergap),'Карточка найдётся при выборе подтверждённого значения','Возможны пропуски в выдаче'])
  price=disc.get('price')
  if not price:m['Без числовой цены']+=1
  problem(8,'Нет числовой цены' if not price else 'Цена в проекте есть, дата действия прайса не подтверждена',source,'P1','Сверить актуальный прайс и единицу','Требуется подтверждение')
  desc=bool(d.get('description'))
  if not desc:m['Без исходного описания']+=1;problem(9,'Нет отдельного описания поставщика',source,'P2','Дополнить описание из первичного источника')
  stock=d.get('availability') or 'Уточнить наличие'
  if re.search('уточн',stock,re.I):
   m['Неизвестное наличие']+=1;problem(11,stock,source,'P1','Импортировать остаток с датой и временем')
  assets=dict(media(r));originals=list(dict.fromkeys([v for v in [d.get('img'),d.get('sourceImage'),d.get('patternImage'),d.get('largeImage'),*d.get('photos',[]),i.get('img')] if v]))
  good=[u for u in originals if info(u) and info(u)[1]]
  low=[(u,info(u)) for u in good if info(u)[3] in ('C','D')]
  if low:m['Низкое качество хотя бы одного фото']+=1
  for u,v in low:problem(2,'Фото галереи требует проверки','Декодирование, границы и контуры','P2','Сверить оригинал в масштабе 100%','Проверить вручную',[u,f'{v[1]} × {v[2]}',v[3],v[4]])
  interior=any(re.search(r'interior|interjer|/int_|_int_|interieur|room-view|интерьер',u,re.I) for u in good)
  if not interior:m['Без распознанного интерьера']+=1;problem(3,'Нет распознанного интерьерного кадра','Имя файла и доступность галереи','P3','Просмотреть галерею и запросить интерьер при отсутствии','Требует визуальной проверки')
  if not good:m['Без проверенного файла галереи']+=1
  if price and good and not fields and not missing and desc and 'уточн' not in stock.lower():m['Заполнено '+b[2]]+=1
  if emit:
   allfiles.update(assets)
   for u in assets:
    if not info(u) and (remote.get(u)==404 or (not u.startswith('http') and not Path(u.split('?')[0]).is_file())):
     problem(15,'Недоступный файл изображения','HTTP / файловое дерево','P1','Восстановить файл по артикулу','Открыто',[u,remote.get(u,'Файл отсутствует')])
   for u in good:
    h=info(u)[0];other=seenhash.setdefault(h,(r['key'],u))
    if other[0]!=r['key']:problem(14,'Один файл у нескольких карточек','SHA-256','P3','Проверить допустимость общего фото','Требует проверки',[other[0]+' | '+u])
   if b[0]:
    k=(b[3],b[0]);other=seensku.setdefault(k,r['key'])
    if other!=r['key']:problem(14,'Повтор артикула внутри бренда',source,'P2','Сверить варианты и коллекции','Требует проверки',[other])
   for k,vs in {**disc,**f,'brand':[b[3]],'collection':[b[4]],'material':[d.get('material')]}.items():
    if isinstance(vs,list):
     for v in vs:
      if v:dicts[b[2],k,str(v)]+=1
   for k in ['textures','colorOptions','variantSkus','rates','swatches','referenceSize','textureArchive']:
    val=r.get(k) or d.get(k)
    if val:write(21,[r['key'],k,dump(val)])
   problem(18,'Проверены экспорт и поля',source,'—','См. отдельные листы','Проверено автоматически',[r['key'],price,stock,len(good),', '.join(fields+missing)])
 return m
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else None
before=summarize(baseline,False) if baseline and baseline.exists() else {}
after=summarize(root/'records.jsonl',True)
for p in sorted((root/'backup').glob('*.json')):
 r=json.load(p.open())['record']
 issue(1,ref(r),'Оригинальные адреса 404, поиск артикула не вернул карточку','Сайт производителя и поиск','P1','Восстановить точный оригинал','Скрыт',['backup/'+p.name,'Файл подтверждён для артикула, повторный аудит'])
 issue(18,ref(r),'Архивная карточка','Резервная копия','—','См. лист скрытых товаров','Скрыт',[r['key'],r['discovery'].get('price'),'Уточнить наличие',0,'Скрыт после проверки'])
for u in sorted(allfiles):
 v=info(u);write(19,[u,f'{v[1]} × {v[2]}' if v else '',v[3] if v else '',v[4] or 'Файл декодирован' if v else remote.get(u,'Не проверено'),v[0] if v else ''])
for key,n in sorted(dicts.items()):write(20,[*key,n])
opts=json.load((root/'options.json').open())
for label,options in opts.items():
 for row in options:write(21,[row[1] if isinstance(row,list) else row['code'],label,dump(row)])
fixed=['Скидка Room Reform по суммарной площади листов в корзине','Пересчёт при изменении количества и восстановлении удаления','Длина и ширина рулона с десятичной точкой','Запас и смещение рисунка в калькуляторе рулонов','Изображение обоев в избранном и корзине','Фильтры по основе, размерам, раппорту, толщине и наличию','Сохранение фильтров в URL и сброс одного значения','Сочетание поиска, сортировки и нескольких фильтров','Сравнение товаров и объяснение близких вариантов','Доступ к образцам Ортограф и переходы из старого раздела','Проверка имени, способа связи и телефона','Самовывоз или доставка в оформлении','Серверный пересчёт по подтверждённым предложениям','Отключение приёма оплаты до согласования','Явное согласование цены профиля без индивидуального тарифа','Исключение подтверждённых битых резервных изображений фресок']
empty=['']*6
for s in fixed:issue(16,empty,s,'Изменения рабочей ветки','—','Регрессионный прогон','Внесено')
for k in [0,1,2,3]:
 issue(12,empty,fixed[k],'JavaScript и браузерные тесты','P1','Повторить после обновления прайса','Исправлено')
recovered={}
for key,page,u,v in lines(root/'recovered.jsonl'):
 if u:recovered[key]=(page,u)
for key,(page,u) in recovered.items():issue(16,[key.split(':',1)[-1],key,'Фрески',key.split(':')[0],'',''],'Восстановлен точный оригинал '+u,page,'P1','Проверять при обновлении','Внесено')
tasks=['Датированные прайсы и остатки по SKU и конфигурациям','Визуальная экспертиза фактуры, интерьера, водяных знаков и цвета','Повторить недоступные запросы к внешним фотосерверам','Доставка и согласование индивидуальных профилей и услуг','Подключить тестовую базу MySQL и проверить приём заявки менеджером','Согласовать и проверить ЮKassa в тестовом режиме','Подключить обработку запросов ИИ-примерки','Проверить получение уведомлений во внешних мессенджерах','Проверить сеть и производительность на целевом хостинге','Уточнить неоднозначные характеристики и идентичность дублей']
for task in tasks:issue(17,empty,task,'Результаты проверки','P1' if task!=tasks[1] else 'P2','Нужны данные поставщика, проверка оригинала или тестовый сервис','Открыто')
for ix in [3,4,5,6,7]:issue(13,empty,tasks[ix],'Проверка пути покупателя','P1','Проверить на тестовом окружении','Интеграция не подтверждена')
for label in sorted(set(before)|set(after)):
 write(22,[label,before.get(label,0) if before else '',after.get(label,0),'Единый анализ двух выгрузок. Нераспознанный интерьер требует ручного подтверждения.'])
for n in files:files[n].close()
(root/'metrics.json').write_text(json.dumps({'before':before,'after':after,'tables':counts,'restored':len(recovered),'files':len(allfiles),'decoded':sum(bool(info(u) and info(u)[1]) for u in allfiles)},ensure_ascii=False,indent=2))
