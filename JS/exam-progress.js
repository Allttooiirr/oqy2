"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, push } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const page=document.body.dataset.page;
const configs={
 sat:{title:"SAT",areas:["Reading & Writing","Math","Grammar","Advanced Math","Управление временем"]},
 ielts:{title:"IELTS",areas:["Listening","Reading","Writing","Speaking","Grammar & Vocabulary"]},
 ent:{title:"ЕНТ",areas:["История Казахстана","Грамотность чтения","Математическая грамотность","Первый профильный предмет","Второй профильный предмет"]},
 nis:{title:"НИШ",areas:["Математика","Количественные характеристики","Естествознание","Казахский язык","Русский язык","Английский язык"]},
 rfmsh:{title:"РФМШ",areas:["Математика","Алгебра","Геометрия","Физика","Логика"]},
 bil:{title:"БИЛ",areas:["Математика","Логика","Грамотность чтения","Работа с текстом"]}
};
const config=configs[page];
if(config){
 const host=document.getElementById("pageContent");
 const panel=document.createElement("section");
 panel.className="exam-progress-panel";
 panel.innerHTML='<div class="exam-progress-head"><div><span class="sp-eyebrow">PERSONAL STUDY TRACKER</span><h2>Моя диагностика и план</h2><p>Зафиксируй стартовую самооценку, цель и область, которой хочешь уделить больше внимания</p></div><span class="exam-progress-tag">'+config.title+'</span></div><form id="examProgressForm" class="exam-progress-form"><label>Текущая готовность · 1–10<input name="current" type="number" min="1" max="10" step="1" required placeholder="Например, 4"></label><label>Целевая готовность · 1–10<input name="target" type="number" min="1" max="10" step="1" required placeholder="Например, 8"></label><label>Часов в неделю<input name="hours" type="number" min="1" max="40" step="1" required value="5"></label><label>Главная зона роста<select name="focus">'+config.areas.map(area=>'<option value="'+area.replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'">'+area+'</option>').join("")+'</select></label><label class="exam-progress-wide">Комментарий к цели<input name="note" maxlength="180" placeholder="Например, хочу увереннее решать задания на время"></label><button type="submit">Сохранить мой план</button><p id="examProgressMessage" class="exam-progress-message" aria-live="polite">Данные сохраняются только в твоём аккаунте.</p></form><div id="examProgressSummary" class="exam-progress-summary"><article><strong>—</strong><small>Текущая готовность</small></article><article><strong>—</strong><small>Целевая готовность</small></article><article><strong>—</strong><small>Часов в неделю</small></article></div><p class="exam-progress-disclaimer">Это личная самооценка, а не официальный диагностический тест и не прогноз экзаменационного балла. Реальные результаты проверяй на пробных заданиях соответствующего экзамена.</p>';
 host.appendChild(panel);
 onAuthStateChanged(auth,async user=>{
  if(!user)return;
  const recordRef=ref(database,"examProfiles/"+user.uid+"/"+page);
  const form=document.getElementById("examProgressForm");
  const message=document.getElementById("examProgressMessage");
  const summary=document.getElementById("examProgressSummary");
  try{
   const snap=await get(recordRef);
   if(snap.exists()){
    const saved=snap.val()||{};
    for(const key of ["current","target","hours","focus","note"])if(form.elements[key]&&saved[key]!=null)form.elements[key].value=String(saved[key]);
    paint(saved);
   }
  }catch(error){console.warn("Exam profile load failed",error);message.textContent="Не удалось загрузить сохранённую цель.";}
  form.addEventListener("submit",async event=>{
   event.preventDefault();
   const values={current:Number(form.elements.current.value),target:Number(form.elements.target.value),hours:Number(form.elements.hours.value),focus:form.elements.focus.value,note:form.elements.note.value.trim(),updatedAt:Date.now()};
   if(!Number.isInteger(values.current)||values.current<1||values.current>10||!Number.isInteger(values.target)||values.target<1||values.target>10||!Number.isInteger(values.hours)||values.hours<1||values.hours>40){message.textContent="Проверь значения в полях.";return;}
   const button=form.querySelector("button[type=submit]");button.disabled=true;message.textContent="Сохраняем…";
   try{
    await set(recordRef,values);
    await push(ref(database,"examProgress/"+user.uid+"/"+page),values);
    paint(values);message.textContent="План сохранён. Возвращайся к нему и обновляй самооценку по мере подготовки.";
   }catch(error){console.error("Exam progress save failed",error);message.textContent="Не удалось сохранить план. Проверь подключение и Firebase Rules.";}
   finally{button.disabled=false;}
  });
  function paint(values){
   summary.innerHTML='<article><strong>'+values.current+'/10</strong><small>Текущая готовность</small></article><article><strong>'+values.target+'/10</strong><small>Целевая готовность</small></article><article><strong>'+values.hours+' ч</strong><small>План на неделю</small></article>';
  }
 });
}
