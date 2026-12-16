/* ===== Мастер-классы: расписание ===== */
(function(){
var SPX={ponomareva:["Екатерина Пономарёва","Косметолог, дерматовенеролог"],kolke:["Алёна Кольке","Пластический хирург, косметолог"],kuzovleva:["Анна Кузовлева","Пластический хирург"],anganova:["Оюна Анганова","Приглашённый спикер"],abaev:["Заза Абаев","Косметолог, челюстно-лицевой хирург"],svyatogor:["Алексей Святогор","Дерматовенеролог, косметолог"],kodyakov:["Алексей Кодяков","Косметолог, хирург"],boyko:["Наталья Бойко","Дерматовенеролог, косметолог"]};
var AV={kolke:"av2-kolke",ponomareva:"av2-pono",kodyakov:"av2-kodyakov",svyatogor:"av2-svyatogor",boyko:"av2-boyko",abaev:"av2-abaev"};
var COV={inmode:["RF-лифтинг и IPL","mkc2-inmode"],vol:["Монополярный RF","mkc2-vol"],smas:["SMAS-лифтинг","mkc2-smas"],inj:["Препараты","mkc2-inj"],thr:["Нити","mkc2-thr"],hand:["Постановка руки","mkc2-hand"]};
var CAT=[["all","Все"],["inmode","InMode"],["smas","SMAS-лифтинг"],["vol","Volnewmer"],["inj","Инъекции и нити"]];
var WD={"пн":"понедельник","вт":"вторник","ср":"среда","чт":"четверг","пт":"пятница","сб":"суббота","вс":"воскресенье"};
var MG={10:"октября",11:"ноября",12:"декабря"};
/* данные расписания — общие с главной (MKL в glavnaya.src.html): прошедшие и ближайшие там же посчитаны по настоящей дате (MKTODAY) */
var L=MKL,TODAY=MKTODAY;
var st2={c:"all",s:"up",all:false},MQP=matchMedia("(max-width:760px)"),MQL=matchMedia("(min-width:1001px) and (max-width:1439px)");
function lim(){return MQP.matches?4:MQL.matches?6:8}   /* на телефоне 4 и «Показать ещё» (Артур, 9 дек.); пересчёт при смене ширины */
function list(){return L.filter(function(x){return (st2.s==="past")===x.past&&(st2.c==="all"||x.cat===st2.c)}).sort(function(a,b){return st2.s==="past"?b.dt-a.dt:a.dt-b.dt})}
function ini(n){return n.split(" ").map(function(w){return w[0]}).join("").slice(0,2)}
/* карточка: «Подробнее» — ссылка мастер-класса (#адрес, data-mk-slug → mkHrefs; окно открывает data-mkd сразу); прошедший — без записи, вместо даты «Прошёл» */
function card(x){var cv=COV[x.cv],s=SPX[x.sp],av=AV[x.sp],dm=x.d+" "+MGN[x.m-1];
  var tags=x.tag?'<span class="pims-chip">'+x.tag+'</span>':(/^Под закупку/.test(x.f)?'<span class="pims-chip" title="Участие без оплаты — при закупке у ПИМС, условия в карточке">'+x.f+'</span>':'');
  var ac=x.past?'<a class="pims-btn pims-btn_size_md pims-btn_color_dark" href="'+tg("Здравствуйте! Хочу на следующий мастер-класс «"+x.t+"». Напишите, когда будет дата.")+'" target="_blank" rel="noopener">Напомнить о&nbsp;дате</a>'
    :'<a class="pims-btn pims-btn_size_md pims-btn_color_red" href="'+tg("Здравствуйте! Хочу записаться на мастер-класс «"+x.t+"» "+dm+".")+'" target="_blank" rel="noopener">Записаться</a><a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#schedule" data-mk-slug="'+x.t+'|'+x.d+'|'+x.m+'" data-mkd="'+x.d+'" data-mkmo="'+x.m+'">Подробнее</a>';
  var date=x.past?'<span class="pims-mk-card__date pims-mk-card__date_past"><span class="pims-mk-card__weekday">Прошёл</span></span>':'<span class="pims-mk-card__date"><b class="pims-mk-card__day">'+x.d+'.'+x.m+'</b><span class="pims-mk-card__weekday">'+x.w+'</span></span>';
  return '<article class="pims-mk-card">'+
   '<div class="pims-mk-card__media"><img class="pims-mk-card__photo" src="media/'+cv[1]+'.jpg" alt="'+x.t+'" loading="lazy">'+(tags?'<span class="pims-mk-card__tags">'+tags+'</span>':'')+date+'</div>'+
   '<div class="pims-mk-card__body"><h3 class="pims-mk-card__title pims-text-h3">'+nwh(x.t)+'</h3><p class="pims-mk-card__text pims-text-card">'+nwh(x.p)+'</p>'+
   '<div class="pims-mk-card__speaker pims-person pims-person_size_sm"><span class="pims-person__avatar">'+(av?'<img class="pims-person__photo" src="media/'+av+'.jpg" alt="'+s[0]+'" loading="lazy">':'<span class="pims-person__initials">'+ini(s[0])+'</span>')+'</span><span class="pims-person__text"><b class="pims-person__name">'+s[0]+'</b><span class="pims-person__role">'+s[1]+'</span></span></div>'+
   '<div class="pims-mk-card__actions">'+ac+'</div></div></article>'}
function plural(n,f){var a=n%10,b=n%100;return f[a===1&&b!==11?0:a>=2&&a<=4&&(b<10||b>=20)?1:2]}
function count(n){return n+"\u00a0"+(st2.s==="past"?plural(n,["прошедший","прошедших","прошедших"]):plural(n,["мастер\u2011класс","мастер\u2011класса","мастер\u2011классов"]))}
/* anim — карточки появляются плавно (смена темы или «Ближайшие / Прошедшие»). Ближайших нет совсем — карточка «Новые даты скоро» (шаблон #schSoon), фильтр по темам скрыт */
function draw(anim){var a=list(),g=$("#schG"),n=st2.all?a.length:Math.min(lim(),a.length),none=st2.s==="up"&&!MKUP.length;
  g.innerHTML=none?$("#schSoon").innerHTML:a.length?a.slice(0,n).map(card).join(""):'<p class="pims-mk-schedule__empty pims-text-body">В этом месяце мастер‑классов по&nbsp;теме нет&nbsp;— напишите менеджеру, подскажем ближайшую дату.</p>';
  mkHrefs(g);$("#schF").hidden=none;
  var mb=$("#schMore");mb.parentNode.hidden=a.length<=n;mb.textContent="Показать ещё "+(a.length-n);
  $("#schF").innerHTML=CAT.map(function(c){var k=L.filter(function(x){return (st2.s==="past")===x.past&&(c[0]==="all"||x.cat===c[0])}).length,on=c[0]===st2.c;return '<button class="pims-tabs__tab'+(on?' pims-tabs__tab_selected':'')+'" type="button" aria-pressed="'+on+'" data-c="'+c[0]+'">'+c[1]+'<span class="pims-tabs__count">'+k+'</span></button>'}).join("");
  $("#schN").textContent=count(a.length);$("#schSl").textContent=st2.s==="past"?"Прошедшие":"Ближайшие";
  $$("#schSm [data-s]").forEach(function(b){var on=b.dataset.s===st2.s;b.classList.toggle("pims-mk-schedule__option_selected",on);b.setAttribute("aria-checked",on)});
  if(anim){g.classList.remove("pims-mk-schedule__grid_swap");void g.offsetWidth;g.classList.add("pims-mk-schedule__grid_swap")}}
(function(){var f=$("#schF"),m=function(){f.classList.toggle("pims-tabs_more",f.scrollWidth-f.clientWidth-f.scrollLeft>1)};f.addEventListener("scroll",m,{passive:true});if(window.ResizeObserver)new ResizeObserver(m).observe(f);new MutationObserver(m).observe(f,{childList:true})})();   /* темы: край ряда гаснет, пока справа есть ещё */
$("#schF").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st2.c=b.dataset.c;st2.all=false;draw(true)});
/* «Ближайшие ▾»: маленькое меню из двух пунктов; Esc и щелчок мимо закрывают */
(function(){var wb=$("#schS"),wm=$("#schSm"),ww=wb.parentNode;
 var opts=[].slice.call(wm.querySelectorAll("[data-s]"));
 function wset(o){wm.hidden=!o;wb.setAttribute("aria-expanded",o);ww.classList.toggle("pims-mk-schedule__when_open",o);if(o)(wm.querySelector("[aria-checked=true]")||opts[0]).focus()}
 wb.addEventListener("click",function(e){e.stopPropagation();wset(wm.hidden)});
 wb.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();wset(true)}});
 wm.addEventListener("keydown",function(e){var i=opts.indexOf(document.activeElement);if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();opts[(i+(e.key==="ArrowDown"?1:opts.length-1))%opts.length].focus()}else if(e.key==="Home"){e.preventDefault();opts[0].focus()}else if(e.key==="End"){e.preventDefault();opts[opts.length-1].focus()}});
 ww.addEventListener("focusout",function(e){if(!wm.hidden&&!(e.relatedTarget&&ww.contains(e.relatedTarget)))wset(false)});
 wm.addEventListener("click",function(e){var b=e.target.closest("[data-s]");if(!b)return;wset(false);wb.focus();if(b.dataset.s===st2.s)return;st2.s=b.dataset.s;st2.all=false;draw(true)});
 document.addEventListener("click",function(e){if(!wm.hidden&&!ww.contains(e.target))wset(false)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!wm.hidden){wset(false);wb.focus()}})})();
