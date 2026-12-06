"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, update, set } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const state = document.getElementById("adminState");
const content = document.getElementById("adminContent");
const list = document.getElementById("applicationsList");
const subscriptions = document.getElementById("subscriptionsList");
const filter = document.getElementById("statusFilter");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const statusText = {pending:"Ожидает",approved:"Одобрена",rejected:"Отклонена"};
let applications = {}, plans = {};
const dateText = value => value ? new Date(value).toLocaleDateString("ru-RU") : "—";

onAuthStateChanged(auth, async user => {
  if (!user) { window.location.replace("login.html"); return; }
  try {
    const profile = await get(ref(database, "users/" + user.uid));
    if (!profile.exists() || profile.val()?.role !== "admin") {
      state.textContent = "Доступ закрыт. Эта страница доступна только администратору OQY.";
      return;
    }
    state.hidden = true;
    content.hidden = false;
    await refresh();
  } catch (error) {
    console.error("Admin access check failed", error);
    state.textContent = "Не удалось проверить права доступа. Проверьте Firebase Rules.";
  }
});

async function refresh() {
  const [appsSnap, subsSnap] = await Promise.all([
    get(ref(database, "centerApplications")),
    get(ref(database, "centerSubscriptions"))
  ]);
  applications = appsSnap.exists() ? appsSnap.val() : {};
  plans = subsSnap.exists() ? subsSnap.val() : {};
  const values = Object.values(applications);
  const pending = values.filter(x => x.status === "pending").length;
  document.getElementById("adminStats").innerHTML = [
    ["Всего заявок", values.length], ["Ожидают ответа", pending], ["Активных размещений", Object.values(plans).filter(x => x.subscriptionStatus === "active").length]
  ].map(([label,value]) => '<article class="adm-stat"><small>'+label+'</small><strong>'+value+'</strong></article>').join("");
  renderApplications();
  renderSubscriptions();
}
function renderApplications() {
  const entries = Object.entries(applications).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0))
    .filter(([,v]) => filter.value === "all" || (v.status || "pending") === filter.value);
  if (!entries.length) { list.innerHTML = '<div class="adm-empty">Заявок с таким статусом пока нет.</div>'; return; }
  list.innerHTML = entries.map(([id,v]) => '<article class="adm-card" data-id="'+esc(id)+'"><div class="adm-card-head"><div><h3>'+esc(v.centerName)+'</h3><div class="adm-meta">'+esc(v.city)+' · '+esc(v.plan)+' · '+dateText(v.createdAt)+'</div></div><span class="adm-status '+esc(v.status||"pending")+'">'+(statusText[v.status||"pending"]||"Ожидает")+'</span></div><div class="adm-details"><div><b>Контакт:</b> '+esc(v.contactName)+'</div><div><b>Телефон:</b> '+esc(v.phone)+'</div><div><b>Email:</b> '+esc(v.email||"—")+'</div><div><b>Сайт:</b> '+esc(v.link||"—")+'</div><div><b>Тариф:</b> '+esc(v.plan)+'</div><div><b>Описание:</b> '+esc(v.description||"—")+'</div></div><div class="adm-actions"><select data-status aria-label="Статус заявки"><option value="pending" '+((v.status||"pending")==="pending"?"selected":"")+'>Ожидает</option><option value="approved" '+(v.status==="approved"?"selected":"")+'>Одобрить</option><option value="rejected" '+(v.status==="rejected"?"selected":"")+'>Отклонить</option></select><button type="button" data-save>Сохранить статус</button><button type="button" data-activate>Подтвердить оплату и активировать</button></div></article>').join("");
  list.querySelectorAll(".adm-card").forEach(card => {
    const id = card.dataset.id;
    card.querySelector("[data-save]").addEventListener("click", async () => {
      const statusValue = card.querySelector("[data-status]").value;
      await update(ref(database, "centerApplications/" + id), {status:statusValue, updatedAt:Date.now()});
      await refresh();
    });
    card.querySelector("[data-activate]").addEventListener("click", async () => {
      const v = applications[id];
      if (!confirm("Подтверждаешь, что оплата от центра действительно поступила?")) return;
      const start = Date.now(), end = start + 30*24*60*60*1000;
      await set(ref(database, "centerSubscriptions/" + id), {
        applicationId:id, centerName:v.centerName, city:v.city, phone:v.phone,
        plan:v.plan, subscriptionStatus:"active", subscriptionStart:start,
        subscriptionEnd:end, published:false, updatedAt:Date.now()
      });
      await update(ref(database, "centerApplications/" + id), {status:"approved", updatedAt:Date.now()});
      await refresh();
    });
  });
}
function renderSubscriptions() {
  const entries = Object.entries(plans).sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0));
  if (!entries.length) { subscriptions.innerHTML = '<div class="adm-empty">Размещений пока нет. Одобрите заявку и создайте первое размещение.</div>'; return; }
  subscriptions.innerHTML = entries.map(([id,v]) => '<article class="adm-card"><div class="adm-card-head"><div><h3>'+esc(v.centerName)+'</h3><div class="adm-meta">'+esc(v.city)+' · '+esc(v.plan)+'</div></div><span class="adm-status '+(v.subscriptionStatus==="active"?"approved":"rejected")+'">'+(v.subscriptionStatus==="active"?"Активна":v.subscriptionStatus==="expired"?"Истекла":"Приостановлена")+'</span></div><div class="adm-details"><div><b>Начало:</b> '+dateText(v.subscriptionStart)+'</div><div><b>Окончание:</b> '+dateText(v.subscriptionEnd)+'</div><div><b>Публикация:</b> '+(v.published?"В каталоге":"Не опубликовано")+'</div></div><div class="adm-actions"><select data-sub-status><option value="active" '+(v.subscriptionStatus==="active"?"selected":"")+'>Активна</option><option value="paused" '+(v.subscriptionStatus==="paused"?"selected":"")+'>Приостановлена</option><option value="expired" '+(v.subscriptionStatus==="expired"?"selected":"")+'>Истекла</option></select><input data-end type="date" value="'+new Date(v.subscriptionEnd||Date.now()).toISOString().slice(0,10)+'" aria-label="Дата окончания подписки"><button data-sub-save type="button">Обновить</button></div></article>').join("");
  subscriptions.querySelectorAll(".adm-card").forEach((card,index) => {
    const id = entries[index][0];
    card.querySelector("[data-sub-save]").addEventListener("click", async () => {
      const statusValue = card.querySelector("[data-sub-status]").value;
      const endValue = new Date(card.querySelector("[data-end]").value + "T23:59:59").getTime();
      await update(ref(database, "centerSubscriptions/" + id), {subscriptionStatus:statusValue, subscriptionEnd:endValue, updatedAt:Date.now()});
      await refresh();
    });
  });
}
filter.addEventListener("change", renderApplications);
document.getElementById("adminLogout").addEventListener("click", async () => { await signOut(auth); window.location.replace("login.html"); });