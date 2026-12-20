<?php
declare(strict_types=1);
// Money in kopecks, dimensions in centimetres. Offers come only from the server.
function quote(array $lines, callable $lookup, string $fulfillment): array {
    if (!$lines || count($lines)>100 || !array_is_list($lines)) throw new InvalidArgumentException();
    $cart=[]; $sheets=0; $requirements=[]; $manual=false;
    foreach ($lines as $line) {
        if (!is_array($line) || !is_string($line['href']??null) ||
            !preg_match('/^(panel|wallpaper|room-reform|fresco)\.html\?([^#]+)(?:#.*)?$/D',$line['href'],$match)
            || !is_int($line['quantity']??null) || $line['quantity']<1 || $line['quantity']>9999)
            throw new InvalidArgumentException();
        foreach (['sku','color','texture','accessoryId','options'] as $field)
            if(isset($line[$field]) && (!is_string($line[$field]) || strlen($line[$field])>1000))throw new InvalidArgumentException();
        parse_str($match[2],$p);
        foreach ($p as $v) if(!is_string($v))throw new InvalidArgumentException();
        $id=match ($match[1]) {
            'fresco'=>($p['brand']??'').':'.($p['sku']??''),
            'room-reform'=>'rr-'.($p['sku']??''),
            default=>$p['id']??''
        };
        $key=isset($line['accessoryId'])?'profile:'.$line['accessoryId']:$match[1].':'.$id;
        $variant=implode('|',[$p['length']??'',$p['thickness']??'',$line['texture']??'',$line['color']??'']);
        $offer=$lookup($key,$variant);
        $q=$line['quantity'];
        if(!$offer || $offer['sku']!==($line['sku']??'') || empty($offer['confirmed']) ||
            ($offer['valid_until']??0)<time() || empty($offer['unit_kop']) || ($offer['unit_kop']>1000000000) ||
            empty($offer['stock_updated']) || $offer['stock_updated']>time() || $offer['stock_updated']<time()-86400 ||
            !isset($offer['stock'])) {
            $manual=true;
            continue;
        }
        $stockKey=json_encode([$key,$variant],JSON_THROW_ON_ERROR);
        $requirements[$stockKey]=($requirements[$stockKey]??0)+$q;
        if ($requirements[$stockKey]>$offer['stock']) throw new DomainException('stock');
        if (!empty($line['options']) || !empty($line['profiles']) || !empty($offer['oversized'])) $manual=true;
        $unit=(int)$offer['unit_kop'];
        $rr=$offer['basis']==='sheet-rr' && $match[1]==='room-reform' && !isset($line['accessoryId']);
        if($rr) $sheets+=$q;
        elseif($offer['basis']==='sqm') {
            $w=$line['width']??null; $h=$line['height']??null;
            if(!is_numeric($w)||!is_numeric($h)||$w<=0||$h<=0||$w>10000||$h>10000) throw new InvalidArgumentException();
            $unit=(int)round($unit*max(($w*$h/10000), (float)($offer['minimum_area']??0)));
            $manual=true;
        } elseif ($offer['basis']!=='piece' || $match[1]!=='wallpaper') $manual=true;
        if($unit<1 || $unit>1000000000) throw new InvalidArgumentException();
        $cart[]=[$unit,$q,$rr];
    }
    $discount=$sheets*366>=60000?20:($sheets*366>=30000?10:0);
    $sum=0;
    foreach($cart as [$unit,$qty,$rr])$sum+=intdiv($unit*(100-($rr?$discount:0))+50,100)*$qty;
    $known=count($lines)===count($cart);
    $eligible=$known && !$manual && $fulfillment==='pickup' && $sum>0;
    return ['goods_kop'=>$known?$sum:null,'discount'=>$known?$discount:null,
        'route'=>$eligible?'standard':'manager','payment_enabled'=>false];
}
