<?php
declare(strict_types=1);
require __DIR__.'/quote.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors','0');
function finish(int $status,array $body=[]): never {
    http_response_code($status);
    echo json_encode($body,JSON_THROW_ON_ERROR);
    exit;
}
if (($_SERVER['REQUEST_METHOD']??'')!=='POST') finish(405);
if (!getenv('PANORAMA_DSN') || !getenv('PANORAMA_ORIGIN') || !getenv('PANORAMA_USER') || getenv('PANORAMA_PASSWORD') === false) finish(503);
if (($_SERVER['HTTP_ORIGIN']??'')!==getenv('PANORAMA_ORIGIN')) finish(403);
if (($_SERVER['CONTENT_LENGTH']??0)>180000) finish(413);
try {
    $id=$_POST['request_id']??'';
    $payload=[];
    foreach(['name','phone','method','address','request','comment','question','details','fulfillment','services'] as $key){
        $value=$_POST[$key]??'';
        if(!is_string($value)||strlen($value)>($key==='details'?64000:2000))throw new InvalidArgumentException();
        $payload[$key]=trim($value);
    }
    if(!is_string($id)||!preg_match('/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/D',$id) ||
        !$payload['name'] || !$payload['request'] || !preg_match('/^\+?[\d ()-]+$/D',$payload['phone']) ||
        !preg_match('/^\d{10,15}$/D',preg_replace('/\D/','',$payload['phone'])) ||
        !in_array($payload['method'],['Звонок','Почта','Telegram','MAX'],true) ||
        ($payload['method']==='Почта' && !filter_var($payload['address'],FILTER_VALIDATE_EMAIL)) ||
        ($payload['method']==='Telegram'&&!$payload['address']) ||
        ($payload['request']==='вопрос дизайнеру'&&!$payload['question']))throw new InvalidArgumentException();
    $lines=json_decode($_POST['lines']??'[]',true,8,JSON_THROW_ON_ERROR);
    if(!is_array($lines)||(!$lines && $payload['request']==='заказ из корзины'))throw new InvalidArgumentException();
    $db=new PDO(getenv('PANORAMA_DSN'),getenv('PANORAMA_USER'),getenv('PANORAMA_PASSWORD'),
        [PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->beginTransaction();
    $get=$db->prepare('SELECT * FROM offers WHERE item_key=? AND variant=? FOR UPDATE');
    $estimate=$lines?quote($lines,function($key,$variant)use($get){
        $get->execute([$key,$variant]); return $get->fetch(PDO::FETCH_ASSOC);
    },$payload['fulfillment']):['route'=>'manager','payment_enabled'=>false];
    $payload['lines']=array_map(fn($line)=>array_intersect_key($line,array_flip(
        ['sku','quantity','href','width','height','texture','options','color','accessoryId'])),$lines);
    if($lines) unset($payload['details']);
    $insert=$db->prepare('INSERT INTO applications(request_id,payload,estimate) VALUES(?,?,?)');
    $insert->execute([$id,json_encode($payload,JSON_THROW_ON_ERROR),json_encode($estimate,JSON_THROW_ON_ERROR)]);
    $db->commit();
    finish(201,['accepted'=>true,'id'=>$id]);
} catch(InvalidArgumentException|JsonException|TypeError $e){finish(422);}
catch(DomainException $e){finish(409,['reason'=>'stock']);}
catch(PDOException $e){finish(($e->errorInfo[1]??null)===1062?409:503);}
catch(Throwable $e){finish(503);}
