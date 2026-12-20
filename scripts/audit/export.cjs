const fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({URLSearchParams,console,URL,location:{search:'?view=search'},catalogData:{},send:o=>out.write(JSON.stringify(o)+'\n')});
const run=(s,f)=>vm.runInContext(s,context,{filename:f});
const read=f=>fs.readFileSync(f,'utf8');
for(const k of ['wallpaper','art-panno','art-fresco','extra-wallpaper','extra-panel','extra-art'].filter(k=>fs.existsSync('data/catalog-'+k+'.json')))context.catalogData[k]=JSON.parse(read('data/catalog-'+k+'.json'));
for(const k of ['stock-20261220','wallpaper-supplier-facts','catalog-product-facts','product-data','catalog-textures','fresco-info','panno-facets','catalog-discovery','bmb-data','standart-data','room-reform-data','slat-panels-data','new-wall-panels-data','panels-260518-data','panel-profiles'])run(read(k+'.js'),k)
const buckets={};for(const f of fs.readdirSync('data/products'))buckets[f]=JSON.parse(read('data/products/'+f)).products;
context.buckets=buckets;
fs.mkdirSync('audit-reports',{recursive:true})
const out=fs.createWriteStream('audit-reports/records.jsonl');
run(read('catalog.js').split('const search = document.')[0]+
`
function shopMoney(x){return x+' ₽'}
for(const i of records){
 let type=i.category==='wallpaper'?'wallpaper':i.category==='fresco'?'art':'panel';
 let key=type==='art'?i.brand+':'+i.sku:i.id;
 let file=type+'-'+productDataBucket(key)+'.json';
 let raw=type==='panel'?i:buckets[file]?.[key]?.[0];
 let d=raw && (type==='art'?catalogStockRecord(frescoInfo(raw),key):type==='wallpaper'?wallpaperFacts(raw):raw);
 let rates=i.id?.startsWith('rr-')?roomReformPriceOptions(new URLSearchParams(i.href.split('?')[1]).get('series'),i.sku):null;
 let {swatches,discovery,colors,themes,...list}=i;
 send({facets:i.facets, type,key,file:type==='panel'?'panel':file,list,d,discovery,rates,swatches,colors,themes,sub:type==='art'?wallArtCategory(i):i.kind});
}
for(const i of bmbProducts.filter(p=>p.kind==='Профиль')){
 let d={...i,retailPrice:bmbProfileOffer(i)?.priceLabel,category:'accessory',href:'panel.html?id='+i.id};
 d=catalogStockRecord(d,i.id);
 send({type:'profile',key:i.id,file:'bmb-data.js',list:d,d,discovery:catalogDiscovery(d),sub:i.kind});
}
`,'catalog.js')
fs.writeFileSync("audit-reports/options.json",run("JSON.stringify({panelProfileExamples,panels260518Profiles})"))
out.end()
