"use strict";
import { auth, database } from "./firebase.js";
import { ref, get, push } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

document.addEventListener("DOMContentLoaded",async()=>{
 const host=document.getElementById("centerReviewsRoot");
 const centerId=new URLSearchParams(location.search).get("id");
 if(!host||!centerId)return;
 const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

 try{
  const catalogResponse=await fetch("data/centers.json");
  if(!catalogResponse.ok)throw new Error("Center catalog unavailable");
  const catalog=await catalogResponse.json();
  if(!(catalog.centers||[]).some(item=>String(item.id)===String(centerId))){
   host.innerHTML='<p class="center-review-empty">Центр не найден. Отправка отзывов недоступна.</p>';
   return;
  }
 }catch(error){
  console.error("Center review target validation failed",error);
  host.innerHTML='<p class="center-review-empty">Не удалось проверить центр. Попробуй позже.</p>';
  return;
 } host.innerHTML='<section class="center-reviews"><div class="center-reviews-heading"><div><span>COMMUNITY FEEDBACK</span><h2>Отзывы учеников</h2><p>Публикуются только отзывы, прошедшие модерацию OQY.</p></div><div id="centerReviewRating" class="center-review-rating">—</div></div><div id="centerReviewList" class="center-review-list"><p>Загружаем отзывы…</p></div><form id="centerReviewForm" class="center-review-form"><h3>Оставить отзыв</h3><p>Не указывай в отзыве телефон, адрес, фамилию или другие личные данные.</p><label>Оценка<select name="rating" required><option value="5">5 — Отлично</option><option value="4">4 — Хорошо</option><option value="3">3 — Нормально</option><option value="2">2 — Есть проблемы</option><option value="1">1 — Плохо</option></select></label><label>Твой отзыв<textarea name="text" rows="4" minlength="20" maxlength="600" required placeholder="Расскажи о своём опыте посещения центра (20–600 символов)"></textarea></label><button type="submit">Отправить на модерацию</button><p id="centerReviewMessage" aria-live="polite"></p></form></section>';
 const list=document.getElementById("centerReviewList"),rating=document.getElementById("centerReviewRating");
 try{
  const snap=await get(ref(database,"centerReviews/"+centerId));
  const reviews=snap.exists()?Object.values(snap.val()).filter(item=>item&&Number(item.rating)>=1&&Number(item.rating)<=5):[];
  if(!reviews.length){rating.textContent="Пока нет оценок";list.innerHTML='<p class="center-review-empty">Пока нет опубликованных отзывов. Ты можешь оставить первый.</p>';}
  else{
   const average=reviews.reduce((sum,item)=>sum+Number(item.rating),0)/reviews.length;
   rating.innerHTML='<strong>'+average.toFixed(1)+'/5</strong><small>'+reviews.length+' '+(reviews.length===1?'отзыв': 'отзывов')+'</small>';
   list.innerHTML=reviews.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,20).map(item=>'<article class="center-review-item"><div><strong>'+esc("Ученик OQY")+'</strong><span>'+("★".repeat(Number(item.rating)))+("☆".repeat(5-Number(item.rating)))+'</span></div><p>'+esc(item.text)+'</p><small>'+esc(item.createdAt?new Date(item.createdAt).toLocaleDateString("ru-RU"):"")+'</small></article>').join("");
  }
 }catch(error){console.error("Center reviews load failed",error);list.innerHTML='<p class="center-review-empty">Отзывы временно недоступны.</p>';rating.textContent="—";}
 const form=document.getElementById("centerReviewForm"),message=document.getElementById("centerReviewMessage");
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const button=form.querySelector("button[type=submit]"),text=form.elements.text.value.trim(),score=Number(form.elements.rating.value);
  if(text.length<20||text.length>600||!Number.isInteger(score)||score<1||score>5){message.textContent="Проверь оценку и длину отзыва (20–600 символов).";return;}
  button.disabled=true;message.textContent="Проверяем аккаунт…";
  try{
   await auth.authStateReady();
   const user=auth.currentUser;
   if(!user){location.href="login.html";return;}
   const profile=await get(ref(database,"users/"+user.uid));
   if(!profile.exists()||profile.val()?.role!=="student"){message.textContent="Оставлять отзывы могут только аккаунты учеников.";return;}
   await push(ref(database,"centerReviewQueue/"+centerId),{rating:score,text,submittedBy:user.uid,createdAt:Date.now()});
   form.reset();message.textContent="Отзыв отправлен. Он появится в каталоге после проверки модератором.";
  }catch(error){console.error("Center review submission failed",error);message.textContent="Не удалось отправить отзыв. Проверь подключение и попробуй позже.";}
  finally{button.disabled=false;}
 });
});
