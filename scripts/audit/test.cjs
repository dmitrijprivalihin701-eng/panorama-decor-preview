const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=f=>fs.readFileSync(f+'.js','utf8');
const x=vm.createContext({assert,URLSearchParams,console,window:{}});
const run=code=>vm.runInContext(code,x);
run(src('shop').split('function setupMobileProductAction')[0]);
run(src('room-reform-data')+'\n'+src('standart-data'));
run(src('wallpaper-product').split('function parseWallpaperSize')[1].split('function setupWallpaperOrder')[0].replace(/^\(item\)/,'function parseWallpaperSize(item)'));
run('function factoryPanelEstimate'+src('fresco').split('function factoryPanelEstimate')[1].split('function configureRequest')[0]);
run(String.rawText || [
'for(const [a,d] of [[299.99,0],[300,10],[300.01,10],[599.99,10],[600,20]])assert.equal(volumeDiscount(a),d);',
'let cases=0;for(const series of roomReformSeries) for(const sku of series.samples) for(const row of roomReformPriceOptions(series.id,sku)[0].rows){',
'assert.ok(Number.isFinite(row[2])&&row[2]>0);',
"const panel={href:'room-reform.html?sku='+sku,kind:'Бамбуковые панели Room Reform',unitAmount:row[2]};",
"for (const [quantity,discount] of [[81,0],[82,10],[163,10],[164,20]]){const [r]=applyVolumePricing([{...panel,quantity}]);assert.equal(r.unitAmount,row[2]*(100-discount)/100);cases++;}",
"const rows=applyVolumePricing([{...panel,quantity:41},{...panel,quantity:41},{kind:'Профиль',quantity:200,unitAmount:1400}]);assert.equal(rows[2].unitAmount,1400);assert.equal(rows[0].discount,10);}",
"assert.equal(cases,1112);assert.equal(standartPanelPrice(3000,5).replace(/\\D/g,''),'10890');",
"let size=parseWallpaperSize({size:'10.05м*1.06м, подгон 64см'});assert.equal(size.length,10050);assert.equal(size.width,1060);assert.equal(size.repeat,640);",
"assert.equal(rollEstimate(size,4300,2600,640,'straight',0,100).rolls,2);assert.equal(rollEstimate(size,4300,2600,640,'offset',320,100).rolls,2);",
"assert.equal(rollEstimate(size,4300,12000,640,'straight',0,100),null);assert.equal(rollEstimate(size,4300,2600,640,'offset',650,100),null);",
"let pricing={sizes:[[100,270,5000]],maxPanels:3};assert.equal(factoryPanelEstimate(pricing,300,270).amount,15000);assert.equal(factoryPanelEstimate(pricing,400,270),null);assert.equal(factoryPanelEstimate(pricing,305,270),null);",
"console.log('OK',cases,'RR configurations + mixed basket, thresholds, rolls, custom panels');"
].join('\n'));
