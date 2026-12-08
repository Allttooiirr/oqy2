"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, update, remove, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const page = document.body.dataset.page;
const root = document.getElementById("pageContent");
const pageTitles = {
  premium:"OQY Premium", path:"Путь ученика", sat:"Подготовка к SAT", ielts:"Подготовка к IELTS",
  ent:"Подготовка к ЕНТ", nis:"Поступление в НИШ, РФМШ и БИЛ",
  universities:"Каталог университетов", grants:"Гранты и стипендии",
  favorites:"Избранное", applications:"Мои заявки", profile:"Мой профиль"
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const link = (url,label) => { let safe="#"; try { const parsed=new URL(url,window.location.origin); if(["http:","https:"].includes(parsed.protocol)) safe=parsed.href; } catch {} return '<a class="sp-link" href="'+esc(safe)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'; };
const cards = items => '<div class="sp-grid">'+items.map(x=>'<article class="sp-card"><span class="sp-tag">'+esc(x.tag)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p>'+(x.url?link(x.url,x.label||"Официальный сайт"):"")+'</article>').join("")+'</div>';

function renderStatic() {
 const data = {
 premium: () => '<section class="sp-hero"><span class="sp-eyebrow">OQY OPEN ACCESS</span><h1>Все возможности OQY доступны бесплатно.</h1><p>Для учеников нет платных тарифов и ограничений доступа. Пользуйся каталогами, подготовкой, грантами и инструментами платформы без оплаты.</p><span class="sp-status">Бесплатный доступ для каждого ученика</span></section>'+cards([
 {tag:"01 · ПЛАНИРОВАНИЕ",title:"Персональный план",text:"Структурируй подготовку, цели и сроки в одном месте."},
 {tag:"02 · ПОСТУПЛЕНИЕ",title:"Подбор возможностей",text:"Собирай университеты и программы, сравнивай требования."},
 {tag:"03 · ПРОГРЕСС",title:"Единая картина",text:"Отслеживай экзамены, заявки и важные этапы."}
 ])+'<p class="sp-note">Сейчас доступен бесплатный функционал платформы. Эта страница не списывает деньги и не активирует Premium автоматически.</p>',
 sat: () => '<section class="sp-hero"><span class="sp-eyebrow">STANDARDIZED TEST</span><h1>SAT Preparation</h1><p>SAT проверяет навыки чтения, письма и математики. Начни с диагностики, затем выстрой регулярную практику.</p></section>'+cards([
 {tag:"READING & WRITING",title:"Чтение и анализ",text:"Работай с главной мыслью, аргументацией, контекстом слов и структурой текста."},
 {tag:"READING & WRITING",title:"Грамматика и редактирование",text:"Повторяй границы предложений, согласование, пунктуацию и логические связи."},
 {tag:"MATH",title:"Алгебра и функции",text:"Линейные и квадратные уравнения, системы, функции и текстовые задачи."},
 {tag:"MATH",title:"Продвинутая математика",text:"Нелинейные выражения, геометрия, тригонометрия и анализ данных."}
 ])+'<section class="sp-panel"><h2>План на неделю</h2><ul class="sp-checks"><li>Пройди диагностический тест и запиши результат.</li><li>Разбери ошибки по Reading & Writing.</li><li>Реши 20–30 задач Math с анализом ошибок.</li><li>Повтори сложные вопросы и отметь прогресс.</li></ul><p class="sp-note">Официальная информация и материалы: '+link("https://satsuite.collegeboard.org/sat","College Board SAT Suite")+'</p></section>',
 ielts: () => '<section class="sp-hero"><span class="sp-eyebrow">ENGLISH PROFICIENCY</span><h1>IELTS Preparation</h1><p>IELTS состоит из четырёх навыков. Подготовка должна включать практику формата, развитие языка и разбор ошибок.</p></section>'+cards([
 {tag:"LISTENING",title:"Аудирование",text:"Тренируй понимание основной идеи, деталей, чисел и перефразирования."},
 {tag:"READING",title:"Чтение",text:"Развивай skimming и scanning, учись находить подтверждение ответов в тексте."},
 {tag:"WRITING",title:"Письмо",text:"Практикуй структуру ответа, ясную аргументацию, связность и точность языка."},
 {tag:"SPEAKING",title:"Говорение",text:"Отвечай развёрнуто, объясняй мнение и используй разнообразную лексику естественно."}
 ])+'<section class="sp-panel"><h2>Еженедельная практика</h2><ul class="sp-checks"><li>Один Listening practice с разбором ошибок.</li><li>Два Reading passages с таймером.</li><li>Один Writing Task 1 и один Task 2.</li><li>Две короткие Speaking-сессии с записью ответов.</li></ul><p class="sp-note">Официальная информация: '+link("https://ielts.org/","IELTS.org")+'</p></section>',
 ent: () => '<section class="sp-hero"><span class="sp-eyebrow">ҰБТ / ЕНТ</span><h1>Подготовка к ЕНТ</h1><p>Системная подготовка начинается с выбора профильных предметов, диагностики и регулярного анализа ошибок.</p></section>'+cards([
 {tag:"БАЗОВЫЕ ПРЕДМЕТЫ",title:"История Казахстана",text:"Хронология, исторические периоды, ключевые события и работа с источниками."},
 {tag:"БАЗОВЫЕ ПРЕДМЕТЫ",title:"Грамотность чтения",text:"Понимание текста, выводы, аргументы и поиск точной информации."},
 {tag:"БАЗОВЫЕ ПРЕДМЕТЫ",title:"Математическая грамотность",text:"Проценты, графики, пропорции, логика и прикладные задачи."},
 {tag:"ПРОФИЛЬ",title:"Профильные предметы",text:"Выбери комбинацию предметов в соответствии с направлением будущей специальности."}
 ])+'<section class="sp-panel"><h2>Как выстроить подготовку</h2><ol><li>Определи профильные предметы и целевую специальность.</li><li>Пройди пробный тест для определения слабых тем.</li><li>Раздели темы на недельные блоки.</li><li>Повторяй ошибки и периодически проходи полные пробники.</li></ol><p class="sp-note">Проверяй актуальные правила и даты на '+link("https://testcenter.kz/","Национальном центре тестирования")+'.</p></section>',
 nis: () => '<section class="sp-hero"><span class="sp-eyebrow">SCHOOL ADMISSION</span><h1>Поступление в НИШ, РФМШ и БИЛ</h1><p>Подготовка к конкурсному отбору требует сильной предметной базы, логического мышления и знакомства с форматом испытаний.</p></section>'+cards([
 {tag:"МАТЕМАТИКА",title:"Математическое мышление",text:"Числа, закономерности, уравнения, геометрия и нестандартные задачи."},
 {tag:"ЛОГИКА",title:"Аналитическое мышление",text:"Последовательности, таблицы, условия, пространственные и логические задачи."},
 {tag:"ЯЗЫКИ",title:"Языковая подготовка",text:"Чтение с пониманием, словарный запас, грамматика и работа с текстом."},
 {tag:"СТРАТЕГИЯ",title:"Экзаменационная практика",text:"Тренируй внимательность, распределение времени и проверку ответов."}
 ])+'<section class="sp-panel"><h2>Чек-лист абитуриента</h2><ul class="sp-checks"><li>Уточни класс поступления и условия конкретной школы.</li><li>Проверь официальный календарь и список документов.</li><li>Составь план повторения математики, логики и языков.</li><li>Регулярно решай тренировочные задания.</li></ul><p class="sp-note">Условия приёма меняются. Проверяй их на официальном сайте выбранной школы.</p></section>',
 universities: () => '<section class="sp-hero"><span class="sp-eyebrow">UNIVERSITY DISCOVERY</span><h1>100 университетов мира</h1><p>Исследуй университеты, сравнивай направления, требования и варианты финансирования. Данные — ориентир для первичного поиска; перед подачей проверяй актуальные правила на официальном сайте.</p></section><section class="sp-panel uni-catalog-panel"><div class="uni-catalog-head"><div><h2>Каталог университетов</h2><p id="uniCount" class="sp-note">Загружаем список…</p></div></div><div class="uni-filters"><label class="uni-search-label">Поиск<input id="uniSearch" type="search" placeholder="Название, город или направление…"></label><label>Страна<select id="uniCountry"><option value="">Все страны</option></select></label><label>Направление<select id="uniDirection"><option value="">Все направления</option><option>IT и Computer Science</option><option>Инженерия</option><option>Экономика и бизнес</option><option>Медицина и биология</option><option>Право и международные отношения</option><option>Естественные науки</option></select></label></div><div id="uniGrid" class="uni-grid" aria-live="polite"><p class="sp-empty">Загружаем каталог…</p></div><div id="uniPagination" class="uni-pagination"></div></section>',
 grants: () => '<section class="sp-hero"><span class="sp-eyebrow">FUNDING OPPORTUNITIES</span><h1>Гранты и стипендии</h1><p>Финансирование может покрывать обучение, проживание или дополнительные расходы. Всегда проверяй, что именно входит в конкретную программу.</p></section>'+cards([
 {tag:"КАЗАХСТАН",title:"Государственные образовательные гранты",text:"Конкурсное финансирование обучения в организациях высшего образования Казахстана. Условия и перечни уточняются ежегодно.",url:"https://www.gov.kz/"},
 {tag:"США",title:"Need-based financial aid",text:"Некоторые университеты США рассматривают финансовую потребность иностранных абитуриентов. Политика различается по вузам.",url:"https://college.harvard.edu/financial-aid"},
 {tag:"СИНГАПУР",title:"NUS Scholarships",text:"Университетские стипендии для поступающих на бакалавриат; критерии зависят от программы.",url:"https://www.nus.edu.sg/oam/scholarships"},
 {tag:"ЕВРОПА",title:"Stipendium Hungaricum",text:"Государственная стипендиальная программа Венгрии. Доступность зависит от страны и ежегодного конкурса.",url:"https://stipendiumhungaricum.hu/"},
 {tag:"КАЗАХСТАН",title:"Программа «Болашак»",text:"Международная стипендия с отдельными категориями и требованиями; проверь возрастные и академические критерии.",url:"https://bolashak.gov.kz/"}
 ])+'<p class="sp-note">Не отправляй документы и персональные данные через сторонние сайты без проверки официального домена. Дедлайны здесь намеренно не указаны, поскольку они меняются.</p>',
 favorites: () => '<section class="sp-hero"><span class="sp-eyebrow">SAVED ITEMS</span><h1>Избранное</h1><p>Сохраняй образовательные центры и возможности, чтобы быстро вернуться к ним позже.</p></section><section class="sp-panel"><form id="favoriteForm" class="sp-form"><label>Название центра или возможности<input name="title" required maxlength="120" placeholder="Например, образовательный центр"></label><label>Ссылка (необязательно)<input name="url" type="url" placeholder="https://..."></label><button class="sp-button" type="submit">Добавить в избранное</button></form><div id="favoriteList" class="sp-list"></div></section>',
 applications: () => '<section class="sp-hero"><span class="sp-eyebrow">APPLICATION TRACKER</span><h1>Мои заявки</h1><p>Веди личный список заявок и отмечай этапы поступления или обращения в образовательные центры.</p></section><section class="sp-panel"><form id="applicationForm" class="sp-form"><label>Название заявки<input name="title" required maxlength="140" placeholder="Например, консультация по поступлению"></label><label>Тип<select name="type"><option>Университет</option><option>Грант / стипендия</option><option>Образовательный центр</option><option>Другое</option></select></label><label>Комментарий<textarea name="note" rows="3" maxlength="500" placeholder="Дедлайн, контакт или следующий шаг"></textarea></label><button class="sp-button" type="submit">Добавить заявку</button></form><div id="applicationList" class="sp-list"></div></section>',
 profile: () => '<section class="sp-hero"><span class="sp-eyebrow">PERSONAL PROFILE</span><h1>Мой профиль</h1><p>Обновляй данные, чтобы держать образовательные цели в одном месте.</p></section><section class="sp-panel"><form id="profileForm" class="sp-form"><label>Имя<input name="name" required maxlength="80"></label><label>Город<input name="city" maxlength="80" placeholder="Актобе"></label><label>Класс<input name="grade" maxlength="30" placeholder="10 класс"></label><label>Цель / направление<input name="goal" maxlength="140" placeholder="Например, Computer Science"></label><label>Email<input name="email" type="email" disabled></label><button class="sp-button" type="submit">Сохранить изменения</button></form><p id="profileMessage" class="sp-note" aria-live="polite"></p></section>',
 path: () => '<section class="sp-hero"><span class="sp-eyebrow">YOUR LEARNING JOURNEY</span><h1>Твой образовательный путь</h1><p>Разбей большую цель на понятные этапы. Отмечай завершённые шаги — прогресс сохранится в твоём аккаунте.</p><div class="sp-status" id="pathProgress">Загрузка прогресса…</div></section><section class="sp-panel"><h2>Этапы твоего пути</h2><div id="pathSteps" class="sp-path-steps" aria-live="polite"></div><p class="sp-note">Выбирай следующие шаги в зависимости от своей цели. Отметки сохраняются в аккаунте OQY.</p></section>'
 };
 root.innerHTML = '<div class="sp-top"><a href="student.html">← Личный кабинет</a><span>OQY · STUDENT</span></div><h1 class="sp-page-title">'+pageTitles[page]+'</h1>'+(data[page]?data[page]():'<p>Страница не найдена.</p>');
}
renderStatic();

// Warm the next same-origin page when a user points to or tabs onto navigation.
const prefetchedPages = new Set();
function prefetchStudentPage(anchor) {
 try {
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin || !/\.html$/i.test(url.pathname) || url.pathname === window.location.pathname || prefetchedPages.has(url.href)) return;
  prefetchedPages.add(url.href);
  const hint = document.createElement("link");
  hint.rel = "prefetch";
  hint.as = "document";
  hint.href = url.href;
  document.head.appendChild(hint);
 } catch {}
}
document.querySelectorAll(".sp-nav a[href]").forEach(anchor => {
 anchor.addEventListener("pointerenter", () => prefetchStudentPage(anchor), { once: true, passive: true });
 anchor.addEventListener("focus", () => prefetchStudentPage(anchor), { once: true, passive: true });
});
function renderRows(container, values, type, uid) {
 if (!values.length) { container.innerHTML='<p class="sp-empty">Пока здесь пусто. Добавь первую запись с помощью формы выше.</p>'; return; }
 container.innerHTML=values.map(([id,v])=>'<article class="sp-row"><div><strong>'+esc(v.title||"Без названия")+'</strong><p>'+esc(v.note||v.type||"")+'</p>'+(v.url?link(v.url,"Открыть ссылку"):"")+'<small>'+esc(v.createdAt?new Date(v.createdAt).toLocaleDateString("ru-RU"):"")+'</small></div><button class="sp-remove" data-id="'+esc(id)+'" type="button">Удалить</button></article>').join("");
 container.querySelectorAll(".sp-remove").forEach(btn=>btn.addEventListener("click",async()=>{await remove(ref(database,type+"/"+uid+"/"+btn.dataset.id)); loadCollection(uid,type,container);}));
}
async function loadCollection(uid,type,container) {
 const snap=await get(ref(database,type+"/"+uid));
 const obj=snap.exists()?snap.val():{};
 renderRows(container,Object.entries(obj).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0)),type,uid);
}
// Render the page immediately. Authentication and profile hydration run in the background.
root.hidden = false;
if (page === "universities") initUniversityCatalog();

