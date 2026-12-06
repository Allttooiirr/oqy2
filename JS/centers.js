"use strict";
document.addEventListener("DOMContentLoaded", async () => {
 const grid=document.getElementById("centersGrid");
 if(!grid)return;
 const city=document.getElementById("cityFilter"),track=document.getElementById("trackFilter"),search=document.getElementById("searchInput"),count=document.getElementById("resultCount");
 let data=[];
 try{const response=await fetch("data/centers.json");if(!response.ok)throw new Error("catalog unavailable");const json=await response.json();data=json.centers||[]}
 catch(e){grid.innerHTML='<div class="cd-empty"><b>Каталог пока недоступен</b>Попробуйте обновить страницу.</div>';return}
 const cities=[...new Set(data.flatMap(x=>x.cities&&x.cities.length?x.cities:[x.city]))].sort((a,b)=>a.localeCompare(b,"ru"));
 cities.forEach(x=>city.add(new Option(x,x)));
 [...new Set(data.flatMap(x=>x.tracks))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>track.add(new Option(x,x)));
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const phoneLink=p=>'<a class="cd-contact-link" href="tel:'+esc(p.replace(/[^+0-9]/g,""))+'">'+esc(p)+'</a>';
 function render(){
  const q=search.value.trim().toLocaleLowerCase("ru");
  const list=data.filter(x=>(!city.value||(x.cities&&x.cities.length?x.cities:[x.city]).includes(city.value))&&(!track.value||x.tracks.includes(track.value))&&(!q||[x.name,x.city,x.kind,...(x.cities||[]),...x.tracks,...(x.phones||[])].join(" ").toLocaleLowerCase("ru").includes(q)));
  count.textContent=list.length+" "+(list.length===1?"организация":list.length>1&&list.length<5?"организации":"организаций");
  if(!list.length){grid.innerHTML='<div class="cd-empty"><b>Ничего не найдено</b>Измени фильтры или поисковый запрос.</div>';return}
  grid.innerHTML=list.map(x=>{
   const places=x.cities&&x.cities.length?x.cities:[x.city];
   const contacts=(x.phones&&x.phones.length?'<div class="cd-contact-row"><b>Телефон:</b> '+x.phones.map(phoneLink).join(" · ")+'</div>':"")+(x.address?'<div class="cd-contact-row"><b>Адрес:</b> '+esc(x.address)+'</div>':"")+(x.email?'<div class="cd-contact-row"><b>Email:</b> <a class="cd-contact-link" href="mailto:'+esc(x.email)+'">'+esc(x.email)+'</a></div>':"");
   const links=(x.website?'<a class="cd-action" href="'+esc(x.website)+'" target="_blank" rel="noopener noreferrer">Сайт ↗</a>':"")+(x.instagram?'<a class="cd-action alt" href="https://www.instagram.com/'+esc(x.instagram.replace(/^@/,""))+'/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>':"")+(x.whatsapp?'<a class="cd-action alt" href="'+esc(x.whatsapp)+'" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>':"");
   const source=x.source?'<div class="cd-source">Источник: <a href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">проверить ↗</a></div>':'<div class="cd-source">Данные предоставлены для каталога · требуют проверки</div>';
   return '<article class="cd-card"><div class="cd-card-top"><span class="cd-city">'+esc(places.join(" · "))+'</span><span class="cd-badge">'+esc(x.badge)+'</span></div><h3>'+esc(x.name)+'</h3><p class="cd-kind">'+esc(x.kind)+'</p><div class="cd-tags">'+x.tracks.map(t=>'<span class="cd-tag">'+esc(t)+'</span>').join("")+'</div>'+(contacts?'<div class="cd-contacts">'+contacts+'</div>':"")+'<div class="cd-actions">'+links+'</div>'+source+'</article>';
  }).join("");
 }
 [city,track].forEach(el=>el.addEventListener("change",render));search.addEventListener("input",render);render();
});