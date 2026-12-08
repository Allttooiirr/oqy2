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
const exams = {sat:"SAT",ielts:"IELTS",ent:"ЕНТ",nis:"НИШ",rfmsh:"РФМШ",bil:"БИЛ"};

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
    $("dashboardExamPlans").innerHTML = '<p class="sp-error">Планы подготовки временно недоступны.</p>';
  }
});

async function loadDashboard(uid) {
  const paths = ["studentTasks/"+uid,"studentGoals/"+uid,"favorites/"+uid,"applications/"+uid,"trackedGrants/"+uid,"studentPaths/"+uid];
  const snapshots = await Promise.all(paths.map(path => get(ref(database,path))));
  const [tasksSnap,examGoalsSnap,favoritesSnap,applicationsSnap,grantsSnap,pathSnap] = snapshots;
  const tasks = tasksSnap.exists() ? tasksSnap.val() : {};
  const examGoals = examGoalsSnap.exists() ? examGoalsSnap.val() : {};
  const favorites = favoritesSnap.exists() ? favoritesSnap.val() : {};
  const applications = applicationsSnap.exists() ? applicationsSnap.val() : {};
  const grants = grantsSnap.exists() ? grantsSnap.val() : {};
  const pathState = pathSnap.exists() ? pathSnap.val() : {};
  const taskEntries = Object.entries(tasks).filter(([,item]) => item && typeof item === "object");
  const activeTasks = taskEntries.filter(([,item]) => item.done !== true);
  const configuredExams = Object.keys(exams).filter(key => examGoals[key] && typeof examGoals[key] === "object" && (examGoals[key].current || examGoals[key].target || examGoals[key].focus));
  window.OQYStudyContext = Object.fromEntries(configuredExams.map(key => [exams[key], {
    current: String(examGoals[key].current || "").slice(0,80),
    target: String(examGoals[key].target || "").slice(0,80),
    sessionsPerWeek: Number(examGoals[key].days || 0),
    focus: String(examGoals[key].focus || "").slice(0,120)
  }]));
  const pathSteps = ["goal","diagnostic","plan","practice","opportunities","application"];
  const completedSteps = pathSteps.filter(key => pathState[key] === true).length;

  $("metricGoals").textContent = String(activeTasks.length);
  $("metricExamGoals").textContent = String(configuredExams.length);
  $("metricFavorites").textContent = String(Object.keys(favorites).length);
  $("metricApplications").textContent = String(Object.keys(applications).length);
  $("metricPath").textContent = completedSteps + "/" + pathSteps.length;

  renderTasks(uid,taskEntries);
  renderExamPlans(examGoals,configuredExams);
  renderDeadlines(applications,grants);
}

function renderTasks(uid,entries) {
  const list = $("dashboardGoalList");
  const active = entries.filter(([,item]) => item.done !== true).sort((a,b) => (a[1].createdAt || 0) - (b[1].createdAt || 0));
  const completed = entries.filter(([,item]) => item.done === true);
  $("goalCounter").textContent = active.length + " активных";
  if (!entries.length) {
    list.innerHTML = '<p class="sp-empty">Пока нет задач. Добавь первую цель — она появится здесь.</p>';
    return;
  }
  list.innerHTML = [...active,...completed].map(([id,item]) => {
    const deadline = item.deadline ? "Срок: " + formatDate(item.deadline) : "Без срока";
    return '<article class="dashboard-goal-item '+(item.done ? "is-done" : "")+'"><input type="checkbox" data-goal-toggle="'+esc(id)+'" '+(item.done ? "checked" : "")+' aria-label="Отметить задачу выполненной"><div><strong>'+esc(item.title || "Без названия")+'</strong><small>'+esc(item.category || "Личное")+' · '+esc(deadline)+'</small></div><button class="dashboard-goal-delete" type="button" data-goal-delete="'+esc(id)+'">Удалить</button></article>';
  }).join("");
  list.querySelectorAll("[data-goal-toggle]").forEach(input => input.addEventListener("change",async() => {
    const id=input.dataset.goalToggle,current=entries.find(([key])=>key===id)?.[1];
    if (!current) return;
    try { await set(ref(database,"studentTasks/"+uid+"/"+id),{...current,done:input.checked,updatedAt:Date.now()}); await loadDashboard(uid); }
    catch(error) { console.error(error); input.checked=!input.checked; }
  }));
  list.querySelectorAll("[data-goal-delete]").forEach(button => button.addEventListener("click",async() => {
    button.disabled=true;
    try { await remove(ref(database,"studentTasks/"+uid+"/"+button.dataset.goalDelete)); await loadDashboard(uid); }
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
    await set(push(ref(database,"studentTasks/"+uid)),{
      title,category:form.elements.category.value,deadline:form.elements.deadline.value || null,
      done:false,createdAt:Date.now()
    });
    form.reset(); message.textContent="Задача добавлена.";
    await loadDashboard(uid);
  } catch(error) {
    console.error("Goal save failed",error);
    message.textContent="Не удалось сохранить задачу. Проверь подключение.";
  } finally { button.disabled=false; }
}

function renderExamPlans(data,configured) {
  const host=$("dashboardExamPlans");
  if (!configured.length) {
    host.innerHTML='<p class="sp-empty">Ты ещё не сохранил цели подготовки. Открой страницу нужного экзамена и заполни блок «Моя цель по этому экзамену».</p>';
    return;
  }
  host.innerHTML=configured.map(key=>{
    const item=data[key]||{};
    const details=[];
    if(item.current)details.push("Сейчас: "+item.current);
    if(item.target)details.push("Цель: "+item.target);
    if(item.days)details.push(item.days+" дн./нед.");
    if(item.focus)details.push("Фокус: "+item.focus);
    return '<article class="dashboard-exam-card"><span>'+exams[key]+'</span><strong>План подготовки</strong><p>'+esc(details.join(" · ")||"Цель сохранена")+'</p><a href="'+key+'.html">Открыть план →</a></article>';
  }).join("");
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
