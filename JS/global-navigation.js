"use strict";
(() => {
 if (document.getElementById("oqy-global-menu")) return;
 const links = [
  ["Главная","index.html"],["Личный кабинет","student.html"],["Путь ученика","path.html"],
  ["SAT","sat.html"],["IELTS","ielts.html"],["ЕНТ","ent.html"],["НИШ / РФМШ / БИЛ","nis.html"],
  ["Университеты · GrantPath","universities.html"],["Гранты и стипендии","grants.html"],
  ["Образовательные центры","centers.html"],["Избранное","favorites.html"],["Мои заявки","applications.html"],
  ["Профиль","profile.html"],["Для образовательных центров","business.html"]
 ];
 const root=document.createElement("div");root.id="oqy-global-menu";
 root.innerHTML='<button class="oqy-menu-trigger" type="button" aria-expanded="false" aria-controls="oqy-menu-drawer"><span aria-hidden="true">☰</span><span>Разделы</span></button><button class="oqy-menu-backdrop" type="button" aria-label="Закрыть меню" tabindex="-1"></button><aside class="oqy-menu-drawer" id="oqy-menu-drawer" aria-label="Навигация OQY" aria-hidden="true"><div class="oqy-menu-head"><a href="index.html" class="oqy-menu-logo">oqy<span>.</span></a><button type="button" class="oqy-menu-close" aria-label="Закрыть меню">×</button></div><nav>'+links.map(([label,url])=>'<a href="'+url+'">'+label+'</a>').join("")+'</nav><p>OQY · Education platform</p></aside>';
 document.body.appendChild(root);
 const trigger=root.querySelector(".oqy-menu-trigger"),drawer=root.querySelector(".oqy-menu-drawer"),backdrop=root.querySelector(".oqy-menu-backdrop");
 const close=()=>{drawer.classList.remove("is-open");backdrop.classList.remove("is-open");drawer.setAttribute("aria-hidden","true");trigger.setAttribute("aria-expanded","false");document.body.classList.remove("oqy-menu-open");};
 const open=()=>{drawer.classList.add("is-open");backdrop.classList.add("is-open");drawer.setAttribute("aria-hidden","false");trigger.setAttribute("aria-expanded","true");document.body.classList.add("oqy-menu-open");root.querySelector(".oqy-menu-close").focus();};
 trigger.addEventListener("click",()=>trigger.getAttribute("aria-expanded")==="true"?close():open());
 root.querySelector(".oqy-menu-close").addEventListener("click",close);backdrop.addEventListener("click",close);
 drawer.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
 document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
})();