$("#schMore").addEventListener("click",function(){st2.all=true;draw()});
[MQP,MQL].forEach(function(m){if(m.addEventListener)m.addEventListener("change",function(){draw()})});
draw();
/* обложка: плитка «Ближайший» (компьютер, планшеты) и плашка на видео (телефон) — первый предстоящий мастер-класс из расписания: название, дата, картинка (прототип: тест длинного названия — html.mknxl) */
(function(){var cs=[].slice.call(document.querySelectorAll("[data-mk-next]"));if(!cs.length)return;
var CUT={inmode:"dv-inmode3.webp",vol:"dv-vol2.webp",smas:"dv-uf3.webp"};
/* ближайших нет — запасной вид из разметки: название — data-mk-soon, подпись — [data-mk-next-soon] вместо [data-mk-next-when], ссылка — к расписанию («Новые даты скоро»); есть — ссылка мастер-класса (#адрес) */
function r(){var n=MKUP[0];
 if(n&&document.documentElement.classList.contains("mknxl"))n=MKUP.filter(function(x){return x.t.length>30})[0]||n;
 cs.forEach(function(c){var wn=c.querySelector("[data-mk-next-when]"),sn=c.querySelector("[data-mk-next-soon]"),tt=c.querySelector("[data-mk-next-title]");if(wn)wn.hidden=!n;if(sn)sn.hidden=!!n;
  if(!n){tt.textContent=tt.getAttribute("data-mk-soon");c.removeAttribute("data-d");c.removeAttribute("data-m");c.removeAttribute("data-mk-slug");c.setAttribute("href","#schedule");return}
  c.querySelector("[data-mk-next-date]").textContent=n.d+"\u00a0"+MGN[n.m-1];c.querySelector("[data-mk-next-title]").textContent=n.t;
  var im=c.querySelector("[data-mk-next-img]");if(im)im.src="media/"+(CUT[n.cv]||COV[n.cv][1]+".jpg");c.dataset.d=n.d;c.dataset.m=n.m;c.setAttribute("data-mk-slug",n.t+"|"+n.d+"|"+n.m);mkHrefs(c.parentNode)})}
r();cs.forEach(function(c){c.addEventListener("click",function(e){if(window.openProtoMK&&c.dataset.d){e.preventDefault();openProtoMK(+c.dataset.d,+c.dataset.m)}})});(function(){var n=MKUP[0],e=document.getElementById("mqCtaNext");if(n&&e)e.textContent="Ближайший — "+n.d+" "+MGN[n.m-1]+", "+WD[n.w]+": "+n.t})();new MutationObserver(r).observe(document.documentElement,{attributes:true,attributeFilter:["class"]})})();
window.MKD={L:L,TODAY:TODAY,WD:WD,MG:MG,COV:COV,SPX:SPX,AV:AV,tg:tg};
})();

