/* ПИМС — телефон: стрелки и точки под горизонтальными лентами карточек */
(function(){
  var SEL=[['#mkp'],['#hmRent'],['.by-cn-tr'],['.rvq-t','.rvq-c']];
  var chev=function(d){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>'};
  function setup(track,isel){
    if(!track||track.dataset.mnav)return;track.dataset.mnav='1';
    var items=[].slice.call(isel?track.querySelectorAll(isel):track.children);if(items.length<2)return;
    var nav=document.createElement('div');nav.className='mcar-nav';
    nav.innerHTML='<button type="button" class="mcar-b mcar-p" aria-label="Назад">'+chev(-1)+'</button><div class="mcar-d"></div><button type="button" class="mcar-b mcar-n" aria-label="Вперёд">'+chev(1)+'</button>';
    var dw=nav.querySelector('.mcar-d'),prev=nav.querySelector('.mcar-p'),next=nav.querySelector('.mcar-n');
    items.forEach(function(_,i){var d=document.createElement('i');d.onclick=function(){go(i)};dw.appendChild(d)});
    track.parentNode.insertBefore(nav,track.nextSibling);
    function pad(){return parseFloat(getComputedStyle(track).scrollPaddingLeft)||parseFloat(getComputedStyle(track).paddingLeft)||0}
    function cur(){var t=track.getBoundingClientRect().left+pad(),b=0,bd=1e9;items.forEach(function(it,i){var d=Math.abs(it.getBoundingClientRect().left-t);if(d<bd){bd=d;b=i}});
      if(track.scrollLeft+track.clientWidth>=track.scrollWidth-4)b=items.length-1;return b}
    function go(i){i=Math.max(0,Math.min(items.length-1,i));var x=track.scrollLeft+items[i].getBoundingClientRect().left-track.getBoundingClientRect().left-pad();track.scrollTo({left:Math.max(0,x),behavior:'smooth'})}
    function upd(){var c=cur();[].forEach.call(dw.children,function(d,i){d.className=i===c?'on':''});prev.disabled=c===0;next.disabled=c===items.length-1}
    prev.onclick=function(){go(cur()-1)};next.onclick=function(){go(cur()+1)};
    var r;track.addEventListener('scroll',function(){cancelAnimationFrame(r);r=requestAnimationFrame(upd)},{passive:true});
    addEventListener('resize',upd);upd();
  }
  function init(){SEL.forEach(function(s){setup(document.querySelector(s[0]),s[1])})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* кнопка «Менеджер на связи»: открывает окошко со всеми способами связи */
(function(){
  function init(){
    var fab=document.getElementById('fab');if(!fab||fab.dataset.pop)return;fab.dataset.pop='1';
    var b=fab.querySelector('i b');if(b)b.innerHTML='<svg><use href="#i-chat"/></svg>';
    var TG=fab.getAttribute('href')||'https://t.me/marina_pims';
    var pop=document.createElement('div');pop.className='fab-pop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Связаться с менеджером');
    pop.innerHTML='<div class="fp-h"><img src="media/av-marina.jpg" alt=""><span><b>Марина</b><small>менеджер ПИМС · ежедневно, 10:00–20:00</small></span><button type="button" class="fp-x" aria-label="Закрыть">×</button></div>'+
      '<a class="fp-b fp-tg" href="'+TG+'" target="_blank" rel="noopener"><svg><use href="#i-tg"/></svg>Telegram</a>'+
      '<div class="fp-r"><a class="fp-b" href="#" data-wa><svg><use href="#i-wa"/></svg>WhatsApp</a><a class="fp-b" href="#" data-max><svg><use href="#i-max"/></svg>MAX</a></div>'+
      '<a class="fp-b" href="tel:+79811707828"><svg><use href="#i-phone"/></svg>+7 981 170-78-28</a>'+
      '<button type="button" class="fp-l" data-call>Заказать обратный звонок</button>';
    document.body.appendChild(pop);
    function show(v){pop.hidden=!v;fab.classList.toggle('fab-on',v);fab.setAttribute('aria-expanded',v?'true':'false')}
    fab.addEventListener('click',function(e){e.preventDefault();show(pop.hidden)});
    pop.querySelector('.fp-x').addEventListener('click',function(){show(false)});
    pop.addEventListener('click',function(e){if(e.target.closest('a,[data-call]'))setTimeout(function(){show(false)},0)});
    document.addEventListener('click',function(e){if(!pop.hidden&&!pop.contains(e.target)&&!fab.contains(e.target))show(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')show(false)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* заголовок обложки на телефоне: «Главное для / врача‑косметолога / в одном месте» */
(function(){
  var mq=window.matchMedia('(max-width:760px)');
  function fix(){var o=document.getElementById('offer');if(!o)return;
    [].forEach.call(o.querySelectorAll('.hw'),function(h){if(h.dataset.mfix)return;var t=h.textContent;
      if(/^для\u00a0врача-косметолога$/.test(t)){h.dataset.mfix='1';h.innerHTML='для <span class="m-nw">врача\u2011косметолога</span>'}})}
  function init(){var o=document.getElementById('offer');if(!o)return;fix();new MutationObserver(fix).observe(o,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* описания аппаратов в шагах на телефоне — короче: без «лица и тела» */
(function(){
  var mq=window.matchMedia('(max-width:1000px)');
  function fix(){if(!mq.matches)return;[].forEach.call(document.querySelectorAll('.dvs-nm span'),function(s){var t=s.textContent,n=t.replace(/[\s\u00a0]+лица[\s\u00a0]+и[\s\u00a0]+тела$/,'');if(n!==t)s.textContent=n})}
  function init(){fix();var b=document.querySelector('.dvs-nm');if(b)new MutationObserver(fix).observe(b,{childList:true,subtree:true,characterData:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* планшет: карта в контактах занимает место над адресом */
(function(){
  function fit(){var c=document.querySelector('.ct2-ph'),a=c&&c.querySelector('.ct2-adr');if(!a)return;c.style.setProperty('--adr-h',(a.offsetHeight+8)+'px')}
  function init(){fit();addEventListener('resize',fit);if(window.ResizeObserver){var a=document.querySelector('.ct2-adr');if(a)new ResizeObserver(fit).observe(a)}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