let authRun = 0;
onAuthStateChanged(auth, user => {
 const run = ++authRun;
 if (!user) {
  window.location.replace("login.html");
  return;
 }

 const initialName = user.displayName || "Ученик";
 document.getElementById("accountName").textContent = initialName;
 document.getElementById("accountInitial").textContent = initialName.charAt(0).toUpperCase();

 void hydrateStudentPage(user, run);
});

async function hydrateStudentPage(user, run) {
 try {
  const snap = await get(ref(database, "users/" + user.uid));
  if (run !== authRun) return;
  if (!snap.exists() || snap.val().role !== "student") {
   await signOut(auth);
   if (run === authRun) window.location.replace("login.html");
   return;
  }

  const profile = snap.val() || {};
  const name = profile.name || user.displayName || "Ученик";

  if (page === "path") {
   const steps = [
    ["goal", "Определи цель", "Выбери экзамен, школу или направление университета.", "profile.html"],
    ["diagnostic", "Оцени текущий уровень", "Пройди стартовую диагностику и зафиксируй результат.", "sat.html"],
    ["plan", "Составь план подготовки", "Раздели подготовку на небольшие еженедельные задачи.", "ielts.html"],
    ["practice", "Регулярно практикуйся", "Работай над слабыми темами и разбирай ошибки.", "ent.html"],
    ["opportunities", "Изучи возможности", "Сравни университеты, требования и варианты финансирования.", "universities.html"],
    ["application", "Подготовь заявку", "Проверь документы, сроки и официальные требования.", "grants.html"]
   ];
   const stateSnap = await get(ref(database, "studentPaths/" + user.uid));
   const state = stateSnap.exists() ? stateSnap.val() : {};
   const host = document.getElementById("pathSteps");
   const progress = document.getElementById("pathProgress");
   const paint = () => {
    const done = steps.filter(([id]) => state[id] === true).length;
    progress.textContent = done + " из " + steps.length + " этапов завершено · " + Math.round(done / steps.length * 100) + "%";
    host.innerHTML = steps.map(([id,title,description,url],index) => '<label class="sp-path-step"><input type="checkbox" data-path-step="' + id + '" ' + (state[id] === true ? "checked" : "") + '><span class="sp-path-number">' + (index + 1) + '</span><span class="sp-path-copy"><strong>' + esc(title) + '</strong><small>' + esc(description) + '</small><a href="' + url + '">Перейти к разделу →</a></span></label>').join("");
   };
   paint();
   host.addEventListener("change", async event => {
    const input = event.target.closest("[data-path-step]");
    if (!input) return;
    state[input.dataset.pathStep] = input.checked;
    paint();
    await update(ref(database, "studentPaths/" + user.uid), { [input.dataset.pathStep]: input.checked });
   });
  }
  document.getElementById("accountName").textContent = name;
  document.getElementById("accountInitial").textContent = name.charAt(0).toUpperCase();
  document.getElementById("accountPlan").textContent = profile.plan === "premium" ? "Premium" : "Free";

  if (page === "profile") {
   const f = document.getElementById("profileForm");
   f.elements.name.value = profile.name || name;
   f.elements.city.value = profile.city || "";
   f.elements.grade.value = profile.grade || "";
   f.elements.goal.value = profile.goal || "";
   f.elements.email.value = user.email || "";
   f.addEventListener("submit", async e => {
    e.preventDefault();
    const values = {
     name: f.elements.name.value.trim(),
     city: f.elements.city.value.trim(),
     grade: f.elements.grade.value.trim(),
     goal: f.elements.goal.value.trim()
    };
    if (!values.name) return;
    await update(ref(database, "users/" + user.uid), values);
    await updateProfile(user, { displayName: values.name });
    document.getElementById("profileMessage").textContent = "Профиль сохранён.";
    document.getElementById("accountName").textContent = values.name;
    document.getElementById("accountInitial").textContent = values.name[0].toUpperCase();
   });
  }

  if (page === "favorites" || page === "applications") {
   const type = page === "favorites" ? "favorites" : "applications";
   const form = document.getElementById(page === "favorites" ? "favoriteForm" : "applicationForm");
   const list = document.getElementById(page === "favorites" ? "favoriteList" : "applicationList");
   await loadCollection(user.uid, type, list);
   form.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get("title") || "").trim();
    if (!title) return;
    const record = { title, createdAt: Date.now() };
    if (type === "favorites") record.url = String(fd.get("url") || "").trim();
    else {
     record.type = String(fd.get("type") || "");
     record.note = String(fd.get("note") || "").trim();
    }
    await set(push(ref(database, type + "/" + user.uid)), record);
    form.reset();
    await loadCollection(user.uid, type, list);
   });
  }
 } catch (error) {
  console.error("OQY student page hydration error", error);
  const interactive = page === "profile" || page === "favorites" || page === "applications";
  if (interactive) {
   const target = document.getElementById("profileMessage") ||
    document.getElementById("favoriteList") ||
    document.getElementById("applicationList");
   if (target) target.innerHTML = '<p class="sp-error">Не удалось загрузить данные профиля. Проверь подключение и попробуй ещё раз.</p>';
  }
 }
}
document.getElementById("logoutButton")?.addEventListener("click", async () => {
 await signOut(auth);
 window.location.replace("login.html");
});