/* панель прототипа: Esc и клик мимо — свернуть */
(function(){var p=document.getElementById("proto"),h=document.getElementById("protoH");if(!p||!h)return;
function close(){if(!p.classList.contains("min"))h.click()}
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
document.addEventListener("click",function(e){if(!p.contains(e.target))close()})})();

/* спикеры и FAQ (из прототипа) */
(function(){
var L=MKD.L,TODAY=MKD.TODAY,WD=MKD.WD;
/* спикеры: карточки в разметке; окно спикера берёт фото, имя, должность и скрытое __bio из карточки */
(function(){var sp=document.getElementById("mqSp"),M=document.getElementById("spModal");if(!sp||!M)return;document.body.appendChild(M);
 function openSp(c){var ph=c.querySelector(".pims-speaker-card__photo,.pims-mk-speakers__initials"),bio=c.querySelector(".pims-mk-speakers__bio");
  document.getElementById("spPic").innerHTML=!ph?"":ph.tagName==="IMG"?Object.assign(document.createElement("img"),{className:"pims-photo-modal__img pims-photo-modal__img_face",src:ph.src,alt:ph.alt}).outerHTML:ph.outerHTML;document.getElementById("spTitle").textContent=c.querySelector(".pims-speaker-card__name").textContent;
  document.getElementById("spRole").textContent=c.querySelector(".pims-speaker-card__role").textContent;
  var pl=document.createElement("span");pl.className="pims-mk-speakers__modal-plate";pl.setAttribute("aria-hidden","true");pl.innerHTML='<b class="pims-mk-speakers__modal-plate-name"></b><span class="pims-mk-speakers__modal-plate-role"></span>';pl.firstChild.textContent=c.querySelector(".pims-speaker-card__name").textContent;pl.lastChild.textContent=c.querySelector(".pims-speaker-card__role").textContent;document.getElementById("spPic").appendChild(pl);   /* на телефоне имя — плашкой на фото */
  var b=document.getElementById("spBio");b.innerHTML=bio?bio.outerHTML:"";if(b.firstChild)b.firstChild.hidden=false;
  window.pimsModal.open(M)}
 sp.addEventListener("click",function(e){var c=e.target.closest("[data-sp]");if(c&&!e.target.closest("[data-pims-ribbon-prev],[data-pims-ribbon-next]"))openSp(c)})})();

})();

/* после обучения: пузырь сообщения по ширине самой длинной строки — без пустоты справа у перенесённого текста */
(function(){var bs=[].slice.call(document.querySelectorAll(".pims-mk-after__bubble"));if(!bs.length)return;
 function fit(){bs.forEach(function(b){b.style.removeProperty("--pims-mk-after-bubble-w")});
  bs.forEach(function(b){var r=document.createRange();r.selectNodeContents(b);var mn=Infinity,mx=0;[].forEach.call(r.getClientRects(),function(x){if(x.width>0){mn=Math.min(mn,x.left);mx=Math.max(mx,x.right)}});
   if(mx>mn){var c=getComputedStyle(b);b.style.setProperty("--pims-mk-after-bubble-w",Math.ceil(mx-mn+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight))+1+"px")}})}
 var t;fit();addEventListener("resize",function(){clearTimeout(t);t=setTimeout(fit,100)});if(document.fonts)document.fonts.ready.then(fit)})();

/* абонемент: квадратики заполняются по очереди один раз, когда карточка на экране (на планшетах их нет) */
(function(){var q=document.querySelector("[data-mk-squares]");if(!q)return;var on=function(){q.classList.add("pims-mk-price__squares_filled")};
 if(!("IntersectionObserver" in window))return on();
 var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){on();io.disconnect()}},{threshold:.6});io.observe(q)})();

/* абонемент: карточка-кнопка открывает поп-ап */
(function(){var M=document.getElementById("abnModal");if(M)document.body.appendChild(M);})();   /* окно — из секции в body: секции с наложением задают свой слой */

/* форматы: вкладка переключает описание и фото (выбранную вкладку отмечает pims-ui.js); описания стоят в одной ячейке — высота карточки по самому длинному */
(function(){var r=document.getElementById("mqFx");if(!r)return;
 r.addEventListener("click",function(e){var t=e.target.closest("[role=tab][data-fx]");if(!t)return;var k=t.dataset.fx;
  [].forEach.call(r.querySelectorAll("[data-fx-pane]"),function(x){x.classList.toggle("pims-mk-formats__pane_off",x.dataset.fxPane!==k)});
  [].forEach.call(r.querySelectorAll("[data-fx-photo]"),function(x){x.classList.toggle("pims-mk-formats__photo_on",x.dataset.fxPhoto===k)})});})();


