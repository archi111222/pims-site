/* ===== Аренда: каталог, прайс, заработок, подбор, шаги, вопросы ===== */
(function(){
/* Ultraformer MPT — из прототипа «Аренды»; фото пока Ultraformer III */
if(!DEVS.some(function(d){return d.n==="Ultraformer MPT"})){DEVS.push({n:"Ultraformer MPT",t:"SMAS-лифтинг нового поколения",m:{day:["от 35 ₽","за линию","посуточно — сверить"],hour:["от 35 ₽","за линию"]},
  rows:[["По линиям",[["До 2 000 линий","40 ₽ за линию"],["От 2 000 линий","35 ₽ за линию"]],"Чем больше линий, тем дешевле линия."]]});
  RCIMG.push("dv-ufmpt");DVZ.push([178,6])}
var MPT=DEVS.length-1;
var ORDER=[0,2,MPT,3,4,5];
function nm(k){return k===0?"InMode":DEVS[k].n}
var rcF="all",rcAll=false,rcPhone=window.matchMedia("(max-width:760px)");
function ks(f){return ORDER.filter(function(k){return f==="all"||DEVS[k].m[f]})}
function plA(n){var a=n%10,b=n%100;return a===1&&b!==11?"аппарат":a>=2&&a<=4&&(b<10||b>=20)?"аппарата":"аппаратов"}
/* каталог — сеткой; на телефоне 4 карточки и «Показать ещё»; счётчик «Все» — из каталога */
function rcRender(){var r=$("#hmRent");if(!r||!window.RCF)return;var a=ks(rcF),n=rcAll||!rcPhone.matches?a.length:Math.min(4,a.length);
  r.innerHTML=a.slice(0,n).map(function(k){return window.RCF(k).replace(/^<div class="pims-ribbon__item">([\s\S]*)<\/div>$/,"$1")}).join("");
  var mb=$("#rcMore");if(mb){mb.hidden=n>=a.length;mb.textContent="Показать ещё "+(a.length-n)}
  var N=ks("all").length;$$("[data-rc-n]").forEach(function(e){e.textContent=N});$$("[data-rc-note]").forEach(function(e){e.textContent=N+"\u00a0"+plA(N)});
  $$("[data-rc-lead]").forEach(function(p){p.hidden=p.dataset.rcLead!==rcF});
  $$("#rcF [data-f]").forEach(function(b){var on=b.dataset.f===rcF;b.classList.toggle("pims-tabs__tab_selected",on);b.setAttribute("aria-selected",on)});
  }
document.addEventListener("click",function(e){var b=e.target.closest("#rcF [data-f]");if(b){rcF=b.dataset.f;rcAll=false;rcRender()}});
(function(){var mb=$("#rcMore");if(mb)mb.addEventListener("click",function(){rcAll=true;rcRender()})})();
if(rcPhone.addEventListener)rcPhone.addEventListener("change",rcRender);
rcRender();

/* окно «Весь прайс»: вкладки по аппаратам, карточка аппарата из данных */
var prK=0;
function prKv(x){return '<div class="pims-kv"><span class="pims-kv__label">'+x[0]+'</span><b class="pims-kv__value">'+x[1]+'</b></div>'}
function prCard(k){var d=DEVS[k],box=document.createElement("div");box.innerHTML=$("#prTpl").innerHTML;
  $(".pims-ar-price__img",box).src="media/"+(k===0?"dv-inmode3":RCIMG[k])+".webp";
  $$("[data-pr-name]",box).forEach(function(e,i){e.textContent=(i?" ":"")+nm(k)});$("[data-pr-sub]",box).textContent=d.t;
  var gr=$("[data-pr-groups]",box);
  gr.innerHTML=d.rows.map(function(r){return '<div class="pims-ar-price__group"><p class="pims-ar-price__group-title pims-text-eyebrow">'+r[0]+'</p>'+r[1].map(prKv).join("")+(r[2]?'<p class="pims-ar-price__note pims-text-caption">'+r[2]+(r[3]?'<span class="pm">'+r[3]+'</span>':'')+'</p>':'')+'</div>'}).join("")+
    (d.tips?'<div class="pims-ar-price__group"><p class="pims-ar-price__group-title pims-text-eyebrow">'+gr.dataset.tipsTitle+'</p>'+d.tips.map(prKv).join("")+'</div>':'');
  $("[data-pr-rent]",box).href=tg("Здравствуйте! Хочу арендовать "+nm(k)+". Подскажите условия.");$("[data-pr-more]",box).dataset.dev=k;
  return box.innerHTML}
function prShow(i){prK=i;$$("#prTabs [data-pk]").forEach(function(b,n){var on=n===i;b.classList.toggle("pims-tabs__tab_selected",on);b.setAttribute("aria-selected",on)});$("#prBody").innerHTML=prCard(ORDER[i])}
function openPr(){$("#prTabs").innerHTML=ORDER.map(function(k,i){return '<button class="pims-tabs__tab" type="button" role="tab" aria-selected="false" data-pk="'+i+'">'+nm(k)+'</button>'}).join("");prShow(prK);
  window.pimsModal.open($("#prModal"))}
document.addEventListener("click",function(e){var b=e.target.closest("#prTabs [data-pk]");if(b)prShow(+b.dataset.pk);if(e.target.closest("#prModal [data-dev]"))$("#prModal").hidden=true});   /* окно аппарата открывается поверх — прайс просто прячем */
document.addEventListener("click",function(e){if(e.target.closest("[data-pr]")){e.preventDefault();openPr()}});
(function(){var M=$("#prModal");if(M)document.body.appendChild(M)})();   /* окно — из секции в body */

/* таблица заработка: строка открывает окно аппарата на вкладке «Заработок» */
var ERR=[{k:"m8",d:0,s:"InMode · посуточно в клинике"},{k:"lum",d:1,s:"InMode · посуточно в клинике"},{k:"uf",d:2,s:"посуточно в клинике · по линиям"},
  {n:"Morpheus8",d:0,s:"InMode · почасово в ПИМС",cost:7500+11000,cs:"час 7 500 ₽ + насадка 11 000 ₽",p:45000,q:"сколько пациентов успевают за час?"},
  {n:"Volnewmer",d:3,s:"почасово в ПИМС · за импульсы",cost:"от 85 ₽",cs:"за импульс",rev:"75 000 ₽",rs:"с 1 пациента, в среднем · при 2 пациентах",net:"от 50 900 ₽",ns:"с пациента",nq:"пересчитать на 1 пациента — сейчас при 2"},
  {n:"BeeLift",d:4,s:"почасово в ПИМС · за линии",cost:"14 ₽",cs:"за линию",rev:"—",rs:"зависит от вашей цены · в среднем",net:"от 30 000 ₽",ns:"с пациента"},
  {n:"Heleo 4",d:5,s:"в клинике на месяц",cost:"60 000 ₽",cs:"за месяц",rev:"4 000 ₽",rs:"за процедуру · 1 пациент в день",net:"60 000 ₽",ns:"",nq:"пересчитать на день — сейчас за месяц"}];
var EIMG={m8:"hp-m8",lum:"hp-lum"};
function nb(t){return t.split(" + ").map(function(x){return x.replace(/ /g,"\u00a0")}).join(" + ")}   /* «час 7 500 ₽ + насадка 11 000 ₽» переносится только целыми кусками */
function eCell(lb,b,sm,cls){if(sm)sm=sm.replace(/(\S)-(\S)/g,"$1‑$2");return '<span class="pims-ar-earn__cell'+(cls==="net"?' pims-ar-earn__cell_net':'')+'" role="cell"><span class="pims-ar-earn__label pims-text-caption">'+lb+'</span><b class="pims-ar-earn__value">'+b+'</b>'+(sm?'<span class="pims-ar-earn__hint pims-text-caption">'+sm+'</span>':'')+'</span>'}
function eRow(n,sub,d,img,c1,c2,c3,wait){return '<div class="pims-ribbon__item" role="none"><div class="pims-ar-earn__row'+(wait?' pims-ar-earn__row_wait':'')+'" role="row" tabindex="0" data-er="'+d+'"><span class="pims-ar-earn__device" role="cell"><span class="pims-ar-earn__thumb"><img class="pims-ar-earn__img" src="media/'+img+'.webp" alt="" loading="lazy"></span><span class="pims-ar-earn__name"><b class="pims-ar-earn__title">'+n+'<span class="pims-ar-earn__title-go">&#8288;<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true"><use href="#i-chev-r"/></svg></span></b><span class="pims-ar-earn__sub pims-text-caption">'+sub+'</span></span></span><span class="pims-ar-earn__go" aria-hidden="true"><span class="pims-btn pims-btn_shape_round pims-btn_color_soft"><svg class="pims-icon pims-btn__icon pims-ar-earn__go-icon"><use href="#i-chev-r"/></svg></span></span>'+c1+c2+c3+'</div></div>'}
var EL=$$("[data-er-label]").map(function(h){return h.dataset.erLabel||h.innerHTML});   /* подписи ячеек в карточках — из шапки таблицы */
function erRows(){var t=$("#erT");if(!t)return;
  t.innerHTML=ERR.map(function(r){var img=r.k&&EIMG[r.k]?EIMG[r.k]:RCIMG[r.d];
    if(r.k){var c=CALC[r.k],e=ex(r.k),cd=c.fix.map(function(f){return (/^Аренда/.test(f[0])?"аренда":f[0])+" "+fmt(f[1])+" ₽"});
      if(c.per)cd.push((r.k==="uf"?"линии ":"насадки ")+fmt(c.per[1]*c.pt)+" ₽");   /* условия расчёта («по 1 000 линий») — в «Выручке» (Артур, 9 дек.) */
      return eRow(c.n,r.s,r.d,img,eCell(EL[0],fmt(e.cost)+" ₽",nb(cd.join(" + "))),eCell(EL[1],fmt(e.rev)+" ₽",c.pt+" "+plP(c.pt)+" × "+fmt(c.p)+" ₽"+(r.k==="uf"?", по 1 000 линий":"")),eCell(EL[2],fmt(e.net)+" ₽","за день","net"))}
    if(r.p)return eRow(r.n,r.s,r.d,img,eCell(EL[0],fmt(r.cost)+" ₽",nb(r.cs)),eCell(EL[1],fmt(r.p)+" ₽","1 пациент × "+fmt(r.p)+" ₽"),eCell(EL[2],fmt(r.p-r.cost)+" ₽",'с пациента<span class="pm">'+r.q+'</span>',"net"));
    if(r.net)return eRow(r.n,r.s,r.d,img,eCell(EL[0],r.cost,r.cs),eCell(EL[1],r.rev,r.rs),eCell(EL[2],r.net,r.ns+(r.nq?'<span class="pm">'+r.nq+'</span>':''),"net"));
    return eRow(r.n,r.s,r.d,img,eCell(EL[0],r.cost,r.cs),eCell(EL[1],"ждём"),eCell(EL[2],"ждём",'<span class="pm">цена процедуры — у ПИМС</span>',"net"),1)}).join("")}
erRows();(function(){var rb=$("#erT").closest("[data-pims-ribbon]");if(rb)rb.dispatchEvent(new Event("pims-ribbon-change"))})();
function erOpen(r){openDev(+r.dataset.er);
  setTimeout(function(){var tb=document.querySelector('#dvBd [data-t="earn"]');if(tb)tb.click()},30)}
$("#erT").addEventListener("click",function(e){var r=e.target.closest("[data-er]");if(r)erOpen(r)});
$("#erT").addEventListener("keydown",function(e){var r=e.target.closest("[data-er]");if(r&&(e.key==="Enter"||e.key===" ")){e.preventDefault();erOpen(r)}});
/* гайд: цифры из тех же примеров */
$$("[data-guide]").forEach(function(e){e.textContent=fmt(ex(e.dataset.guide).net)+"\u00a0₽"});

/* подбор аппарата: три вопроса → готовое сообщение менеджеру. Шаги — шаблоны в разметке (#hours template); скрипт подставляет аппараты и выбор */
var mgS={f:"day",fc:false,w:-1,d:"",step:0};   /* ничего не выбрано, пока человек не нажмёт (Артур, 9 дек.) */
function mgDevK(f){return ks(f==="any"?"all":f)}
function qzT(sel){var t=$("#hours template"+sel);return t?t.innerHTML:""}
function qzTitle(sel){var e=document.createElement("div");e.innerHTML=qzT(sel);return e}
function qzDev(k){return '<button type="button" class="pims-ar-quiz__option" data-qa="2" data-qv="'+k+'"><span class="pims-ar-quiz__ic pims-ar-quiz__ic_photo" aria-hidden="true"><img class="pims-ar-quiz__ic-img" src="media/'+(k===0?"dv-inmode3":RCIMG[k])+'.webp" alt=""></span><span class="pims-ar-quiz__opt-text"><b class="pims-ar-quiz__opt-title">'+nm(k)+'</b></span><svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true"><use href="#i-chev-r"/></svg></button>'}
function qzText(sel){var e=qzTitle(sel);return e.textContent.trim()}
function qzWhen(){var e=qzTitle('[data-qz="1"][data-f="'+mgS.f+'"]').querySelector('[data-qv="'+mgS.w+'"] .pims-ar-quiz__opt-title');return e?e.textContent:""}
function qzDevName(){return mgS.d==="pick"||mgS.d===""?qzTitle('[data-qz="2"]').querySelector('[data-qv="pick"] .pims-ar-quiz__opt-title').textContent:nm(+mgS.d)}
function mgText(){var a=qzWhen().toLowerCase(),d=qzDevName(),pick=mgS.d==="pick"||mgS.d==="";
  if(mgS.f==="hour")return "Здравствуйте! Хочу поработать почасово в ПИМС — "+a+(pick?". Помогите подобрать аппарат и время.":", на "+d+". Какое время свободно?");
  if(mgS.f==="day")return "Здравствуйте! Нужен аппарат в клинику — "+a+(pick?". Помогите подобрать аппарат.":": "+d+". Свободен ли он?");
  return pick?"Здравствуйте! Хочу арендовать аппарат — "+a+". Помогите подобрать аппарат и формат.":"Здравствуйте! Хочу арендовать "+d+" — "+a+". Подскажите, когда он свободен и в каком формате удобнее."}
function qzRender(el){var s=mgS.step;
  el.innerHTML=s===0?qzT('[data-qz="0"]'):s===1?qzT('[data-qz="1"][data-f="'+mgS.f+'"]'):s===2?qzT('[data-qz="2"]'):qzT('[data-qz="3"]');
  if(s===2){var box=$("[data-qz-devs]",el);box.insertAdjacentHTML("afterbegin",mgDevK(mgS.f).map(qzDev).join(""))}
  var cur=s===0?(mgS.fc?mgS.f:""):s===1?String(mgS.w):s===2?String(mgS.d):"";
  $$("[data-qa]",el).forEach(function(x){x.classList.toggle("pims-ar-quiz__option_selected",x.dataset.qv===cur)});
  if(s===3){var lb=qzTitle('[data-qz="0"]').querySelector('[data-qv="'+mgS.f+'"]');
    $('[data-qz-val="f"]',el).innerHTML=lb?lb.dataset.qzLabel:"";$('[data-qz-val="w"]',el).textContent=qzWhen();$('[data-qz-val="d"]',el).textContent=qzDevName();
    $("[data-qz-send]",el).href=tg(mgText());var cl=$("[data-qz-call]",el);if(cl)cl.setAttribute("data-call-note","Ваш выбор: "+(lb?lb.dataset.qzLabel.replace(/&nbsp;/g,"\u00a0"):"")+" · "+qzWhen()+" · "+qzDevName())}}
/* мини-превью чата (компьютер и ноутбук): что уже подставлено в сообщение */
function qzPreview(){var p=$("[data-qz-preview]");if(!p)return;if(mgS.step===3){p.textContent=mgText();return}
  var lb=mgS.fc?qzTitle('[data-qz="0"]').querySelector('[data-qv="'+mgS.f+'"]'):null,t="Здравствуйте! Хочу арендовать аппарат.";
  if(lb)t+="\nФормат: "+lb.dataset.qzLabel.replace(/&nbsp;/g,"\u00a0");if(mgS.w>=0)t+="\nКогда: "+qzWhen();p.textContent=t}
function qzMs(el,name){var v=getComputedStyle(el).getPropertyValue(name).trim(),n=parseFloat(v)||0;return /ms$/.test(v)?n:n*1000}   /* время из токена: «.2s» или «340ms» */
function mg2(anim){var r=$("#hours [data-qz-step]");if(!r)return;qzPreview();if(!anim){qzRender(r);return}
  r.classList.add("pims-ar-quiz__step_out");
  setTimeout(function(){qzRender(r);void r.offsetWidth;r.classList.remove("pims-ar-quiz__step_out")},qzMs(r,"--pims-ar-quiz-swap"))}
mg2(false);
var qzBusy=false;
$("#hours").addEventListener("click",function(e){if(qzBusy)return;if(e.target.closest("[data-qb]")){mgS.step=Math.max(0,mgS.step-1);mg2(true);return}
  var b=e.target.closest("[data-qa]");if(!b)return;var i=+b.dataset.qa,v=b.dataset.qv,r=$("#hours [data-qz-step]");
  $$("[data-qa]",b.parentNode).forEach(function(x){x.classList.toggle("pims-ar-quiz__option_selected",x===b)});qzBusy=true;
  setTimeout(function(){if(i===0){if(v!==mgS.f){mgS.w=-1;mgS.d=""}mgS.f=v;mgS.fc=true;mgS.step=1}else if(i===1){mgS.w=+v;mgS.step=2}else{mgS.d=v;mgS.step=3}mg2(true);setTimeout(function(){qzBusy=false},qzMs(r,"--pims-ar-quiz-swap")*2)},qzMs(r,"--pims-ar-quiz-pick"))});

/* как проходит аренда: вкладка показывает свои фото, шаги и кнопку (всё в разметке) */
document.addEventListener("click",function(e){var b=e.target.closest("#hwT [data-hw]");if(!b)return;var f=b.dataset.hw;
  $$("#hwT [data-hw]").forEach(function(x){var on=x===b;x.classList.toggle("pims-tabs__tab_selected",on);x.setAttribute("aria-selected",on)});
  $$("#how [data-hw-pane]").forEach(function(p){p.hidden=p.dataset.hwPane!==f})});

/* закреплённая кнопка «Выбрать аппарат» */
(function(){var b=document.getElementById("mqStk");if(!b||!("IntersectionObserver" in window))return;
 var vis={},ids=["arhero","rent","quiz","guide","contacts"];
 function upd(){b.classList.toggle("pims-page-stick_on",!ids.some(function(k){var el=document.getElementById(k);return vis[k]&&el&&el.style.visibility!=="hidden"}))}
 window.addEventListener("scroll",function(){requestAnimationFrame(upd)},{passive:true});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});upd()},{threshold:0,rootMargin:"0px 0px -10% 0px"});
 ids.forEach(function(k){var el=document.getElementById(k);if(el)io.observe(el)})})();
