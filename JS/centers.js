"use strict";
document.addEventListener("DOMContentLoaded", async () => {
 const grid=document.getElementById("centersGrid");
 if(!grid)return;
 const city=document.getElementById("cityFilter"),track=document.getElementById("trackFilter"),search=document.getElementById("searchInput"),count=document.getElementById("resultCount");
 let data=[];
 try{const response=await fetch("data/centers.json");if(!response.ok)throw new Error("catalog unavailable");const json=await response.json();data=json.centers||[]}
 catch(e){grid.innerHTML='<div class="cd-empty"><b>Каталог пока недоступен</b>Попробуйте обновить страницу.</div>';return}
 [...new Set(data.map(x=>x.city))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>city.add(new Option(x,x)));
 [...new Set(data.flatMap(x=>x.tracks))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>track.add(new Option(x,x)));
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function render(){
  const q=search.value.trim().toLocaleLowerCase("ru");
  const list=data.filter(x=>(!city.value||x.city===city.value)&&(!track.value||x.tracks.includes(track.value))&&(!q||[x.name,x.city,x.kind,...x.tracks].join(" ").toLocaleLowerCase("ru").includes(q)));
  count.textContent=list.length+" "+(list.length===1?"организация":list.length>1&&list.length<5?"организации":"организаций");
  if(!list.length){grid.innerHTML='<div class="cd-empty"><b>Ничего не найдено</b>Измени фильтры или поисковый запрос.</div>';return}
  grid.innerHTML=list.map(x=>'<article class="cd-card"><div class="cd-card-top"><span class="cd-city">'+esc(x.city)+'</span><span class="cd-badge">'+esc(x.badge)+'</span></div><h3>'+esc(x.name)+'</h3><p class="cd-kind">'+esc(x.kind)+'</p><div class="cd-tags">'+x.tracks.map(t=>'<span class="cd-tag">'+esc(t)+'</span>').join("")+'</div><div class="cd-actions">'+(x.website?'<a class="cd-action" href="'+esc(x.website)+'" target="_blank" rel="noopener noreferrer">Официальный сайт ↗</a>':"")+(x.whatsapp?'<a class="cd-action alt" href="'+esc(x.whatsapp)+'" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>':"")+'</div><div class="cd-source">Источник: <a href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">проверить ↗</a></div></article>').join("");
 }
 [city,track].forEach(el=>el.addEventListener("change",render));search.addEventListener("input",render);render();
});