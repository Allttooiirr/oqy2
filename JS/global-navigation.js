(() => {
  "use strict";
  if (document.querySelector("[data-oqy-global-nav]")) return;
  const links = [
    ["Главная","index.html","home"],["Поиск по OQY","search.html","search"],["Личный кабинет","student.html","user-round"],
    ["Путь ученика","path.html","route"],["Подготовка к SAT","sat.html","book-open"],
    ["Подготовка к IELTS","ielts.html","languages"],["Подготовка к ЕНТ","ent.html","graduation-cap"],
    ["НИШ","nis.html","school"],["РФМШ","rfmsh.html","school"],["БИЛ","bil.html","school"],["Университеты · GrantPath","universities.html","university"],
    ["Гранты и стипендии","grants.html","award"],["Образовательные центры","centers.html","building-2"],
    ["Избранное","favorites.html","bookmark"],["Мои заявки","applications.html","clipboard-list"],
    ["Профиль","profile.html","user"],["Для образовательных центров","business.html","briefcase"]
  ];
  const root=document.createElement("div");root.dataset.oqyGlobalNav="1";
  root.innerHTML='<button class="oqy-nav-trigger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="oqy-nav-drawer"><span></span><span></span><span></span></button><div class="oqy-nav-backdrop" hidden></div><aside class="oqy-nav-drawer" id="oqy-nav-drawer" aria-label="Навигация OQY" aria-hidden="true"><div class="oqy-nav-head"><a href="index.html" class="oqy-nav-brand">oqy<span>.</span></a><button type="button" class="oqy-nav-close" aria-label="Закрыть меню">×</button></div><p class="oqy-nav-caption">ОБРАЗОВАТЕЛЬНАЯ ПЛАТФОРМА</p><nav>'+links.map(([name,url])=>'<a href="'+url+'"'+(location.pathname.split("/").pop()===url?' aria-current="page"':'')+'>'+name+'<span>›</span></a>').join("")+'</nav><div class="oqy-nav-foot"><span>OQY · 2026</span></div></aside>';
  document.body.appendChild(root);
  const trigger=root.querySelector(".oqy-nav-trigger"),drawer=root.querySelector(".oqy-nav-drawer"),backdrop=root.querySelector(".oqy-nav-backdrop"),close=root.querySelector(".oqy-nav-close");
  function setOpen(open){drawer.classList.toggle("is-open",open);backdrop.hidden=!open;trigger.setAttribute("aria-expanded",String(open));drawer.setAttribute("aria-hidden",String(!open));document.body.classList.toggle("oqy-nav-open",open);if(open)close.focus();else trigger.focus();}
  trigger.addEventListener("click",()=>setOpen(!drawer.classList.contains("is-open")));
  close.addEventListener("click",()=>setOpen(false));backdrop.addEventListener("click",()=>setOpen(false));
  drawer.addEventListener("click",e=>{if(e.target.closest("a"))setOpen(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("is-open"))setOpen(false);});
  const host=document.querySelector(".header .nav, .biz-nav-inner, .topbar .nav, .cd-nav-inner, .terms-top, .auth-page, .student-sidebar, .sp-sidebar, .sp-top");
  if(host){host.prepend(trigger);root.classList.add("oqy-nav-inline");}
})();