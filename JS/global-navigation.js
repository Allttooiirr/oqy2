"use strict";
(() => {
 if (document.getElementById("oqy-global-menu")) return;
 const links = [
  ["Главная","index.html"],["Личный кабинет","student.html"],["Путь ученика","path.html"],
  ["SAT","sat.html"],["IELTS","ielts.html"],["ЕНТ","ent.html"],["НИШ","nis.html"],["РФМШ","rfmsh.html"],["БИЛ","bil.html"],
  ["Университеты · GrantPath","universities.html"],["Гранты и стипендии","grants.html"],
  ["Образовательные центры","centers.html"],["Избранное","favorites.html"],["Мои заявки","applications.html"],
  ["Профиль","profile.html"],["Для образовательных центров","business.html"]
 ];
 const root=document.createElement("div");root.id="oqy-global-menu";
 root.innerHTML='<button class="oqy-menu-trigger" type="button" aria-expanded="false" aria-controls="oqy-menu-drawer"><span aria-hidden="true">☰</span><span>Разделы</span></button><button class="oqy-menu-backdrop" type="button" aria-label="Закрыть меню" tabindex="-1"></button><aside class="oqy-menu-drawer" id="oqy-menu-drawer" aria-label="Навигация OQY" aria-hidden="true"><div class="oqy-menu-head"><a href="index.html" class="oqy-menu-logo">oqy<span>.</span></a><button type="button" class="oqy-menu-close" aria-label="Закрыть меню">×</button></div><label class="oqy-menu-search-label">Поиск по OQY<input id="oqy-menu-search" type="search" placeholder="Университет, центр, экзамен…"></label><div id="oqy-menu-search-results" class="oqy-menu-search-results" aria-live="polite"></div><nav>'+links.map(([label,url])=>'<a href="'+url+'">'+label+'</a>').join("")+'</nav><p>OQY · Education platform</p></aside>';
 document.body.appendChild(root);
 const trigger=root.querySelector(".oqy-menu-trigger"),drawer=root.querySelector(".oqy-menu-drawer"),backdrop=root.querySelector(".oqy-menu-backdrop");
 const close=()=>{drawer.classList.remove("is-open");backdrop.classList.remove("is-open");drawer.setAttribute("aria-hidden","true");trigger.setAttribute("aria-expanded","false");document.body.classList.remove("oqy-menu-open");};
 const open=()=>{drawer.classList.add("is-open");backdrop.classList.add("is-open");drawer.setAttribute("aria-hidden","false");trigger.setAttribute("aria-expanded","true");document.body.classList.add("oqy-menu-open");root.querySelector(".oqy-menu-close").focus();};
 trigger.addEventListener("click",()=>trigger.getAttribute("aria-expanded")==="true"?close():open());
 root.querySelector(".oqy-menu-close").addEventListener("click",close);backdrop.addEventListener("click",close);
 drawer.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
 const search=root.querySelector("#oqy-menu-search"),results=root.querySelector("#oqy-menu-search-results");
 let searchData=null;
 const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 search.addEventListener("input",async()=>{
  const q=search.value.trim().toLowerCase();
  if(q.length<2){results.innerHTML="";return;}
  if(!searchData){
   try{
    const [u,c,g]=await Promise.all([fetch("data/universities.json"),fetch("data/centers.json"),fetch("data/grants.json")]);
    const [universities,centers,grants]=await Promise.all([u.json(),c.json(),g.json()]);
    searchData=[...links.map(([name,url])=>({name,meta:"Раздел OQY",url})),...universities.map(x=>({name:x.name,meta:x.city+", "+x.country,url:"university.html?id="+encodeURIComponent(x.id)})),...(centers.centers||[]).map(x=>({name:x.name,meta:(x.cities?.length?x.cities:[x.city]).join(", ")+" · "+(x.tracks||[]).join(", "),url:"center.html?id="+encodeURIComponent(x.id)})),...(grants.programs||[]).map(x=>({name:x.name,meta:x.country+" · грант/стипендия",url:"grants.html"}))];
   }catch(error){results.textContent="Поиск по каталогам временно недоступен.";return;}
  }
  const found=searchData.filter(x=>(x.name+" "+x.meta).toLowerCase().includes(q)).slice(0,8);
  results.innerHTML=found.length?found.map(x=>'<a href="'+x.url+'"><strong>'+escapeHtml(x.name)+'</strong><small>'+escapeHtml(x.meta)+'</small></a>').join(""):'<p>Ничего не найдено.</p>';
 });
 document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
})();