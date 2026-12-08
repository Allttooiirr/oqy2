"use strict";
import { auth, database } from "./firebase.js";
import { ref, get, set } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
document.addEventListener("DOMContentLoaded", async () => {
 const host=document.getElementById("centerDetail");if(!host)return;
 const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const safeUrl=value=>{try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}};
 try{
  const id=new URLSearchParams(location.search).get("id");
  const response=await fetch("data/centers.json");if(!response.ok)throw new Error("catalog unavailable");
  const data=await response.json(),item=(data.centers||[]).find(x=>String(x.id)===String(id));
  if(!item){host.innerHTML='<h2>Центр не найден</h2><p>Вернись в каталог и выбери существующую запись.</p><a href="centers.html">Открыть каталог →</a>';return;}
  const cities=item.cities?.length?item.cities:[item.city].filter(Boolean);
  const website=safeUrl(item.website),source=safeUrl(item.source);
  const contacts=[...(item.phones||[]).map(x=>'<p><b>Телефон:</b> '+esc(x)+'</p>'),item.email?'<p><b>Email:</b> '+esc(item.email)+'</p>':"",item.address?'<p><b>Адрес:</b> '+esc(item.address)+'</p>':""].filter(Boolean).join("");
  const extras=[item.courses?.length?'<p><b>Курсы:</b> '+esc(item.courses.join(", "))+'</p>':"",item.formats?.length?'<p><b>Форматы:</b> '+esc(item.formats.join(", "))+'</p>':"",item.description?'<p>'+esc(item.description)+'</p>':""].filter(Boolean).join("");
  host.innerHTML='<div class="center-detail-hero"><span>OQY · ПРОФИЛЬ ЦЕНТРА</span><h1>'+esc(item.name)+'</h1><p>'+esc(item.kind||"Образовательная организация")+'</p><div class="center-detail-actions">'+(website?'<a href="'+esc(website)+'" target="_blank" rel="noopener noreferrer">Официальный сайт ↗</a>':"")+'<a class="secondary" href="centers.html">Каталог центров</a></div></div><div class="center-detail-grid"><section class="center-detail-card"><h2>Направления</h2><p>'+esc((item.tracks||[]).join(" · ")||"Не указаны в каталоге")+'</p><h2>Города</h2><p>'+esc(cities.join(" · ")||"Не указаны")+'</p>'+extras+'</section><section class="center-detail-card"><h2>Контакты</h2>'+(contacts||'<p>Контактные данные пока не опубликованы в записи OQY. Проверь официальный сайт.</p>')+'</section><section class="center-detail-card"><h2>Источники и проверка</h2><p>Статус: '+esc(item.verificationStatus||"Требует независимой проверки")+'</p><p>Дата обновления каталога: '+esc(data.updatedAt||"не указана")+'</p>'+(source?'<p>Источник: <a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">проверить запись ↗</a></p>':"<p>Отдельный источник не указан.</p>")+'</section><section class="center-detail-card"><h2>Важно</h2><p>Наличие организации в каталоге не означает подтверждённое партнёрство с OQY. Уточняй актуальность филиала, программы, стоимость, расписание и доступность мест непосредственно у центра.</p></section></div><div class="center-detail-actions"><button type="button" id="saveCenter">☆ Сохранить в избранное</button><a class="secondary" href="sat.html">Подготовка SAT</a><a class="secondary" href="ielts.html">Подготовка IELTS</a><a class="secondary" href="ent.html">Подготовка ЕНТ</a></div>';
  document.getElementById("saveCenter").addEventListener("click",async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{await auth.authStateReady();const user=auth.currentUser;if(!user){location.href="login.html";return;}
    const target=ref(database,"favorites/"+user.uid+"/center-"+item.id);
    const existing=await get(target);if(!existing.exists())await set(target,{title:item.name,note:"Образовательный центр · "+cities.join(", "),url:"center.html?id="+encodeURIComponent(item.id),type:"center",centerId:item.id,createdAt:Date.now()});
    button.textContent="✓ Сохранено в избранном";
   }catch(error){console.error("Center favorite failed",error);button.textContent="Не удалось сохранить";}
   finally{button.disabled=false;}
  });
 }catch(error){console.error("Center profile failed",error);host.innerHTML='<p class="sp-error">Не удалось загрузить профиль центра.</p>';}
});