async function initUniversityCatalog(){
 const grid=document.getElementById("uniGrid"),search=document.getElementById("uniSearch"),country=document.getElementById("uniCountry"),direction=document.getElementById("uniDirection"),count=document.getElementById("uniCount"),pagination=document.getElementById("uniPagination");
 if(!grid||grid.dataset.ready==="1")return;grid.dataset.ready="1";
 let universities=[],currentPage=1;const pageSize=12;
 try{const response=await fetch("data/universities.json");if(!response.ok)throw new Error("HTTP "+response.status);universities=await response.json();[...new Set(universities.map(x=>x.country))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(name=>{const o=document.createElement("option");o.value=name;o.textContent=name;country.append(o);});}
 catch(error){console.error("University catalog load failed",error);grid.innerHTML='<p class="sp-error">Не удалось загрузить каталог. Обнови страницу или попробуй позже.</p>';count.textContent="Ошибка загрузки";return;}
 const classify=text=>{const s=text.toLowerCase();if(/computer science|computer engineering|informatics|информат|кибербезопас|software|data science|искусственн.*интеллект|робототехник/.test(s))return "IT и Computer Science";if(/инженер|engineering|машиностро|архитектур|электротехник|аэрокосм|строительств/.test(s))return "Инженерия";if(/экономик|бизнес|финанс|менеджмент|маркетинг|commerce/.test(s))return "Экономика и бизнес";if(/медицин|медицина|биолог|фармац|биомед|ветеринар|биотехнолог/.test(s))return "Медицина и биология";if(/право|международн.*отнош|политолог|юриспруденц/.test(s))return "Право и международные отношения";if(/физик|хими|математ|естественн.*наук/.test(s))return "Естественные науки";return "";};
 const flags={"Казахстан":"🇰🇿","США":"🇺🇸","Великобритания":"🇬🇧","Канада":"🇨🇦","Германия":"🇩🇪","Франция":"🇫🇷","Нидерланды":"🇳🇱","Швейцария":"🇨🇭","Южная Корея":"🇰🇷","Япония":"🇯🇵","Китай":"🇨🇳","Сингапур":"🇸🇬","Австралия":"🇦🇺","Италия":"🇮🇹","Испания":"🇪🇸","Польша":"🇵🇱","Турция":"🇹🇷","ОАЭ":"🇦🇪","Малайзия":"🇲🇾"};
 function render(){const q=search.value.trim().toLowerCase(),c=country.value,d=direction.value;const filtered=universities.filter(u=>{const hay=[u.name,u.country,u.city,u.description,u.directions,u.admission,u.funding].join(" ").toLowerCase();return(!q||hay.includes(q))&&(!c||u.country===c)&&(!d||classify(u.directions)===d);});const pages=Math.max(1,Math.ceil(filtered.length/pageSize));currentPage=Math.min(currentPage,pages);count.textContent=filtered.length+" из "+universities.length+" университетов";const visible=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize);grid.innerHTML=visible.length?visible.map(u=>'<article class="uni-card"><div class="uni-card-top"><span class="uni-flag">'+(flags[u.country]||"🌍")+'</span><span class="uni-number">№ '+String(u.id).padStart(2,"0")+'</span></div><p class="uni-location">'+esc(u.city)+", "+esc(u.country)+'</p><h3>'+esc(u.name)+'</h3><p class="uni-description">'+esc(u.description)+'</p><div class="uni-detail"><strong>Направления</strong><p>'+esc(u.directions)+'</p></div><details class="uni-details"><summary>Поступление и финансирование</summary><div class="uni-detail"><strong>Требования</strong><p>'+esc(u.admission)+'</p></div><div class="uni-detail"><strong>Гранты и стипендии</strong><p>'+esc(u.funding)+'</p></div></details><a class="uni-official" href="'+esc(u.website)+'" target="_blank" rel="noopener noreferrer">Официальный сайт <span>↗</span></a></article>').join(""):'<p class="sp-empty">По заданным фильтрам ничего не найдено. Измени запрос или выбери другую страну.</p>';pagination.innerHTML=pages>1?'<button type="button" data-page="prev" '+(currentPage===1?'disabled':'')+'>← Назад</button><span>Страница '+currentPage+' из '+pages+'</span><button type="button" data-page="next" '+(currentPage===pages?'disabled':'')+'>Далее →</button>':'';pagination.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{currentPage+=btn.dataset.page==="next"?1:-1;render();grid.scrollIntoView({behavior:"smooth",block:"start"});}));}
 [search,country,direction].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{currentPage=1;render();}));render();
}
