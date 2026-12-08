"use strict";

let page = document.body.dataset.page;
const root = document.getElementById("pageContent");
const pageTitles = {
  premium:"OQY Premium", sat:"Подготовка к SAT", ielts:"Подготовка к IELTS",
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
 profile: () => '<section class="sp-hero"><span class="sp-eyebrow">STUDENT PROFILE</span><h1>Единый профиль ученика</h1><p>Заполни образовательные данные один раз — OQY сможет учитывать их при подборе университетов, грантов и построении плана поступления.</p><span class="sp-status">Данные доступны только в твоём аккаунте</span></section><form id="profileForm" class="sp-profile-form"><section class="sp-panel"><div class="sp-profile-section-head"><span class="sp-tag">01 · ОСНОВНОЕ</span><h2>О тебе</h2><p>Минимум личных данных, необходимых для работы платформы.</p></div><div class="sp-profile-grid"><label>Имя<input name="name" required maxlength="80" autocomplete="name"></label><label>Email<input name="email" type="email" disabled></label><label>Город<input name="city" maxlength="80" placeholder="Например, Актобе"></label><label>Страна проживания<select name="residenceCountry"><option value="">Не выбрано</option><option>Казахстан</option><option>Узбекистан</option><option>Кыргызстан</option><option>Другая страна</option></select></label><label>Класс / курс<input name="grade" maxlength="30" placeholder="Например, 10 класс"></label><label>Планируемый год поступления<select name="entryYear"><option value="">Пока не определился</option><option>2027</option><option>2028</option><option>2029</option><option>2030</option><option>2031</option><option>Позже</option></select></label></div></section><section class="sp-panel"><div class="sp-profile-section-head"><span class="sp-tag">02 · ЦЕЛИ</span><h2>Образовательные цели</h2><p>Поможет ИИ и каталогу отбирать релевантные варианты.</p></div><div class="sp-profile-grid"><label>Главное направление<select name="goal"><option value="">Пока не выбрано</option><option>Информатика и программирование</option><option>Инженерия и технологии</option><option>Экономика и бизнес</option><option>Медицина и биология</option><option>Право и международные отношения</option><option>Естественные науки</option><option>Гуманитарные науки</option><option>Другое / пока не знаю</option></select></label><label>Уровень образования<select name="studyLevel"><option value="bachelor">Бакалавриат</option><option value="college">Колледж</option><option value="undecided">Пока не определился</option></select></label><label class="sp-profile-wide">Предпочитаемые страны<input name="targetCountries" maxlength="180" placeholder="Например: США, Сингапур, Италия"></label><label>Финансирование<select name="fundingNeed"><option value="full">Нужна полная стипендия</option><option value="partial">Подойдёт частичная стипендия</option><option value="any">Рассматриваю разные варианты</option><option value="self">Могу оплачивать обучение</option></select></label><label>Формат обучения<select name="studyLanguage"><option value="">Не важно / пока не знаю</option><option>Английский</option><option>Русский</option><option>Казахский</option><option>Язык страны</option></select></label></div></section><section class="sp-panel"><div class="sp-profile-section-head"><span class="sp-tag">03 · АКАДЕМИЧЕСКИЙ ПРОФИЛЬ</span><h2>Текущая подготовка</h2><p>Указывай только те результаты, которые уже есть. Необязательные поля можно оставить пустыми.</p></div><div class="sp-profile-grid"><label>Средний балл / GPA<input name="gpa" maxlength="20" placeholder="Например: 4.1 из 5"></label><label>Уровень английского<select name="englishLevel"><option value="">Не оценивал</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option><option>C2</option></select></label><label>IELTS (если сдавал)<input name="ieltsScore" inputmode="decimal" maxlength="5" placeholder="Например: 6.5"></label><label>SAT (если сдавал)<input name="satScore" inputmode="numeric" maxlength="4" placeholder="Например: 1450"></label><label>ЕНТ (если сдавал)<input name="entScore" inputmode="numeric" maxlength="3" placeholder="Например: 120"></label><label>Профильные предметы<input name="subjects" maxlength="140" placeholder="Например: математика, информатика"></label></div></section><section class="sp-panel"><div class="sp-profile-section-head"><span class="sp-tag">04 · ПЛАНИРОВАНИЕ</span><h2>Твои приоритеты</h2><p>Эти настройки помогут расставлять приоритеты в рекомендациях.</p></div><div class="sp-profile-grid"><label>Приоритет при выборе вуза<select name="universityPriority"><option value="">Не выбрано</option><option>Полное финансирование</option><option>Качество программы</option><option>Репутация университета</option><option>Безопасность и условия жизни</option><option>Возможность трудоустройства</option></select></label><label>Готовность изучать новый язык<select name="newLanguage"><option value="">Не выбрано</option><option>Да</option><option>Возможно</option><option>Предпочитаю обучение на знакомом языке</option></select></label></div></section><section class="sp-profile-save"><p id="profileMessage" class="sp-note" aria-live="polite">Изменения сохраняются в твоём аккаунте OQY.</p><button class="sp-button" type="submit">Сохранить профиль</button></section></form>
 };
 root.innerHTML = '<div class="sp-top"><a href="student.html">← Личный кабинет</a><span>OQY · STUDENT</span></div><h1 class="sp-page-title">'+pageTitles[page]+'</h1>'+(data[page]?data[page]():'<p>Страница не найдена.</p>');
}
renderStatic();

