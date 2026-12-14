/* «Контакты»: форма обратного звонка на странице — после отправки «Заявка отправлена» и «Написать в Telegram», фокус на заголовке */
(function(){var f=document.querySelector("[data-ct-form]"),ok=document.querySelector("[data-ct-done]");if(!f||!ok)return;f.addEventListener("submit",function(e){e.preventDefault();f.hidden=true;ok.hidden=false;ok.querySelector("[data-ct-done-title]").focus()})})();

/* реквизиты: скопировать (подписи кнопки — в разметке) */
(function(){var b=document.querySelector("[data-rq-copy]");if(!b)return;var lb=b.querySelector("[data-rq-label]"),dn=b.querySelector("[data-rq-done]");b.addEventListener("click",function(){var t=[].map.call(document.querySelectorAll("[data-rq-item]"),function(d){var dd=d.querySelector("dd").cloneNode(true);[].forEach.call(dd.querySelectorAll("[data-pm]"),function(x){x.remove()});return d.querySelector("dt").textContent+": "+dd.textContent.trim()}).join("\n");
 var done=function(){lb.hidden=true;dn.hidden=false;setTimeout(function(){lb.hidden=false;dn.hidden=true},1800)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){fb()})}else fb();
 function fb(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove();done()}})})();
