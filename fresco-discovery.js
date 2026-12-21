// Photo navigation, using the same facets as the results list.
const frescoDiscovery = (() => {
    const groups = {style:'По стилю и рисунку',rooms:'По помещениям',collections:'По коллекциям',brands:'По брендам'};
    const covers = ['img/fresco-cover-affresco.webp','img/panno-cover-factura.webp','img/fresco-cover-alltowall.webp',
        'img/fresco-cover-rfresco.webp','img/fresco-cover-ortograf.webp','img/fresco-cover-all.webp'];
    const brandCovers = {Affresco:covers[0], FACTURA:covers[1], Alltowall:covers[2], RFresco:covers[3],
        'Ортограф':covers[4], Creativille:'img/panno-cover-creativille.webp', 'Room Reform':'img/panno-cover-room-reform.webp'};
    const rooms = {'Гостиная':'Фрески для гостиной','Спальня':'Фрески для спальни','Кухня':'Фрески для кухни','Прихожая':'Фрески для прихожей','Детская':'Фрески для детской','Кабинет':'Фрески для кабинета','Коммерческие помещения':'Фрески для коммерческих помещений','Ванная':'Фрески для ванной','Столовая':'Фрески для столовой'};
    const url = options => '?' + new URLSearchParams({category:'fresco',...options});
    function chooser(params) {
        if ([...params.keys()].some(k=>!['category','view'].includes(k))) return null;
        const view = params.get('view');
        return !view ? 'home' : Object.hasOwn(groups,view) ? view : null;
    }
    function resultTitle(params) {
        const value = params.getAll('f-room');
        if (params.get('from')==='rooms' && value.length === 1) return rooms[value[0]] || 'Фрески · '+value[0];
        return '';
    }
    function makeTile({label,image,href},index) {
        const a = document.createElement('a');
        a.className = 'wp-tile';
        a.href=href;
        const img=document.createElement('img');
        img.alt=''; img.loading=index<2?'eager':'lazy'; img.decoding='async'; img.referrerPolicy='no-referrer';
        img.src=image||covers[5];
        img.addEventListener('error',()=>{img.src=covers[5]}, {once:true});
        const copy=document.createElement('span'); copy.className='wp-tile-copy';
        const name=document.createElement('span'); name.textContent=label;
        const arrow=document.createElement('span'); arrow.textContent='→'; arrow.setAttribute('aria-hidden','true');
        copy.append(name,arrow); a.append(img,copy); return a;
    }
    const imageFor = r => r.img || r.thumbnail || r.photos?.[0] || brandCovers[r.brand] || covers[5];
    function entriesFor(view,data) {
        if(view==='home') return [['По стилю и рисунку','style'],['По помещениям','rooms'],['Умный подбор','smart'],['По коллекциям','collections'],['По брендам','brands'],['Смотреть все','all']].map(([label,view],i)=>({label,image:covers[i],href:url({view})}));
        const raw=[...(data['art-fresco']||[]),...(data['art-panno']||[])].filter(publicArtwork);
        const rows=raw.filter(r=>wallArtCategory(r)!=='wallpaper').map(r=>{
            let item=frescoInfo(r);
            item={...item,category:'fresco',specs:{...item.specs,...data['extra-art']?.[r.brand+':'+r.sku]},themes:item.themes||pannoFacets[item.brand]?.[item.sku]?.[1]||[]};
            return {...item,discovery:catalogDiscovery(item)};
        });
        const seen=new Map();
        const add=(key,entry)=>{if(!seen.has(key))seen.set(key,entry); else if(view==='rooms' && [...seen].some(([other,r])=>other!==key && r.image===seen.get(key).image) && ![...seen.values()].some(r=>r.image===entry.image))seen.set(key,entry)};
        for(const row of rows) {
            if(view==='rooms') for(const label of row.discovery.rooms) add(label,{label,image:imageFor(row),href:url({view:'all','f-room':label,from:view})});
            if(view==='style') for(const [facet,key] of [['subject','subjects'],['style','styles']]) for(const label of row.discovery[key]) add(facet+label,{label,image:imageFor(row),href:url({view:'all',['f-'+facet]:label,from:view})});
            if(view==='brands' && row.brand) add(row.brand,{label:row.brand,image:brandCovers[row.brand]||imageFor(row),href:url({view:'all',brand:row.brand,from:view})});
            if(view==='collections' && row.collection) add(JSON.stringify([row.brand,row.collection]),{label:row.collection===row.brand?row.brand:row.collection+' · '+row.brand,image:imageFor(row),href:url({view:'all',brand:row.brand,'f-collection':row.collection,from:view})});
        }
        let entries=[...seen.values()];
        if(view==='rooms') entries.sort((a,b)=>Object.keys(rooms).indexOf(a.label)-Object.keys(rooms).indexOf(b.label));
        else if(view==='collections'||view==='brands') entries.sort((a,b)=>a.label.localeCompare(b.label,'ru'));
        return entries;
    }
    function show(view,data) {
        const panel=document.getElementById('wallpaper-picture-navigation');
        panel.setAttribute('aria-label','Подбор фресок');
        const grid=panel.querySelector('.wp-grid'), back=panel.querySelector('.wp-back'),field=panel.querySelector('.wp-selector-search'),status=panel.querySelector('.wp-selector-status');
        const title=groups[view]||'Фрески';
        document.title=title+' — Panorama Decor';
        document.getElementById('category-title').textContent=title;
        document.getElementById('breadcrumb-category').textContent=view==='home'?' / Фрески':' / Фрески / '+title;
        grid.classList.toggle('wp-grid-home',view==='home');
        document.getElementById('catalog-product-results').hidden=true;
        document.querySelector('.catalog-controls').hidden=true;
        document.querySelector('.catalog-designer').hidden=false;
        document.querySelector('.footer').hidden=false;
        document.getElementById('catalog-loading').hidden=true;
        document.querySelector('.catalog-results').classList.remove('is-loading');
        panel.hidden=false; back.hidden=view==='home'; back.href=url({});
        const entries=entriesFor(view,data);
        field.hidden=!['brands','collections'].includes(view);
        field.placeholder=view==='brands'?'Название бренда':'Название коллекции или бренда';
        field.setAttribute('aria-label',field.placeholder);
        function render(){
            const q=field.hidden?'':field.value.trim().toLocaleLowerCase('ru');
            const matches=entries.filter(row=>row.label.toLocaleLowerCase('ru').includes(q));
            grid.replaceChildren(...matches.map(makeTile));
            status.textContent=matches.length?'':'Ничего не найдено';
        }
        field.oninput=render;render();
    }
    return {chooser,show,resultTitle,groups,url,entriesFor};
})();