// Instant client-side navigation for content-only student sections.
// These pages share the same shell and need no full document reload.
const instantPages = new Set(["sat", "ielts", "ent", "nis", "grants", "premium"]);
const pageFiles = {
 sat:"sat.html", ielts:"ielts.html", ent:"ent.html", nis:"nis.html",
 grants:"grants.html", premium:"premium.html"
};
function activateStaticPage(nextPage, push = true) {
 if (!instantPages.has(nextPage) || !pageFiles[nextPage]) return false;
 page = nextPage;
 if (push) history.pushState({ oqyPage: page }, "", pageFiles[page]);
 renderStatic();
 document.title = (pageTitles[page] || "OQY") + " — OQY";
 document.querySelectorAll(".sp-nav a").forEach(a => {
  const active = a.getAttribute("href") === pageFiles[page];
  a.classList.toggle("active", active);
  if (active) a.setAttribute("aria-current", "page");
  else a.removeAttribute("aria-current");
 });
 root.hidden = false;
 window.scrollTo({ top: 0, behavior: "instant" });
 return true;
}
document.querySelector(".sp-nav")?.addEventListener("click", event => {
 const anchor = event.target.closest("a");
 if (!anchor || event.defaultPrevented || event.button !== 0 ||
     event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
 const target = new URL(anchor.href, location.href);
 if (target.origin !== location.origin) return;
 const nextPage = Object.keys(pageFiles).find(key => pageFiles[key] === target.pathname.split("/").pop());
 if (!nextPage || !instantPages.has(nextPage)) return;
 event.preventDefault();
 if (nextPage !== page) activateStaticPage(nextPage, true);
});
window.addEventListener("popstate", () => {
 const file = location.pathname.split("/").pop();
 const nextPage = Object.keys(pageFiles).find(key => pageFiles[key] === file);
 if (nextPage) activateStaticPage(nextPage, false);
});

// Render the page before downloading Firebase. Most student pages are static and
// must never wait for authentication/database SDKs just to show their content.
root.hidden = false;
const accountNameImmediately = document.getElementById("accountName");
if (accountNameImmediately) accountNameImmediately.textContent = "Ученик";

let auth, database;
let onAuthStateChanged, signOut;
let ref, get, set, update, remove, push, serverTimestamp;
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
function startAuthListener() {
onAuthStateChanged(auth, async user => {
 if(!user){window.location.replace("login.html");return;}
 // Restore cached profile instantly while Firebase refreshes it.
 let cachedProfile = {};
 try { cachedProfile = JSON.parse(sessionStorage.getItem("oqy-profile-"+user.uid) || "{}"); } catch {}
 const cachedName = cachedProfile.name || user.displayName || "Ученик";
 const cachedNameNode = document.getElementById("accountName");
 const cachedInitialNode = document.getElementById("accountInitial");
 const cachedPlanNode = document.getElementById("accountPlan");
 if(cachedNameNode) cachedNameNode.textContent = cachedName;
 if(cachedInitialNode) cachedInitialNode.textContent = cachedName.charAt(0).toUpperCase();
 if(cachedPlanNode) cachedPlanNode.textContent = cachedProfile.plan === "premium" ? "Premium" : "Free";
 if(page === "profile" && cachedProfile.name) {
  const cachedForm = document.getElementById("profileForm");
  if(cachedForm) Object.entries(cachedProfile).forEach(([key,value]) => { if(cachedForm.elements[key]) cachedForm.elements[key].value = value ?? ""; });
  if(cachedForm?.elements.email) cachedForm.elements.email.value = user.email || "";
 }
 try {
  const snap=await get(ref(database,"users/"+user.uid));
  if(!snap.exists()||snap.val().role!=="student"){await signOut(auth);window.location.replace("login.html");return;}
  const profile=snap.val()||{};
  try { sessionStorage.setItem("oqy-profile-"+user.uid, JSON.stringify(profile)); } catch {}
  const name=profile.name||user.displayName||"Ученик";
  const accountName=document.getElementById("accountName");
  const accountInitial=document.getElementById("accountInitial");
  const accountPlan=document.getElementById("accountPlan");
  if(accountName) accountName.textContent=name;
  if(accountInitial) accountInitial.textContent=name.charAt(0).toUpperCase();
  if(accountPlan) accountPlan.textContent=profile.plan==="premium"?"Premium":"Free";
  root.hidden=false;
  if(page==="universities") initUniversityCatalog();
  if(page==="profile"){
   const f=document.getElementById("profileForm");
   const profileFields=["name","city","residenceCountry","grade","entryYear","goal","studyLevel","targetCountries","fundingNeed","studyLanguage","gpa","englishLevel","ieltsScore","satScore","entScore","subjects","universityPriority","newLanguage"];
   f.elements.name.value=profile.name||name;
   f.elements.email.value=user.email||"";
   profileFields.filter(key=>key!=="name").forEach(key=>{if(f.elements[key])f.elements[key].value=profile[key]??"";});
   f.addEventListener("submit",async e=>{
    e.preventDefault();
    const button=f.querySelector('button[type="submit"]'),message=document.getElementById("profileMessage");
    const values={};
    profileFields.forEach(key=>{values[key]=String(f.elements[key]?.value||"").trim();});
    if(!values.name){message.textContent="Укажи имя, чтобы сохранить профиль.";return;}
    if(values.ieltsScore&&!/^(0|[1-8](\.0|\.5)?|9(\.0)?)$/.test(values.ieltsScore)){message.textContent="Проверь формат IELTS: например, 6.5.";return;}
    if(values.satScore&&(!/^\d{3,4}$/.test(values.satScore)||Number(values.satScore)>1600)){message.textContent="Проверь результат SAT (до 1600).";return;}
    if(values.entScore&&(!/^\d{1,3}$/.test(values.entScore)||Number(values.entScore)>140)){message.textContent="Проверь результат ЕНТ.";return;}
    button.disabled=true;button.textContent="Сохраняем…";message.textContent="";
    try{
     await update(ref(database,"users/"+user.uid),values);
     try { sessionStorage.setItem("oqy-profile-"+user.uid, JSON.stringify({...profile,...values})); } catch {}
     message.textContent="Профиль успешно сохранён. OQY сможет использовать эти данные для персональных рекомендаций.";
     const accountName=document.getElementById("accountName");
     const accountInitial=document.getElementById("accountInitial");
     if(accountName) accountName.textContent=values.name;
     if(accountInitial) accountInitial.textContent=values.name.charAt(0).toUpperCase();
    }catch(error){console.error("Profile save failed",error);message.textContent="Не удалось сохранить изменения. Проверь подключение и попробуй ещё раз.";}
    finally{button.disabled=false;button.textContent="Сохранить профиль";}
   });
  }
  if(page==="favorites"||page==="applications"){
   const type=page==="favorites"?"favorites":"applications";
   const form=document.getElementById(page==="favorites"?"favoriteForm":"applicationForm");
   const list=document.getElementById(page==="favorites"?"favoriteList":"applicationList");
   await loadCollection(user.uid,type,list);
   form.addEventListener("submit",async e=>{e.preventDefault();const fd=new FormData(form);const title=String(fd.get("title")||"").trim();if(!title)return;const record={title,createdAt:Date.now()};if(type==="favorites")record.url=String(fd.get("url")||"").trim();else{record.type=String(fd.get("type")||"");record.note=String(fd.get("note")||"").trim();}await set(push(ref(database,type+"/"+user.uid)),record);form.reset();await loadCollection(user.uid,type,list);});
  }
 } catch(error){console.error("OQY student page error",error);root.innerHTML+='<p class="sp-error">Не удалось загрузить данные. Проверь подключение и правила Firebase Realtime Database.</p>';root.hidden=false;}
});
}

async function initializeFirebaseInBackground() {
 try {
  const [firebaseModule, authModule, databaseModule] = await Promise.all([
   import("./firebase.js"),
   import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
   import("https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js")
  ]);
  auth = firebaseModule.auth;
  database = firebaseModule.database;
  ({ onAuthStateChanged, signOut } = authModule);
  ({ ref, get, set, update, remove, push, serverTimestamp } = databaseModule);
  startAuthListener();
  document.getElementById("logoutButton")?.addEventListener("click", async () => {
   await signOut(auth);
   window.location.replace("login.html");
  });
 } catch (error) {
  console.error("OQY Firebase background initialization failed", error);
  const accountName = document.getElementById("accountName");
  if (accountName) accountName.textContent = "Офлайн";
  if (["profile", "favorites", "applications"].includes(page)) {
   root.insertAdjacentHTML("beforeend", '<p class="sp-error">Не удалось подключиться к аккаунту. Проверь интернет и обнови страницу.</p>');
  }
 }
}

initializeFirebaseInBackground();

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
