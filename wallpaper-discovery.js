const wallpaperDiscovery = (() => {
    const rooms = [
        ['Гостиная','collection-covers/grandeco.webp','Обои для гостиной'],
        ['Спальня','collection-covers/erismann.webp','Обои для спальни'],
        ['Кухня','panno-preview-kitchen.webp','Обои для кухни'],
        ['Прихожая','collection-covers/rasch.webp','Обои для прихожей'],
        ['Детская','factura/panels/5782/interiors/int-landscape-02-kids-a14243ee5.webp','Обои для детской'],
        ['Кабинет','collection-covers/alessandro-allori.webp','Обои для кабинета']
    ];
    const covers = [
        'collection-covers/home-wallpaper-botanical.webp','collection-covers/erismann.webp',
        'collection-covers/alessandro-allori.webp','collection-covers/as-creation.webp',
        'collection-covers/bernardo-bartalucci.webp','collection-covers/andrea-rossi.webp'
    ];
    const entry = [
        ['По стилю и рисунку','style'], ['По помещениям','rooms'], ['Умный подбор','smart'],
        ['По коллекциям','collections'], ['По брендам','brands'], ['Смотреть все','products']
    ].map(([label,view],index)=>({label,view,image:'img/'+covers[index]}));
    const groups = {rooms:'По помещениям',style:'По стилю и рисунку',brands:'По брендам',collections:'По коллекциям'};
    const roomTitles = new Map(rooms.map(([label, ,title])=>[label,title]));
    const fallback = 'img/collection-covers/home-wallpaper-botanical.webp';
    const styles = {
        'Цветы':covers[0], 'Растительные мотивы':rooms[0][1], 'Геометрия':covers[4],
        'Однотонные':covers[2], 'Имитация ткани':'collection-covers/bruno-zoff.webp',
        'Абстракция':'collection-covers/marburg.webp', 'Дамаск':covers[5],
        'Орнамент':covers[3], 'Современный':covers[3], 'Классический':covers[1],
        'Минимализм':'collection-covers/rasch.webp', 'Прованс':covers[0]
    };
    const acceptedImage = path => typeof path==='string' && /^(img\/|https:\/\/)/.test(path) ? path : fallback;
    function url(params) {
        return '?' + new URLSearchParams({category:'wallpaper', ...params});
    }
    function chooser(params) {
        const view = params.get('view');
        if ([...params.keys()].some(k=>k !== 'category' && k !== 'view')) return null;
        return !view ? 'home' : Object.hasOwn(groups,view) ? view : null;
    }
    function tile(item,index,href) {
        const a = document.createElement('a');
        a.className = 'wp-tile';
        a.href = href;
        const img = document.createElement('img');
        img.alt = '';
        img.loading = index < 2 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = acceptedImage(item.image);
        if (img.getAttribute('src') !== fallback) img.addEventListener('error',()=>{img.src=fallback;}, {once:true});
        const copy = document.createElement('span');
        copy.className = 'wp-tile-copy';
        const label = document.createElement('span');
        label.textContent = item.label;
        const arrow = document.createElement('span');
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden','true');
        copy.append(label,arrow);
        a.append(img,copy);
        return a;
    }
    function show(view,catalog) {
        const panel = document.getElementById('wallpaper-picture-navigation');
        const grid = panel.querySelector('.wp-grid');
        const back = panel.querySelector('.wp-back');
        const field = panel.querySelector('.wp-selector-search');
        const status = panel.querySelector('.wp-selector-status');
        const pageTitle = groups[view] || 'Обои';
        document.title = pageTitle + ' — Panorama Decor';
        document.getElementById('category-title').textContent = pageTitle;
        document.getElementById('breadcrumb-category').textContent = view === 'home' ? ' / Обои' : ' / Обои / ' + pageTitle;
        grid.classList.toggle('wp-grid-home',view==='home');
        document.getElementById('catalog-product-results').hidden = true;
        document.querySelector('.catalog-controls').hidden = true;
        document.querySelector('.catalog-designer').hidden = false;
        document.querySelector('.footer').hidden = false;
        document.getElementById('catalog-loading').hidden = true;
        document.querySelector('.catalog-results').classList.remove('is-loading');
        panel.hidden = false;
        back.hidden = view==='home';
        let entries = [];
        if (view === 'home') {
            entries = entry.map(item=>({...item, href:url({view:item.view})}));
        } else {
            const rows = catalog.wallpaper.map(row=>{
                const extra = catalog['extra-wallpaper']?.[row.id];
                const item = wallpaperFacts({...row,category:'wallpaper',specs:{...row.specs,...extra}});
                return {...item, discovery:catalogDiscovery(item)};
            });
            if (view === 'rooms') {
                const available = new Set(rows.flatMap(r=>r.discovery.rooms));
                entries = rooms.filter(([label])=>available.has(label)).map(([label,image])=>({label,image:'img/'+image,href:url({view:'products','f-room':label,from:'rooms'})}));
                for(const label of available) if(!roomTitles.has(label)) entries.push({label,image:fallback,href:url({view:'products','f-room':label,from:'rooms'})});
            } else if (view === 'style') {
                for (const [facet,key,options] of [['subject','subjects',catalogSubjects],['style','styles',catalogStyles]]) {
                    const byValue = new Map();
                    for(const r of rows) for(const v of r.discovery[key]) if(!byValue.has(v)) byValue.set(v,r.thumbnail||r.img);
                    const labels = [...Object.keys(styles),...Object.keys(options).filter(x=>!Object.hasOwn(styles,x))];
                    entries.push(...labels.filter(label=>byValue.has(label)).map(label=>({label,
                        image:styles[label]?'img/'+styles[label]:byValue.get(label),
                        href:url({view:'products',['f-'+facet]:label,from:'style'})})));
                }
            } else {
                const seen = new Map();
                for (const r of rows) {
                    if (!r.brand || (view==='collections' && (!r.collectionId||!r.collection))) continue;
                    const key = view==='brands' ? r.brand : JSON.stringify([r.brand,r.collectionId]);
                    if (seen.has(key)) continue;
                    seen.set(key, {label:view==='brands'?r.brand:r.collection+' · '+r.brand,image:r.thumbnail||r.img,
                        href:url(view==='brands'?{view:'products',brand:r.brand,from:'brands'}:
                            {view:'products',brand:r.brand,collection:r.collectionId,from:'collections'})});
                }
                entries = [...seen.values()].sort((a,b)=>a.label.localeCompare(b.label,'ru'));
            }
        }
        const searchable = view==='brands'||view==='collections';
        field.hidden = !searchable;
        field.placeholder = view==='brands'?'Название бренда':'Название коллекции или бренда';
        field.setAttribute('aria-label',field.placeholder);
        function render() {
            const q = searchable ? field.value.trim().toLocaleLowerCase('ru') : '';
            const rows = entries.filter(row=>row.label.toLocaleLowerCase('ru').includes(q));
            grid.replaceChildren(...rows.map((row,index)=>tile(row,index,row.href)));
            status.textContent = rows.length ? '' : 'Ничего не найдено';
        }
        field.oninput = render;
        render();
    }
    function resultTitle(params) {
        const values = params.getAll('f-room');
        if (params.get('from')==='rooms' && values.length===1) return roomTitles.get(values[0]) || 'Обои · '+values[0];
        return '';
    }
    return {chooser,show,resultTitle,groups,url};
})();