/* ===== окно мастер-класса — из согласованного прототипа ===== */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var TG="https://t.me/marina_pims";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function typo(){}
var st={mw:"tabs"};
var SP={
  ponomareva:{exp:"",n:"Екатерина Пономарёва",s:"Косметолог, дерматовенеролог",role:"Косметолог, лазеротерапевт, дерматовенеролог",rg:["Тренер по аппаратным методикам","Ведёт большую часть мастер-классов по InMode"],c:["Morpheus8","Lumecca","Ultraformer","Volnewmer"]},
  kolke:{n:"Алёна Кольке",s:"Пластический хирург",role:"Пластический хирург, косметолог",rg:["Ведёт интенсив по Volnewmer","RF-методики и фотоомоложение"],c:["Volnewmer","InMode"]},
  kuzovleva:{n:"Анна Кузовлева",s:"Пластический хирург",role:"Пластический хирург",rg:["Тренер по аппаратным методикам","Практика без страха на InMode"],c:["InMode","Постановка руки"]},
  bendlin:{exp:"16 лет",edu:"кандидат медицинских наук",n:"Илья Бендлин",s:"К. м. н., косметолог",role:"Косметолог, дерматовенеролог, автор техники BendLift",rg:["16 лет практики","Автор запатентованной техники BendLift","Курс по SMAS на трёх аппаратах"],c:["Ultraformer III","Ultraformer MPT","BeeLift"]},
  filatova:{exp:"27 лет",n:"Анна Филатова",s:"Косметолог",role:"Косметолог",rg:["27 лет практики"],c:["Ultraformer"]},
  anganova:{n:"Оюна Анганова",s:"Приглашённый спикер"},
  abaev:{n:"Заза Абаев",s:"Косметолог, челюстно-лицевой хирург"},
  svyatogor:{n:"Алексей Святогор",s:"Дерматовенеролог, косметолог"},
  kodyakov:{n:"Алексей Кодяков",s:"Косметолог, хирург"},
  boyko:{n:"Наталья Бойко",s:"Дерматовенеролог, косметолог"}
};
var INV=[["Алексей Святогор","Juvelook и Lenisna"],["Алексей Кодяков и Заза Абаев","нити Gruzdev Trend"],["Оюна Анганова","полимолочная кислота, пилинги"]];
function ini(n){return n.split(" ").map(function(x){return x[0]}).join("").slice(0,2)}
function spNames(list){return list.length>1?list.map(function(k){return SP[k].n.split(" ")[1]||SP[k].n}).join(", "):SP[list[0]].n}
function spSub(list){return list.length>1?"Ведут вместе":SP[list[0]].s}

