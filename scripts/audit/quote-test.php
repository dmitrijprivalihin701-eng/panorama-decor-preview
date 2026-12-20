<?php
require 'api/quote.php';
function expect($got,$expected){if($got!==$expected)throw new RuntimeException(json_encode($got));}
$lookup=fn($key,$variant)=>['sku'=>'A','confirmed'=>true,'stock'=>200,'stock_updated'=>time(),'valid_until'=>time()+60,'oversized'=>false,
'basis'=>str_starts_with($key,'room-reform:')?'sheet-rr':(str_starts_with($key,'fresco:')?'sqm':'piece'),'unit_kop'=>1350000,'minimum_area'=>2];
$row=['sku'=>'A','href'=>'room-reform.html?series=wood&sku=A&thickness=5','unitAmount'=>1];
foreach([81=>0,82=>10,163=>10,164=>20] as $n=>$rate) {
 $v=quote([$row+['quantity'=>$n]],$lookup,'pickup');
 expect($v['discount'],$rate);expect($v['goods_kop'],13500*$n*(100-$rate));expect($v['payment_enabled'],false);
}
$line=['sku'=>'A','href'=>'wallpaper.html?id=A','quantity'=>2,'unitAmount'=>0];
expect(quote([$line],$lookup,'pickup')['route'],'standard');
expect(quote([$line],$lookup,'delivery')['route'],'manager');
expect(quote([$line],fn()=>false,'pickup')['goods_kop'],null);
expect(quote([array_merge($line,['href'=>'fresco.html?brand=x&sku=A','width'=>100,'height'=>100])],$lookup,'pickup')['goods_kop'],5400000);
try{quote([$row+['quantity'=>101],$row+['quantity'=>101]],$lookup,'pickup');throw new Exception();}catch(DomainException $e){}
echo "quote OK\n";
