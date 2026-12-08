"use strict";
import { auth, database } from "./firebase.js";
import { ref, get, set } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
document.addEventListener("DOMContentLoaded", async () => {
 const grid=document.getElementById("centersGrid");
 if(!grid)return;
 const city=document.getElementById("cityFilter"),track=document.getElementById("trackFilter"),search=document.getElementById("searchInput"),count=document.getElementById("resultCount");
 let data=[];
 const selectedCenters=new Set();
 try{const response=await fetch("data/centers.json");if(!response.ok)throw new Error("catalog unavailable");const json=await response.json();data=json.centers||[]}
 catch(e){grid.innerHTML='<div class="cd-empty"><b>Каталог пока недоступен</b>Попробуйте обновить страницу.</div>';return}
 const cities=[...new Set(data.flatMap(x=>x.cities&&x.cities.length?x.cities:[x.city]))].sort((a,b)=>a.localeCompare(b,"ru"));
 cities.forEach(x=>city.add(new Option(x,x)));
 [...new Set(data.flatMap(x=>x.tracks))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>track.add(new Option(x,x)));
 const requestedTrack=new URLSearchParams(location.search).get("track");if(requestedTrack&&[...track.options].some(option=>option.value===requestedTrack))track.value=requestedTrack;
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

 const comparePanel=document.getElementById("centersCompare");
 const compareGrid=document.getElementById("centersCompareGrid");
 const compareCount=document.getElementById("centersCompareCount");
 function renderCompare(){
  if(!comparePanel||!compareGrid)return;
  const selected=data.filter(item=>selectedCenters.has(item.id));
  comparePanel.hidden=!selected.length;
  compareCount.textContent=selected.length+" из 3 организаций выбрано";
  compareGrid.innerHTML=selected.map(item=>{
   const places=item.cities&&item.cities.length?item.cities:[item.city];
   const contacts=[...(item.phones||[]),item.email,item.address].filter(Boolean);
   return '<article class="cd-compare-card"><span>'+esc(places.join(" · "))+'</span><h3>'+esc(item.name)+'</h3><p><b>Направления:</b> '+esc((item.tracks||[]).join(" · ")||"Не указаны")+'</p><p><b>Формат / описание:</b> '+esc(item.kind||"Не указано")+'</p><p><b>Контакты:</b> '+esc(contacts.join(" · ")||"Не указаны в каталоге")+'</p><button type="button" data-compare-remove="'+esc(item.id)+'">Убрать из сравнения</button></article>';
  }).join("");
 }
 document.getElementById("clearCentersCompare")?.addEventListener("click",()=>{selectedCenters.clear();render();});
 const phoneLink=p=>'<a class="cd-contact-link" href="tel:'+esc(p.replace(/[^+0-9]/g,""))+'">'+esc(p)+'</a>';
 function render(){
  const q=search.value.trim().toLocaleLowerCase("ru");
  const list=data.filter(x=>(!city.value||(x.cities&&x.cities.length?x.cities:[x.city]).includes(city.value))&&(!track.value||x.tracks.includes(track.value))&&(!q||[x.name,x.city,x.kind,...(x.cities||[]),...x.tracks,...(x.phones||[])].join(" ").toLocaleLowerCase("ru").includes(q)));
  count.textContent=list.length+" "+(list.length===1?"организация":list.length>1&&list.length<5?"организации":"организаций");
  if(!list.length){grid.innerHTML='<div class="cd-empty"><b>Ничего не найдено</b>Измени фильтры или поисковый запрос.</div>';renderCompare();return}
  grid.innerHTML=list.map(x=>{
   const places=x.cities&&x.cities.length?x.cities:[x.city];
   const contacts=(x.phones&&x.phones.length?'<div class="cd-contact-row"><b>Телефон:</b> '+x.phones.map(phoneLink).join(" · ")+'</div>':"")+(x.address?'<div class="cd-contact-row"><b>Адрес:</b> '+esc(x.address)+'</div>':"")+(x.email?'<div class="cd-contact-row"><b>Email:</b> <a class="cd-contact-link" href="mailto:'+esc(x.email)+'">'+esc(x.email)+'</a></div>':"");
   const links=(x.website?'<a class="cd-action" href="'+esc(x.website)+'" target="_blank" rel="noopener noreferrer">Сайт ↗</a>':"")+(x.instagram?'<a class="cd-action alt" href="https://www.instagram.com/'+esc(x.instagram.replace(/^@/,""))+'/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>':"")+(x.whatsapp?'<a class="cd-action alt" href="'+esc(x.whatsapp)+'" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>':"");
   const source=x.source?'<div class="cd-source">Источник: <a href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">проверить ↗</a></div>':'<div class="cd-source">Данные предоставлены для каталога · требуют проверки</div>';
   return '<article class="cd-card"><label class="cd-compare-choice"><input type="checkbox" data-compare-id="'+esc(x.id)+'" '+(selectedCenters.has(x.id)?"checked":"")+' '+(!selectedCenters.has(x.id)&&selectedCenters.size>=3?"disabled":"")+'> Сравнить</label><div class="cd-card-top"><span class="cd-city">'+esc(places.join(" · "))+'</span><span class="cd-badge">'+esc(x.badge)+'</span></div><h3>'+esc(x.name)+'</h3><p class="cd-kind">'+esc(x.kind)+'</p><div class="cd-tags">'+x.tracks.map(t=>'<span class="cd-tag">'+esc(t)+'</span>').join("")+'</div>'+(contacts?'<div class="cd-contacts">'+contacts+'</div>':"")+'<div class="cd-actions"><a class="cd-action" href="center.html?id='+encodeURIComponent(x.id)+'">Профиль центра →</a>'+links+'</div><button class="cd-action cd-favorite" type="button" data-favorite-id="'+esc(x.id)+'" data-favorite-name="'+esc(x.name)+'" data-favorite-url="'+esc(x.website||"")+'">☆ В избранное</button>'+source+'</article>';
  }).join("");
  renderCompare();
 }
 grid.addEventListener("change",event=>{const input=event.target.closest("[data-compare-id]");if(!input)return;if(input.checked){if(selectedCenters.size>=3){input.checked=false;return;}selectedCenters.add(input.dataset.compareId);}else selectedCenters.delete(input.dataset.compareId);render();});
 grid.addEventListener("click",event=>{const button=event.target.closest("[data-compare-remove]");if(!button)return;selectedCenters.delete(button.dataset.compareRemove);render();});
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
   await set(itemRef,{title:button.dataset.favoriteName,url:button.dataset.favoriteUrl,centerId:button.dataset.favoriteId,createdAt:Date.now()});
   button.textContent="✓ Сохранено";
  }catch(error){console.error("Favorite save failed",error);button.textContent="Ошибка сохранения";}
  finally{button.disabled=false;}
 });
 render();
});