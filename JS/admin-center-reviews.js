"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, remove } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const host=document.getElementById("adminReviewList");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let centers={};
onAuthStateChanged(auth,async user=>{
 if(!user){location.replace("login.html");return;}
 try{
  const profile=await get(ref(database,"users/"+user.uid));
  if(!profile.exists()||profile.val()?.role!=="admin"){location.replace("student.html");return;}
  document.getElementById("adminReviewName").textContent=profile.val()?.name||user.email||"Администратор";
  const response=await fetch("data/centers.json");
  if(response.ok){const data=await response.json();centers=Object.fromEntries((data.centers||[]).map(item=>[item.id,item.name]));}
  await loadQueue();
 }catch(error){console.error("Review moderation load failed",error);host.innerHTML='<p class="sp-error">Не удалось загрузить очередь отзывов.</p>';}
});

async function loadQueue(){
 const snap=await get(ref(database,"centerReviewQueue"));
 const queue=snap.exists()?snap.val():{};
 const entries=[];
 for(const [centerId,reviews] of Object.entries(queue||{})){
  for(const [reviewId,item] of Object.entries(reviews||{})){
   if(item&&item.submittedBy&&item.text)entries.push({centerId,reviewId,item});
  }
 }
 entries.sort((a,b)=>(a.item.createdAt||0)-(b.item.createdAt||0));
 document.getElementById("adminReviewCount").textContent=String(entries.length);
 if(!entries.length){host.innerHTML='<p class="sp-empty">Очередь пуста. Новые отзывы появятся здесь после отправки учениками.</p>';return;}
 host.innerHTML=entries.map(({centerId,reviewId,item})=>'<article class="admin-review-card"><div class="admin-review-top"><div><span>'+esc(centers[centerId]||centerId)+'</span><strong>'+Number(item.rating||0)+'/5</strong></div><small>'+esc(item.createdAt?new Date(item.createdAt).toLocaleString("ru-RU"):"Дата не указана")+'</small></div><p>'+esc(item.text)+'</p><small class="admin-review-meta">ID автора: '+esc(String(item.submittedBy).slice(0,8))+'…</small><div class="admin-review-actions"><button type="button" data-approve="'+esc(centerId)+'/'+esc(reviewId)+'">Опубликовать</button><button type="button" data-reject="'+esc(centerId)+'/'+esc(reviewId)+'">Отклонить</button></div></article>').join("");
 host.querySelectorAll("[data-approve]").forEach(button=>button.addEventListener("click",()=>moderate(button,"approve")));
 host.querySelectorAll("[data-reject]").forEach(button=>button.addEventListener("click",()=>moderate(button,"reject")));
}
async function moderate(button,action){
 const [centerId,reviewId]=button.dataset[action==="approve"?"approve":"reject"].split("/");
 button.disabled=true;
 try{
  const source=ref(database,"centerReviewQueue/"+centerId+"/"+reviewId);
  const snap=await get(source);
  if(!snap.exists())return loadQueue();
  const item=snap.val();
  if(action==="approve"){
   await set(ref(database,"centerReviews/"+centerId+"/"+reviewId),{rating:Number(item.rating),text:String(item.text).slice(0,600),createdAt:Number(item.createdAt)||Date.now(),approvedAt:Date.now()});
  }
  await remove(source);
  await loadQueue();
 }catch(error){console.error("Review moderation failed",error);button.disabled=false;alert("Не удалось обработать отзыв. Проверь права Firebase.");}
}
document.getElementById("adminReviewLogout").addEventListener("click",async()=>{await signOut(auth);location.replace("login.html");});
