const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let stored='[]';
const ctx=vm.createContext({console,Intl,URLSearchParams,window:{},localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v},document:{querySelectorAll:()=>[],createElement:()=>({})}});
vm.runInContext(fs.readFileSync('shop.js','utf8').split('function setupMobileProductAction')[0],ctx);
const result=vm.runInContext(`
const status={hidden:true,textContent:'',append(){}};
const base={href:'wallpaper.html?id=sample',title:'Wallpaper',sku:'A',kind:'Обои',unitAmount:5800,priceLabel:'5 800 ₽ / рулон'};
const invalid=[{...base,unitAmount:null},{...base,unitAmount:0},{...base,unitAmount:-12},{...base,unitAmount:Infinity},{...base,priceFrom:true},{...base,priceLabel:'от 5 800 ₽'},{...base,href:'fresco.html?sku=A'},{...base,requiresQuote:true},{...base,available:false}];
const bad=invalid.map(item=>{putInShopCart(item,status);return readShopCart().length});
putInShopCart(base,status,2,[{...base,unitAmount:null,quantity:1}]);const atomic=readShopCart().length;
putInShopCart(base,status,2);const total=shopCartPricing(readShopCart()).label;
localStorage.setItem(shopCartKey,JSON.stringify([{...base,key:'valid',quantity:2},...invalid.map((x,i)=>({...x,key:'bad'+i,quantity:1}))]));
const clean=readShopCart();({bad,atomic,total,count:clean.length,saved:JSON.parse(localStorage.getItem(shopCartKey)).length,valid:shopCanOrder(base)});
`,ctx);
assert.ok(result.bad.every(n=>n===0));assert.equal(result.atomic,0);assert.equal(result.count,1);assert.equal(result.saved,1);assert.equal(result.valid,true);assert.match(result.total,/11\s*600/);
console.log('PASS: fixed-price cart, 9 invalid/quote cases, direct invocation, mixed-cart atomic rejection, stale-cart cleanup and total');
