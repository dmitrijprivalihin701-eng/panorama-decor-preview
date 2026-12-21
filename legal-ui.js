(() => {
  'use strict';
  const KEY='panorama-cookie-choice-v1', VIEWS='panorama-product-views-v1', VERSION='2026-12-21-draft', TTL=180*864e5;
  window.PANORAMA_LEGAL_DRAFT=true;
  window.PANORAMA_CONSENT_VERSION=VERSION;
  let choice=null;
  try { const x=JSON.parse(localStorage.getItem(KEY)||'null'); if(x?.version===VERSION && typeof x.optional==='boolean' && Date.now()-x.time<TTL && Date.now()>=x.time) choice=x; } catch {}
  window.panoramaCookiePreferences={optionalAllowed:()=>choice?.optional===true};
  function syncMap(){
    for(const frame of document.querySelectorAll('iframe[data-optional-map]')){
      const allowed=choice?.optional===true;
      if(allowed){ if(!frame.getAttribute('src')) frame.src=frame.dataset.optionalMap; }
      else { if(frame.getAttribute('src')) frame.removeAttribute('src'); }
      frame.hidden=!allowed;
      const placeholder=frame.previousElementSibling;
      if(placeholder?.classList.contains('pd-map-placeholder'))placeholder.hidden=allowed;
    }
  }
  function save(optional){
    choice={version:VERSION,optional,time:Date.now()};
    try {localStorage.setItem(KEY,JSON.stringify(choice)); if(!optional)localStorage.removeItem(VIEWS);}catch{}
    banner.hidden=true; syncMap();
  }
  if(choice?.optional!==true)try{localStorage.removeItem(VIEWS)}catch{}
  const banner=document.createElement('section');
  banner.className='pd-cookie-banner';banner.setAttribute('aria-label','Настройки использования cookie');
  banner.innerHTML='<div><strong>Файлы cookie и локальное хранилище</strong><p>Корзина, избранное и выбор настроек работают без дополнительных разрешений. Дополнительно можно разрешить карту Яндекса и локальную историю просмотров. <a href="cookies.html">Подробнее</a></p></div><div class="pd-cookie-actions"><button type="button" class="pd-btn" data-pd-action="deny">Только необходимые</button><button type="button" class="pd-btn pd-primary" data-pd-action="allow">Разрешить дополнительные</button></div>';
  banner.hidden=!!choice;
  document.body.append(banner);
  banner.addEventListener('click',e=>{const b=e.target.closest('[data-pd-action]');if(b)save(b.dataset.pdAction==='allow')});
  document.addEventListener('click',e=>{if(e.target.closest('[data-cookie-settings]')){banner.hidden=false;banner.querySelector('button').focus()}});
  document.addEventListener('submit',e=>{if(e.target.id!=='wallpaper-repeat-request-form')return;if(window.PANORAMA_LEGAL_DRAFT){e.preventDefault();e.stopImmediatePropagation();const note=document.getElementById('pd-repeat-note');if(note)note.textContent='Демонстрационная заявка проверена — данные не отправлены.';}},true);
  syncMap();
})();