/* квиз: высота шагов = самый длинный шаг, чтобы панель не прыгала (на телефоне — по шагу: иначе пустота под вариантами) */
(function(){function fit(){var bx=document.getElementById("hours");if(!bx)return;if(matchMedia("(max-width:760px)").matches){bx.style.removeProperty("--pims-ar-quiz-h");return}var st=bx.querySelector("[data-qz-step]"),c=st.cloneNode(false);c.style.cssText="position:absolute;visibility:hidden;left:-9999px;top:0;width:"+st.getBoundingClientRect().width+"px";bx.appendChild(c);
 var keep=JSON.stringify(mgS),mx=0;
 ["day","hour","any"].forEach(function(f){for(var s=0;s<4;s++){mgS.f=f;mgS.step=s;mgS.w=0;mgS.d="pick";mgS.fc=true;qzRender(c);mx=Math.max(mx,c.getBoundingClientRect().height)}});
 var o=JSON.parse(keep);for(var k in o)mgS[k]=o[k];c.remove();var p=getComputedStyle(bx);bx.style.setProperty("--pims-ar-quiz-h",Math.ceil(mx+parseFloat(p.paddingTop)+parseFloat(p.paddingBottom))+"px")}
 window.addEventListener("load",fit);window.addEventListener("resize",function(){clearTimeout(fit.t);fit.t=setTimeout(fit,150)});setTimeout(fit,50)})();
})();