var TYPES={
  inmode:{grp:"InMode",forw:"Для врачей, которые хотят начать работать на InMode или уже работают, но не уверены в параметрах. Уходите с поставленной рукой и протоколами, которые можно применять на следующий день.",
    learn:["как подбирать глубину и энергию под тип кожи и зону","как сочетать Morpheus8 и Lumecca и в каком порядке","как подготовить пациента и вести его после процедуры","что делать, если реакция пошла не по плану"],
    model:[["Lumecca","7 500 ₽"],["Morpheus8, лицо","23 000 ₽"],["Morpheus8, тело","26 000 ₽"]],nomodel:"10 000 ₽"},
  volint:{grp:"Volnewmer",forw:"Новый аппарат монополярного RF-лифтинга в парке ПИМС. Покажем, как начать работать на Volnewmer через аренду — без покупки аппарата. Интенсив — несколько встреч: теория, практика и индивидуальная постановка руки.",
    learn:["возможности аппарата и протоколы","результаты пациентов","экономику процедуры"],
    model:[["Работа спикера","5 000 ₽"],["Импульс, не менее 200","95 ₽"],["Электрод","800 ₽"]],nomodel:"10 000 ₽"},
  vol:{grp:"Volnewmer",forw:"Монополярный RF-лифтинг лица и тела на новом аппарате в парке ПИМС — от показаний и подбора пациента до работы на своей модели.",sample:true,
    learn:["показания, противопоказания и подбор пациента","протоколы для лица и тела","подбор импульсов и электродов","ведение пациента после процедуры"],
    model:[["Работа спикера","5 000 ₽"],["Импульс, не менее 200","95 ₽"],["Электрод","800 ₽"]],nomodel:"10 000 ₽"},
  smas:{grp:"SMAS",forw:"SMAS-лифтинг лица и тела на трёх аппаратах: Ultraformer III, Ultraformer MPT и BeeLift. Разберём, чем они отличаются и какой выбрать под задачу.",sample:true,
    learn:["показания, противопоказания и подбор пациента","насадки и глубина под зону","чем отличаются Ultraformer III, MPT и BeeLift","ведение пациента после процедуры"],
    model:[["Ultraformer III","5 000 ₽ + 25 ₽ за линию"],["Ultraformer MPT","5 000 ₽ + 40 ₽ за линию"],["BeeLift","5 000 ₽ + 14 ₽ за линию"]],nomodel:"10 000 ₽"},
  inj:{grp:"Инъекции",pre:true,forw:"Мастер-класс по препаратам: протоколы, сочетания и практика на моделях. Проходит под закупку препарата.",sample:true,
    learn:["показания и подбор пациента","техники введения","сочетание с аппаратными процедурами","ведение пациента после процедуры"],buy:"Под закупку препарата"},
  thr:{grp:"Нити",forw:"Нитевой лифтинг на нитях Gruzdev Trend и методика Triple face lift. Для врача участие — при закупке двух упаковок нитей GT.",sample:true,
    rows:[["Для врача","0 ₽<small>при закупке нитей</small>","Условие участия — закупка двух упаковок нитей Gruzdev Trend (GT)."],["Модель","нити GT + 6 000 ₽","Себестоимость нитей GT и 6 000 ₽ за расходники."],["Показательная модель","нити GT + 21 000 ₽","Себестоимость нитей GT, 6 000 ₽ за расходники и 15 000 ₽."],["Triple face lift для модели","170 000 ₽","Методика Triple face lift."]],
    learn:["выбор нитей под задачу","разметка и техника установки","сочетание с SMAS и RF","ведение пациента после процедуры"],buy:"При покупке двух упаковок нитей Gruzdev Trend обучение — в подарок"},
  ind:{grp:"Volnewmer",forw:"Один на один со спикером и вашей моделью — в спокойном темпе, без группы.",sample:true,
    learn:["разбор ваших задач и пациентов","подбор параметров под вашу модель","техника работы на всех зонах"],solo:"10 000 ₽ + 95 ₽ за импульс"}
};
var MK=[
  {d:3,m:"ноя",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["kolke"],type:"inmode",cat:"inmode"},
  {d:6,m:"ноя",w:"пт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",sp:["ponomareva"],type:"vol",cat:"vol"},
  {d:12,m:"ноя",w:"чт",t:"Полимолочная кислота и пилинг Exo-Clarity",p:"Коллагеностимуляция и пилинг с ПДРН и экзосомами",f:"Под закупку препарата",n:"Полимолочная кислота и пилинг Exo-Clarity System",sp:["anganova"],type:"inj",cat:"inj"},
  {d:13,m:"ноя",w:"пт",t:"Ultraformer III и BeeLift",p:"SMAS-лифтинг лица и тела",f:"Теория и практика",n:"SMAS-лифтинг: Ultraformer III и BeeLift",sp:["ponomareva"],type:"smas",cat:"smas"},
  {d:17,m:"ноя",w:"вт",t:"Нитевой лифтинг",p:"Нити Gruzdev Trend и методика Triple face lift",f:"Теория и практика",n:"Нитевой лифтинг: нити Gruzdev Trend и Triple face lift",sp:["abaev"],type:"thr",cat:"inj"},
  {d:19,m:"ноя",w:"чт",t:"Постановка руки на Volnewmer",p:"Индивидуальная постановка руки со спикером",f:"Постановка руки",n:"Индивидуальная постановка руки: Volnewmer",ps:"Монополярный RF-лифтинг — один на один со спикером",sp:["kolke"],type:"ind",cat:"vol"},
  {d:23,m:"ноя",w:"пн",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["ponomareva"],type:"inmode",cat:"inmode"},
  {d:30,m:"ноя",w:"пн",t:"Интенсив по Volnewmer",p:"Интенсив: протоколы, практика и экономика процедуры",f:"Интенсив",n:"Интенсив по Volnewmer",ps:"Протоколы, практика на моделях и экономика процедуры",sp:["kolke"],type:"volint",cat:"vol"},
  {d:4,m:"окт",w:"вс",t:"Постановка руки на Morpheus8 + Lumecca",p:"Индивидуальная постановка руки со спикером",f:"Постановка руки",n:"Индивидуальная постановка руки: Morpheus8 + Lumecca",ps:"Игольчатый RF-лифтинг и фотоомоложение — один на один со спикером",sp:["kuzovleva"],type:"indm",cat:"inmode"},
  {d:6,m:"окт",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["kolke"],type:"inmode",cat:"inmode"},
  {d:8,m:"окт",w:"чт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",sp:["ponomareva"],type:"vol",cat:"vol"},
  {d:12,m:"окт",w:"пн",t:"Juvelook и Lenisna",p:"Инъекционные коллагеностимуляторы",q:"описание уточнить",f:"Под закупку препарата",sp:["svyatogor"],type:"inj",cat:"inj"},
  {d:15,m:"окт",w:"чт",t:"Нити Gruzdev Trend",p:"Экспертный курс по нитевому лифтингу",f:"Теория и практика",n:"Экспертный курс по нитям Gruzdev Trend",sp:["kodyakov"],type:"gt",cat:"inj"},
  {d:22,m:"окт",w:"чт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",sp:["kolke"],type:"vol",cat:"vol"},
  {d:27,m:"окт",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["ponomareva"],type:"inmode",cat:"inmode"}
];
var MN={"окт":"10","ноя":"11"},WD={"пн":"понедельник","вт":"вторник","ср":"среда","чт":"четверг","пт":"пятница","сб":"суббота","вс":"воскресенье"};
var MF={"окт":"октября","ноя":"ноября"};
TYPES.indm=Object.assign({},TYPES.ind,{grp:"InMode",solo:"по запросу"});
TYPES.gt=Object.assign({},TYPES.thr,{forw:"Экспертный курс по нитям Gruzdev Trend. Проходит под закупку.",rows:null});
/* прошедшие — по настоящей дате (MKTODAY — начало сегодняшнего дня, как у расписания) */
var TODAY=MKTODAY;
MK.forEach(function(x,i){x.i=i;x.dt=new Date(2026,+MN[x.m]-1,x.d);x.past=x.dt<TODAY});
var UP=MK.filter(function(x){return !x.past}).sort(function(a,b){return a.dt-b.dt});
var PAST=MK.filter(function(x){return x.past}).sort(function(a,b){return b.dt-a.dt});


