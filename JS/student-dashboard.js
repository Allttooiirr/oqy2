"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, push, remove } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const formatDate = value => {
  if (!value) return "Без срока";
  const date = new Date(value + "T00:00:00");
  return Number.isNaN(date.getTime()) ? "Дата не указана" : date.toLocaleDateString("ru-RU",{day:"numeric",month:"short",year:"numeric"});
};
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const daysUntil = value => Math.ceil((new Date(value + "T00:00:00").getTime() - today().getTime()) / 86400000);

$("dashboardGoalForm").addEventListener("submit",event => addGoal(event,auth.currentUser?.uid));

onAuthStateChanged(auth, async user => {
  if (!user) { window.location.replace("login.html"); return; }
  $("accountName").textContent = user.displayName || "Ученик";
  $("accountInitial").textContent = (user.displayName || "У").charAt(0).toUpperCase();
  try {
    const profileSnap = await get(ref(database,"users/" + user.uid));
    if (!profileSnap.exists() || profileSnap.val()?.role !== "student") {
      await signOut(auth);
      window.location.replace("login.html");
      return;
    }
    const profile = profileSnap.val() || {};
    const name = profile.name || user.displayName || "Ученик";
    $("accountName").textContent = name;
    $("accountInitial").textContent = name.charAt(0).toUpperCase();
    $("accountPlan").textContent = profile.plan === "premium" ? "Premium" : "Free";
    $("dashboardName").textContent = name.split(/\s+/)[0];
    await loadDashboard(user.uid);
  } catch (error) {
    console.error("OQY dashboard load failed",error);
    $("dashboardGoalList").innerHTML = '<p class="sp-error">Не удалось загрузить данные. Проверь подключение и обнови страницу.</p>';
    $("dashboardDeadlines").innerHTML = '<p class="sp-error">Дедлайны временно недоступны.</p>';
  }
});

async function loadDashboard(uid) {
  const paths = ["studentGoals/" + uid,"favorites/" + uid,"applications/" + uid,"trackedGrants/" + uid,"studentPaths/" + uid];
  const snapshots = await Promise.all(paths.map(path => get(ref(database,path))));
  const [goalsSnap,favoritesSnap,applicationsSnap,grantsSnap,pathSnap] = snapshots;
  const goals = goalsSnap.exists() ? goalsSnap.val() : {};
  const favorites = favoritesSnap.exists() ? favoritesSnap.val() : {};
  const applications = applicationsSnap.exists() ? applicationsSnap.val() : {};
  const grants = grantsSnap.exists() ? grantsSnap.val() : {};
  const pathState = pathSnap.exists() ? pathSnap.val() : {};
  const goalEntries = Object.entries(goals).filter(([,item]) => item && typeof item === "object");
  const activeGoals = goalEntries.filter(([,item]) => item.done !== true);
  const pathSteps = ["goal","diagnostic","plan","practice","opportunities","application"];
  const completedSteps = pathSteps.filter(key => pathState[key] === true).length;

  $("metricGoals").textContent = String(activeGoals.length);
  $("metricFavorites").textContent = String(Object.keys(favorites).length);
  $("metricApplications").textContent = String(Object.keys(applications).length);
  $("metricPath").textContent = completedSteps + "/" + pathSteps.length;

  renderGoals(uid,goalEntries);
  renderDeadlines(applications,grants);
}

function renderGoals(uid,entries) {
  const list = $("dashboardGoalList");
  const active = entries.filter(([,item]) => item.done !== true).sort((a,b) => (a[1].createdAt || 0) - (b[1].createdAt || 0));
  const completed = entries.filter(([,item]) => item.done === true);
  $("goalCounter").textContent = active.length + " активных";
  if (!entries.length) {
    list.innerHTML = '<p class="sp-empty">Пока нет задач. Добавь первую цель — она появится здесь.</p>';
    return;
  }
  const sorted = [...active,...completed];
  list.innerHTML = sorted.map(([id,item]) => {
    const deadline = item.deadline ? "Срок: " + formatDate(item.deadline) : "Без срока";
    return '<article class="dashboard-goal-item '+(item.done ? "is-done" : "")+'"><input type="checkbox" data-goal-toggle="'+esc(id)+'" '+(item.done ? "checked" : "")+' aria-label="Отметить задачу выполненной"><div><strong>'+esc(item.title || "Без названия")+'</strong><small>'+esc(item.category || "Личное")+' · '+esc(deadline)+'</small></div><button class="dashboard-goal-delete" type="button" data-goal-delete="'+esc(id)+'">Удалить</button></article>';
  }).join("");
  list.querySelectorAll("[data-goal-toggle]").forEach(input => input.addEventListener("change",async() => {
    const id=input.dataset.goalToggle;
    const current=entries.find(([key])=>key===id)?.[1];
    if (!current) return;
    try { await set(ref(database,"studentGoals/"+uid+"/"+id),{...current,done:input.checked,updatedAt:Date.now()}); await loadDashboard(uid); }
    catch(error) { console.error(error); input.checked=!input.checked; }
  }));
  list.querySelectorAll("[data-goal-delete]").forEach(button => button.addEventListener("click",async() => {
    button.disabled=true;
    try { await remove(ref(database,"studentGoals/"+uid+"/"+button.dataset.goalDelete)); await loadDashboard(uid); }
    catch(error) { console.error(error); button.disabled=false; }
  }));
}

async function addGoal(event,uid) {
  event.preventDefault();
  if (!uid) return;
  const form=event.currentTarget,button=form.querySelector("button[type=submit]"),message=$("goalFormMessage");
  const title=form.elements.title.value.trim();
  if (!title) return;
  button.disabled=true; message.textContent="Сохраняем…";
  try {
    await set(push(ref(database,"studentGoals/"+uid)),{
      title,category:form.elements.category.value,deadline:form.elements.deadline.value || null,
      done:false,createdAt:Date.now()
    });
    form.reset(); message.textContent="Цель добавлена.";
    await loadDashboard(uid);
  } catch(error) {
    console.error("Goal save failed",error);
    message.textContent="Не удалось сохранить задачу. Проверь подключение.";
  } finally { button.disabled=false; }
}

function renderDeadlines(applications,grants) {
  const entries=[
    ...Object.entries(applications).map(([id,item])=>({id,item,kind:"Заявка"})),
    ...Object.entries(grants).map(([id,item])=>({id,item,kind:"Грант"}))
  ].filter(entry => entry.item?.deadline && /^\d{4}-\d{2}-\d{2}$/.test(entry.item.deadline))
   .map(entry=>({...entry,days:daysUntil(entry.item.deadline)}))
   .filter(entry=>entry.days>=0)
   .sort((a,b)=>a.days-b.days).slice(0,6);
  const host=$("dashboardDeadlines");
  if (!entries.length) {
    host.innerHTML='<p class="sp-empty">Пока нет подтверждённых ближайших дедлайнов. Добавь срок к заявке или начни отслеживать программу с известной датой.</p>';
    return;
  }
  host.innerHTML=entries.map(entry=>{
    const state=entry.days<=7?"is-soon":"";
    const when=entry.days===0?"Сегодня":entry.days===1?"Завтра":"Через "+entry.days+" дн.";
    return '<article class="dashboard-deadline '+state+'"><strong>'+esc(entry.item.title || "Без названия")+'</strong><small>'+esc(entry.kind)+' · '+esc(formatDate(entry.item.deadline))+' · '+when+'</small></article>';
  }).join("");
}

$("logoutButton").addEventListener("click",async()=>{
  try { await signOut(auth); window.location.replace("login.html"); }
  catch(error) { console.error("Logout failed",error); }
});
