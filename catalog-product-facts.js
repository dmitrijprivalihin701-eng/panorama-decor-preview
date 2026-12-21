function catalogStockRecord(item, key) {
    if (!confirmedCatalogStock.has(key)) return item;
    const result = {...item, available:true, availability:'В наличии', stockUpdated:'20.12.2026'};
    if (item.colorOptions?.some(option => option.available === false))
        result.colorOptions = item.colorOptions.map(option => option.available === false
            ? {...option,available:true,label:option.label?.replace(/\s*·\s*наличие уточняется\s*$/i,'')} : option);
    return result;
}

function catalogStockBlocksOrder(item) {
    return item.available === false || /нет в наличии|снят[а-яё]* с производства/i.test(item.availability || '');
}

function wallpaperFacts(item) {
    const source = wallpaperSupplierFacts[item.id] || {};
    const extra = typeof wallpaperSupplierSpecs === 'undefined' ? null : wallpaperSupplierSpecs[item.id];
    const specs = {...extra?.specs, ...Object.fromEntries(Object.entries(item.specs || {}).filter(([, value]) => value))};
    const material = item.material || specs['Материал'] || specs['Вид обоев'] || specs['Основа'];
    const sourceSize = specs['Длина'] && specs['Ширина'] ? specs['Длина'].replace(/\s*м\.?$/, '') + ' × ' + specs['Ширина'] : '';
    const size = item.size || source.size || sourceSize;
    const evidence = [specs['Раппорт'], item.size, source.size].filter(Boolean);
    let repeat = specs['Раппорт'];
    for (const text of evidence) {
        if (repeat) break;
        if (/без подгонки/i.test(text)) repeat = 'Без подгонки';
        else {
            const match = text.match(/(?:раппорт|подгонка|подгон)\s*[:—-]?\s*(\d+(?:[.,]\d+)?)\s*([сc]м|мм|м)\b/iu) ||
                text.match(/(?:раппорт|подгонка|подгон)\s*[:—-]?\s*(\d+(?:[.,]\d+)?)\s*([сc]м|мм|м)(?![а-яё])/iu);
            if (match) repeat = match[1].replace('.', ',') + ' ' + match[2].replace('c','с');
        }
    }
    if (repeat) specs['Раппорт'] = repeat;
    const tags = (source.tags || '').split(',').map(s=>s.trim());
    const country = tags.find(s=>['Россия','Германия','Италия','Франция','Бельгия','Нидерланды','Англия'].includes(s));
    if(country && !specs['Страна']) specs['Страна']=country;
    const features=tags.filter(s=>['Моющиеся','Антивандальные','Износостойкие','Под покраску'].includes(s));
    if(features.length && !specs['Свойства']) specs['Свойства']=features.join(', ');
    const type=tags.find(s=>/^(Рулонные|Виниловые|Флизелиновые)/i.test(s));
    if(type && !specs['Тип обоев']) specs['Тип обоев']=type;
    if(material && !specs['Материал']) specs['Материал']=material;
    const knownPrice = [item.retailPrice, item.showReferencePrices && item.supplierPrice].some(p => /\d/.test(p || ''));
    const sourcePrice = extra?.price || source.price;
    const priceFields = sourcePrice && !knownPrice ? {supplierPrice:Number(sourcePrice).toLocaleString('ru-RU')+' ₽ / рулон',showReferencePrices:true} : {};
    const desc = [item.brand && item.collection ? 'Обои '+item.brand+' из коллекции «'+item.collection+'».' : '', material && 'Материал — '+material+'.', size && 'Размер рулона — '+size.split(/,\s*(?:подгон|без подгонки)/i)[0]+'.',repeat && 'Раппорт — '+repeat+'.'].filter(Boolean);
    return catalogStockRecord({...item,...priceFields,size,material,specs,description:item.description?.length ? item.description : desc,sourceFactsUrl:source.source},item.id);
}