function tgIcons(root){$$('a.btn[href^="https://t.me"]',root||document).forEach(function(a){if(!a.querySelector("svg"))a.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true"><use href="#i-tg"/></svg>')})}
function tgText(x){return TG+"?text="+encodeURIComponent("Здравствуйте! Хочу записаться на мастер-класс «"+(x.n||x.t)+"» "+x.d+" "+MF[x.m]+".")}
function remText(x){return TG+"?text="+encodeURIComponent("Здравствуйте! Хочу на следующий мастер-класс «"+(x.n||x.t)+"». Напишите, пожалуйста, когда будет дата.")}

function tags(x){var h='<span class="pims-chip pims-chip_color_dark">'+x.f+'</span>';if(x.tag)h+='<span class="pims-chip pims-chip_color_lime">'+x.tag+'</span>';return h}

var SPIMG={ponomareva:"sp-pono",kolke:"sp-kolke",kodyakov:"sp-kod",svyatogor:"sp-svyat",boyko:"sp-boyko"};
var GAL={inmode:[["","Практика на Morpheus8","mkc2-inmode.jpg"],["","Теория со спикером","bt-theory.jpg"],["","Группа врачей","gl-group2.jpg"]],
 vol:[["","Практика на Volnewmer","mkc2-vol.jpg"],["","Теория со спикером","bt-theory.jpg"],["","Практика на модели","bt-practice2.jpg"],["","Практика на модели","st-learn.jpg"]],
 smas:[["","SMAS-лифтинг","mkc2-smas.jpg"],["","Теория со спикером","bt-theory.jpg"]],
 inj:[["","Препараты","mkc2-inj.jpg"],["","Теория со спикером","bt-theory.jpg"]],
 thr:[["","Нитевой лифтинг","mkc2-thr.jpg"],["","Теория со спикером","bt-theory.jpg"]],
 hand:[["","Постановка руки","mkc2-hand.jpg"],["","Практика на модели","mk-model.jpg"]]};
GAL.volint=GAL.vol;GAL.ind=GAL.vol;GAL.indm=GAL.inmode;GAL.gt=GAL.thr;
var MEDIA=GAL.inmode,mI=0;
function mediaGo(i){mI=(i+MEDIA.length)%MEDIA.length;var m=MEDIA[mI];var g=$("#mkL");$(".pims-item-window__photo",g).src="media/"+m[2];$(".pims-item-window__photo",g).alt=m[1];$(".pims-item-window__count",g).textContent=(mI+1)+" / "+MEDIA.length;$$(".pims-item-window__thumb",g).forEach(function(b,k){var on=k===mI;b.classList.toggle("pims-item-window__thumb_on",on);b.setAttribute("aria-pressed",on)})}
var WDF=WD,WDS={"пн":"пн","вт":"вт","ср":"ср","чт":"чт","пт":"пт","сб":"сб","вс":"вс"};
/* окно мастер-класса: каркас pims-modal, содержимое — блок pims-item-window; данные — MK, TYPES, GAL */
var M=document.createElement("div");M.className="pims-modal pims-modal_size_lg pims-item-window";M.id="mkModal";M.hidden=true;M.setAttribute("data-pims-modal","");
M.innerHTML='<div class="pims-modal__dialog pims-modal__dialog_actions_2 pims-item-window__dialog" role="dialog" aria-modal="true" aria-labelledby="mkTitle"><div class="pims-modal__actions"><span class="pims-chip pims-chip_color_dark" role="status" data-mk-share-done hidden>Ссылка скопирована</span><button class="pims-btn pims-btn_shape_round pims-btn_color_white" type="button" data-mk-share aria-label="Поделиться" title="Поделиться"><svg class="pims-icon pims-btn__icon" aria-hidden="true"><use href="#i-share"/></svg></button><button class="pims-modal__close pims-btn pims-btn_shape_round pims-btn_color_dark" type="button" data-pims-modal-close aria-label="Закрыть"><svg class="pims-icon pims-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>'+
 '<div class="pims-modal__body pims-modal__body_fade pims-item-window__body"><div class="pims-item-window__gallery" id="mkL" data-pims-gallery></div><div class="pims-item-window__content"><div class="pims-item-window__head" id="mkHd"></div><div class="pims-item-window__tabs" id="mkBd"></div></div></div>'+
 '<div class="pims-item-window__bar pims-inverse" id="mkAct"></div></div>';
document.body.appendChild(M);
function li(t){return '<li class="pims-item-window__item">'+t+'</li>'}
/* цена: сумма крупно, условие после неё — мелкой строкой под суммой */
function money(v){var m=String(v).replace(/<small>([\s\S]*?)<\/small>/," $1").match(/^(.*?₽)\s+(\S[\s\S]*)$/);return '<b class="pims-kv__value pims-item-window__price-value">'+(m?m[1]+'<span class="pims-item-window__price-extra">'+m[2]+'</span>':v)+'</b>'}
function kvrow(name,price,text,extra){return '<div class="pims-item-window__price"><div class="pims-kv"><span class="pims-kv__label pims-item-window__price-name">'+name+'</span>'+money(price)+'</div>'+(text?'<p class="pims-item-window__text pims-text-card">'+text+'</p>':'')+(extra||'')+'</div>'}
function openMK(i){
  var x=MK[i],T=TYPES[x.type];
  MEDIA=(GAL[x.cv]||GAL[x.type]||GAL.inmode);
  $("#mkL").innerHTML='<div class="pims-item-window__main"><img class="pims-item-window__photo" alt="" data-pims-gallery-photo>'+
    '<div class="pims-item-window__nav"'+(MEDIA.length<2?' hidden':'')+'><span class="pims-item-window__count"></span><button class="pims-btn pims-btn_shape_round pims-btn_color_soft" type="button" data-m="-1" data-pims-gallery-step="-1" aria-label="Предыдущее фото"><svg class="pims-icon pims-btn__icon" aria-hidden="true"><use href="#i-chev-l"/></svg></button><button class="pims-btn pims-btn_shape_round pims-btn_color_soft" type="button" data-m="1" data-pims-gallery-step="1" aria-label="Следующее фото"><svg class="pims-icon pims-btn__icon" aria-hidden="true"><use href="#i-chev-r"/></svg></button></div>'+
    '<div class="pims-item-window__thumbs"'+(MEDIA.length<2?' hidden':'')+'>'+MEDIA.map(function(m,k){return '<button class="pims-item-window__thumb" type="button" data-mi="'+k+'" data-pims-gallery-thumb aria-label="'+m[1]+'"><img class="pims-item-window__thumb-img" src="media/'+m[2]+'" alt=""></button>'}).join("")+'</div></div>';
  mediaGo(0);
  $("#mkHd").innerHTML='<div class="pims-item-window__tags">'+(x.past?'<span class="pims-chip pims-chip_color_grey">Прошёл</span>':'')+tags(x)+'</div><h2 class="pims-item-window__title pims-text-h3-lg" id="mkTitle">'+esc(x.n||x.t)+'</h2>'+
    '<p class="pims-item-window__lead pims-text-body">'+(x.lead||(T.pre?x.p+". "+T.forw:T.forw))+(x.q?'<span class="pm">'+x.q+'</span>':'')+'</p><p class="pims-item-window__date">'+x.d+'&nbsp;'+MF[x.m]+', '+WDS[x.w]+' · 10:00</p>';
  var pr;
  if(T.model){pr=kvrow("С&nbsp;вашей моделью","0&nbsp;₽","Модель платит только за&nbsp;свою процедуру:",'<div class="pims-item-window__subprices">'+T.model.map(function(r){return '<div class="pims-kv"><span class="pims-kv__label">'+r[0]+'</span>'+money(r[1])+'</div>'}).join("")+'</div>')+
    kvrow("Без модели",T.nomodel,'Слушаете теорию и&nbsp;смотрите, как коллеги работают со&nbsp;своими моделями.<span class="pm">можно ли руками?</span>')}
  else if(T.rows){pr=T.rows.map(function(r){return kvrow(r[0],r[1],r[2]||"")}).join("")}
  else if(T.solo){pr=kvrow("Постановка руки",T.solo,'Один на&nbsp;один со&nbsp;спикером и&nbsp;вашей моделью.<span class="pm">цену уточнить</span>')}
  else{pr=kvrow(x.f||"Под закупку","0&nbsp;₽",'Участие без оплаты&nbsp;— при закупке '+(/нит/.test(x.f)?'нитей':'препарата')+' у&nbsp;ПИМС. '+(/Под закупку/.test(T.buy)?'Объём закупки подскажет менеджер.':T.buy+'.')+'<span class="pm">условия по теме — уточнить</span>')}
  var prepay=x.past?'':kvrow("Предоплата при записи","5&nbsp;000&nbsp;₽",'Вносит врач, а&nbsp;не&nbsp;модель,&nbsp;— она бронирует за&nbsp;вами место на&nbsp;мастер‑классе. На&nbsp;следующий день менеджер свяжется и&nbsp;уточнит детали.<span class="pm">кто платит и куда засчитывается — уточнить</span>','<div class="pims-item-window__prepay"><button class="pims-btn pims-btn_size_md pims-btn_color_outline" type="button" data-call>Внести предоплату</button></div>');
  var note=T.model?'<p class="pims-item-window__note pims-text-card">Модель&nbsp;— ваш пациент или знакомый: на&nbsp;нём вы делаете процедуру под&nbsp;контролем спикера. У&nbsp;каждого врача на&nbsp;практике свой час и&nbsp;своя модель.</p>':'';
  var sec=function(h,c){return '<div class="pims-item-window__sec"><h3 class="pims-item-window__sec-title pims-text-eyebrow">'+h+'</h3>'+c+'</div>'};
  var dayH=T.solo?'<p class="pims-item-window__text pims-text-body">Время согласуете с&nbsp;менеджером. Спикер работает только с&nbsp;вами и&nbsp;вашей моделью&nbsp;— без группы, в&nbsp;спокойном темпе.<span class="pm">уточнить</span></p>':
    '<ol class="pims-item-window__timeline">'+[["10:00–13:00","Теория&nbsp;— все врачи вместе со&nbsp;спикером: технология, показания и&nbsp;противопоказания, параметры, разбор случаев."],["13:00","Кофе и&nbsp;лёгкий обед."],["13:30–21:00","Практика. У&nbsp;каждого врача свой час и&nbsp;своя модель, спикер рядом и&nbsp;подсказывает параметры и&nbsp;технику. Врачи без модели смотрят и&nbsp;задают вопросы."]].map(function(r){return '<li class="pims-item-window__step"><b class="pims-item-window__time">'+r[0]+'</b><span class="pims-text-card">'+r[1]+'</span></li>'}).join("")+'</ol>';
  var resH='<div class="pims-item-window__results"><div class="pims-item-window__result"><span class="pims-item-window__result-icon"><svg class="pims-icon" aria-hidden="true"><use href="#i-cert"/></svg></span><span><b class="pims-item-window__result-title">Сертификат ПИМС<span class="pm">уточнить</span></b><span class="pims-item-window__result-text pims-text-card">о&nbsp;прохождении мастер‑класса</span></span></div>'+
    '<div class="pims-item-window__result"><span class="pims-item-window__result-icon"><svg class="pims-icon" aria-hidden="true"><use href="#i-tg"/></svg></span><span><b class="pims-item-window__result-title">Чат&nbsp;со&nbsp;спикерами</b><span class="pims-item-window__result-text pims-text-card">вопросы спикерам после&nbsp;обучения</span></span></div></div>';
  var progH=sec("Что разберём"+(T.sample?'<span class="pm">пример</span>':''),'<ul class="pims-item-window__list pims-text-body">'+T.learn.map(function(t){return '<li class="pims-item-window__item pims-item-window__item_dash">'+t+'</li>'}).join("")+'</ul>')+sec("Что получите",resH);
  var stepsH='<ol class="pims-item-window__steps pims-text-body">'+li('Напишите менеджеру, на&nbsp;какой мастер‑класс и&nbsp;дату хотите.')+li('Скажите, придёте&nbsp;ли с&nbsp;моделью и&nbsp;на&nbsp;какую процедуру,&nbsp;— менеджер подберёт вам час на&nbsp;практике. Модель приходит к&nbsp;своему времени.<span class="pm">помогаете ли найти модель?</span>')+li('Внесите предоплату 5&nbsp;000&nbsp;₽&nbsp;— она забронирует за&nbsp;вами место.<span class="pm">с моделью тоже?</span> На&nbsp;следующий день менеджер свяжется и&nbsp;уточнит детали.')+'</ol>';
  var TB=[["prog","Программа",progH],["price","Стоимость",'<div class="pims-item-window__prices">'+pr+prepay+'</div>'+note],["day","Как проходит",sec(T.solo?"Как проходит":"Расписание дня",dayH)+sec("Что взять с&nbsp;собой",'<p class="pims-item-window__text pims-text-body">Медицинский костюм и&nbsp;сменную обувь.<span class="pm">уточнить</span></p>')],["rec","Как записаться",stepsH]];
  $("#mkBd").innerHTML='<div class="pims-tabs pims-tabs_track pims-item-window__tablist" role="tablist" aria-label="О мастер-классе" data-pims-tabs>'+TB.map(function(t,k){return '<button class="pims-tabs__tab'+(k===0?' pims-tabs__tab_selected':'')+'" type="button" role="tab" aria-selected="'+(k===0)+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'+
    TB.map(function(t,k){return '<div class="pims-item-window__pane" role="tabpanel" data-p="'+t[0]+'"'+(k===0?'':' hidden')+'>'+t[2]+'</div>'}).join("");
  $("#mkAct").innerHTML='<div class="pims-person pims-item-window__manager"><span class="pims-person__avatar"><img class="pims-person__photo" src="media/av-marina.jpg" alt=""></span><span class="pims-person__text"><b class="pims-person__name">Марина, менеджер ПИМС</b><span class="pims-person__role">'+(x.past?'напомнит, когда тема снова будет в&nbsp;расписании':'запишет вас на&nbsp;мастер‑класс')+'</span></span></div>'+
    '<div class="pims-item-window__actions">'+(x.past?'<a class="pims-btn pims-btn_color_red" href="'+remText(x)+'" target="_blank" rel="noopener">Напомнить о&nbsp;следующей дате</a>':'<a class="pims-btn pims-btn_color_red" href="'+tgText(x)+'" target="_blank" rel="noopener"><svg class="pims-icon pims-btn__icon" aria-hidden="true"><use href="#i-tg"/></svg>Записаться</a>'+
    '<button class="pims-btn pims-btn_color_ghost" type="button" data-call><span class="pims-item-window__prepay-long">Внести предоплату</span><span class="pims-item-window__prepay-short">Предоплата</span></button>')+'</div>';
  [].forEach.call($("#mkBd").querySelectorAll("[data-pims-tabs]"),function(t){t.addEventListener("click",function(e){var b=e.target.closest("[role=tab]");if(!b)return;[].forEach.call(t.children,function(x){var on=x===b;x.classList.toggle("pims-tabs__tab_selected",on);x.setAttribute("aria-selected",on)});$$("#mkBd .pims-item-window__pane").forEach(function(p){p.hidden=p.dataset.p!==b.dataset.t})})});
  if(window.pimsUI&&pimsUI.run)pimsUI.run(M);   /* вкладки построены заново: затухание у края ряда (pims-ui.js, tabs); галерея — свайп и пролистывание (gallery) */
  window.pimsModal.open(M);
  $(".pims-item-window__body",M).scrollTop=0;
  cur=x;var sh=$("[data-mk-share-done]",M);if(sh)sh.hidden=true;setUrl(slugOf(x));
}
/* ссылка мастер-класса (pimsUI.mkslug из pims-ui.js): страница с #адресом — окно этого мастер-класса открывается сразу (и при смене адреса);
   открыли окно — адрес страницы становится ссылкой мастер-класса, закрыли — без #. Адрес — из короткого названия t и даты, новый мастер-класс в MK получает ссылку сам */
var cur=null;
function slugOf(x){var U=window.pimsUI;return U&&U.mkslug?U.mkslug(x.t,x.d,+MN[x.m]):""}
function bySlug(h){var U=window.pimsUI;h=String(h||"").replace(/^#/,"");try{h=decodeURIComponent(h)}catch(e){}var dm=U&&U.mkslugDate?U.mkslugDate(h):null;if(!dm)return null;
  var a=MK.filter(function(x){return slugOf(x)===h});if(a.length)return a[0];
  a=MK.filter(function(x){return x.d===dm[0]&&+MN[x.m]===dm[1]});return a.length===1?a[0]:null}   /* название поменяли — старая ссылка находит мастер-класс по дате */
function setUrl(h){if(history.replaceState)history.replaceState(history.state,"",location.pathname+location.search+(h?"#"+h:""))}
function fromHash(){var x=bySlug(location.hash);if(x&&!(cur===x&&!M.hidden))openMK(x.i)}
new MutationObserver(function(){if(M.hidden&&bySlug(location.hash))setUrl("")}).observe(M,{attributes:true,attributeFilter:["hidden"]});
addEventListener("hashchange",fromHash);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fromHash);else fromHash();
/* «Поделиться»: на телефоне — системное меню «Отправить», на компьютере — ссылка в буфер и «Ссылка скопирована» (текст — в разметке окна) */
M.addEventListener("click",function(e){var b=e.target.closest("[data-mk-share]");if(!b||!cur)return;var url=location.origin+location.pathname+location.search+"#"+slugOf(cur),s=$("[data-mk-share-done]",M);
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:cur.n||cur.t,url:url}).catch(function(){});return}
  var done=function(){if(!s)return;s.hidden=false;clearTimeout(M.pimsShareT);M.pimsShareT=setTimeout(function(){s.hidden=true},2000)};
  var fb=function(){var a=document.createElement("textarea");a.value=url;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;pointer-events:none";M.appendChild(a);a.select();try{document.execCommand("copy")}catch(x){}a.remove();b.focus();done()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,fb);else fb()});
$("#mkL").addEventListener("click",function(e){var b=e.target.closest("[data-m]");if(b){mediaGo(mI+ +b.dataset.m);return}var t=e.target.closest("[data-mi]");if(t)mediaGo(+t.dataset.mi)});
/* карточка расписания дизайна → мастер-класс прототипа по дате */
var NM={10:"окт",11:"ноя"};
window.openProtoMK=function(d,m){var x=MK.filter(function(y){return y.d===d&&y.m===NM[m]})[0];if(x)openMK(x.i)};
})();

document.addEventListener("click",function(e){var b=e.target.closest("[data-mkd]");if(b){e.preventDefault();window.openProtoMK(+b.dataset.mkd,+b.dataset.mkmo)}});
