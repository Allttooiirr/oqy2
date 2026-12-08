"use strict";
import { auth, database } from "./firebase.js";
import { ref, get, set } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
document.addEventListener("DOMContentLoaded", async () => {
 const profile=document.getElementById("centerDetail");
 const grid=document.getElementById("centersGrid");
 if(!grid&&!profile)return;
 const city=document.getElementById("cityFilter"),track=document.getElementById("trackFilter"),search=document.getElementById("searchInput"),count=document.getElementById("resultCount");
 let data=[];
 try{const response=await fetch("data/centers.json");if(!response.ok)throw new Error("catalog unavailable");const json=await response.json();data=json.centers||[]}
 catch(e){if(profile)profile.innerHTML='<p class="cd-empty">Каталог пока недоступен. Попробуйте обновить страницу.</p>';else if(grid)grid.innerHTML='<div class="cd-empty"><b>Каталог пока недоступен</b>Попробуйте обновить страницу.</div>';return}
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(profile){
  const id=new URLSearchParams(location.search).get("id");
  const item=data.find(x=>String(x.id)===String(id));
  if(!item){profile.innerHTML="<h1>Центр не найден</h1><p>Вернись в каталог и выбери организацию из списка.</p>";return;}
  const places=item.cities?.length?item.cities:[item.city];
  const phones=(item.phones||[]).map(p=>'<a href="tel:'+esc(p.replace(/[^+0-9]/g,""))+'">'+esc(p)+'</a>').join(" · ");
  profile.innerHTML='<span class="cd-kicker">OQY EDUCATION DIRECTORY</span><h1>'+esc(item.name)+'</h1><p class="cd-kind">'+esc(item.kind)+'</p><p><b>Города:</b> '+esc(places.join(" · "))+'</p><p><b>Направления:</b> '+esc((item.tracks||[]).join(" · "))+'</p><p><b>Адрес:</b> '+esc(item.address||"Не указан")+'</p><p><b>Телефон:</b> '+(phones||"Не указан")+'</p><p><b>Email:</b> '+(item.email?'<a href="mailto:'+esc(item.email)+'">'+esc(item.email)+'</a>':"Не указан")+'</p><div class="cd-actions">'+(item.website?'<a class="cd-action" href="'+esc(item.website)+'" target="_blank" rel="noopener noreferrer">Официальный сайт ↗</a>':"")+(item.instagram?'<a class="cd-action alt" href="https://www.instagram.com/'+esc(item.instagram.replace(/^@/,""))+'/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>':"")+'</div><p class="cd-source">Статус: требует проверки · '+(item.source?'Источник: <a href="'+esc(item.source)+'" target="_blank" rel="noopener noreferrer">проверить ↗</a>':"источник не указан")+'</p><p class="cd-disclaimer">Перед обращением уточни актуальность филиала, расписание, формат, стоимость и доступность курса.</p>';
  return;
 }
 if(!grid)return;
 const params=new URLSearchParams(location.search);
 if(params.get("track")&&track)track.value=params.get("track");
 const cities=[...new Set(data.flatMap(x=>x.cities&&x.cities.length?x.cities:[x.city]))].sort((a,b)=>a.localeCompare(b,"ru"));
 cities.forEach(x=>city.add(new Option(x,x)));
 [...new Set(data.flatMap(x=>x.tracks))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>track.add(new Option(x,x)));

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
   const source='<div class="cd-source">Статус: требует проверки · '+(x.source?'<a href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">источник ↗</a>':'источник не указан')+'</div>';
   return '<article class="cd-card"><div class="cd-card-top"><span class="cd-city">'+esc(places.join(" · "))+'</span><span class="cd-badge">'+esc(x.badge)+'</span></div><h3><a href="center.html?id='+encodeURIComponent(x.id)+'">'+esc(x.name)+'</a></h3><p class="cd-kind">'+esc(x.kind)+'</p><div class="cd-tags">'+x.tracks.map(t=>'<span class="cd-tag">'+esc(t)+'</span>').join("")+'</div>'+(contacts?'<div class="cd-contacts">'+contacts+'</div>':"")+'<div class="cd-actions">'+links+'</div><button class="cd-action cd-favorite" type="button" data-favorite-id="'+esc(x.id)+'" data-favorite-name="'+esc(x.name)+'" data-favorite-url="'+esc(x.website||"")+'">☆ В избранное</button>'+source+'</article>';
  }).join("");
 }
 [city,track].forEach(el=>el.addEventListener("change",render));search.addEventListener("input",render);
 grid.addEventListener("click",async event=>{
  const button=event.target.closest("[data-favorite-id]");
  if(!button)return;
  await auth.authStateReady();
  const user=auth.currentUser;
  if(!user){window.location.href="login.html";return;}
  button.disabled=true;
  try{
   const itemRef=ref(database,"favorites/"+user.uid+"/"+button.dataset.favoriteId);
   const existing=await get(itemRef);
   if(existing.exists()){button.textContent="✓ Уже в избранном";return;}
   await set(itemRef,{title:button.dataset.favoriteName,url:"center.html?id="+encodeURIComponent(button.dataset.favoriteId),officialWebsite:button.dataset.favoriteUrl,centerId:button.dataset.favoriteId,type:"center",createdAt:Date.now()});
   button.textContent="✓ Сохранено";
  }catch(error){console.error("Favorite save failed",error);button.textContent="Ошибка сохранения";}
  finally{button.disabled=false;}
 });
 render();
});