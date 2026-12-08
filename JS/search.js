"use strict";
document.addEventListener("DOMContentLoaded",async()=>{
 const input=document.getElementById("oqySearchInput"),form=document.getElementById("oqySearchForm"),results=document.getElementById("oqySearchResults"),count=document.getElementById("oqySearchCount");
 const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 let items=[];
 const pages=[
  ["Главная","Главная страница OQY","index.html","Раздел платформы"],
  ["Подготовка к SAT","Материалы и план подготовки к SAT","sat.html","Подготовка"],
  ["Подготовка к IELTS","Материалы и план подготовки к IELTS","ielts.html","Подготовка"],
  ["Подготовка к ЕНТ","Материалы и план подготовки к ЕНТ","ent.html","Подготовка"],
  ["НИШ","Подготовка и информация о поступлении в НИШ","nis.html","Подготовка"],
  ["РФМШ","Подготовка и информация о поступлении в РФМШ","rfmsh.html","Подготовка"],
  ["БИЛ","Подготовка и информация о поступлении в БИЛ","bil.html","Подготовка"],
  ["Путь ученика","Личный образовательный путь и прогресс","path.html","Личный кабинет"]
 ];
 try{
  const [u,g,c]=await Promise.all(["data/universities.json","data/grants.json","data/centers.json"].map(url=>fetch(url).then(r=>{if(!r.ok)throw new Error(url);return r.json();})));
  items=[
   ...pages.map(x=>({title:x[0],description:x[1],url:x[2],category:x[3]})),
   ...(Array.isArray(u)?u:[]).map(x=>({title:x.name,description:[x.country,x.city,x.directions,x.admission].filter(Boolean).join(" · "),url:"university.html?id="+encodeURIComponent(x.id),category:"Университет",status:x.verification?.status==="verified"?"Проверено":"Требует проверки"})),
   ...(g.programs||[]).map(x=>({title:x.name,description:[x.country,x.provider,x.level,x.eligibility].filter(Boolean).join(" · "),url:"grants.html",category:"Грант / стипендия",status:x.verificationStatus==="verified-source"?"Источник проверен":"Требует проверки"})),
   ...(c.centers||[]).map(x=>({title:x.name,description:[(x.cities||[x.city]).filter(Boolean).join(", "),(x.tracks||[]).join(" · "),x.kind].filter(Boolean).join(" · "),url:"center.html?id="+encodeURIComponent(x.id),category:"Образовательный центр",status:x.verificationStatus||"Требует проверки"}))
  ];
  const query=new URLSearchParams(location.search).get("q")||"";input.value=query;render(query);
 }catch(error){console.error("OQY search catalogue error",error);count.textContent="Не удалось загрузить каталоги.";results.innerHTML='<p class="oqy-search-empty">Поиск временно недоступен. Попробуй позже.</p>';return;}
 function render(raw){
  const q=String(raw||"").trim().toLocaleLowerCase("ru");
  if(!q){count.textContent=items.length+" элементов доступны для поиска";results.innerHTML='<p class="oqy-search-empty">Введи название университета, гранта, города, центра или экзамена.</p>';return;}
  const found=items.filter(x=>(x.title+" "+x.description+" "+x.category).toLocaleLowerCase("ru").includes(q)).slice(0,80);
  count.textContent=found.length+" результатов";
  results.innerHTML=found.length?found.map(x=>'<article class="oqy-search-result"><small>'+esc(x.category)+(x.status?" · "+esc(x.status):"")+'</small><h2>'+esc(x.title)+'</h2><p>'+esc(x.description)+'</p><a href="'+esc(x.url)+'">Открыть →</a></article>').join(""):'<p class="oqy-search-empty">Ничего не найдено. Попробуй изменить запрос.</p>';
 }
 form.addEventListener("submit",event=>{event.preventDefault();const q=input.value.trim();history.replaceState(null,"","search.html"+(q?"?q="+encodeURIComponent(q):""));render(q);});
 input.addEventListener("input",()=>render(input.value));
});