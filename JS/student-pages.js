"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, update, remove, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const page = document.body.dataset.page;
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
 premium: () => '<section class="sp-hero"><span class="sp-eyebrow">OQY MEMBERSHIP</span><h1>Больше инструментов для твоего образовательного пути.</h1><p>Premium-концепция OQY: расширенные рекомендации, персональные планы и удобное отслеживание целей.</p><span class="sp-status">Тарифы и оплата пока не подключены</span></section>'+cards([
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
 universities: () => '<section class="sp-hero"><span class="sp-eyebrow">UNIVERSITY DISCOVERY</span><h1>Университеты</h1><p>Исследуй университеты и сравнивай академические направления. Ссылки ведут на официальные сайты; требования и финансирование уточняй у приёмных комиссий.</p></section>'+cards([
 {tag:"США",title:"Harvard University",text:"Широкий выбор программ бакалавриата и междисциплинарное обучение.",url:"https://college.harvard.edu/"},
 {tag:"СИНГАПУР",title:"National University of Singapore",text:"Исследовательский университет с направлениями инженерии, вычислений, бизнеса и наук.",url:"https://www.nus.edu.sg/"},
 {tag:"ГОНКОНГ",title:"The University of Hong Kong",text:"Международные программы бакалавриата и широкий спектр академических направлений.",url:"https://www.hku.hk/"},
 {tag:"КАЗАХСТАН",title:"Nazarbayev University",text:"Исследовательский университет с англоязычными программами.",url:"https://nu.edu.kz/"},
 {tag:"КАЗАХСТАН",title:"KBTU",text:"Программы в области IT, инженерии, бизнеса и прикладных наук.",url:"https://kbtu.edu.kz/"},
 {tag:"РОССИЯ",title:"НИУ ВШЭ",text:"Программы по экономике, компьютерным наукам, социальным и гуманитарным направлениям.",url:"https://www.hse.ru/"}
 ])+'<p class="sp-note">Каталог — стартовая подборка, не рейтинг. Перед подачей проверь язык обучения, сроки, требования и стоимость на сайте университета.</p>',
 grants: () => '<section class="sp-hero"><span class="sp-eyebrow">FUNDING OPPORTUNITIES</span><h1>Гранты и стипендии</h1><p>Финансирование может покрывать обучение, проживание или дополнительные расходы. Всегда проверяй, что именно входит в конкретную программу.</p></section>'+cards([
 {tag:"КАЗАХСТАН",title:"Государственные образовательные гранты",text:"Конкурсное финансирование обучения в организациях высшего образования Казахстана. Условия и перечни уточняются ежегодно.",url:"https://www.gov.kz/"},
 {tag:"США",title:"Need-based financial aid",text:"Некоторые университеты США рассматривают финансовую потребность иностранных абитуриентов. Политика различается по вузам.",url:"https://college.harvard.edu/financial-aid"},
 {tag:"СИНГАПУР",title:"NUS Scholarships",text:"Университетские стипендии для поступающих на бакалавриат; критерии зависят от программы.",url:"https://www.nus.edu.sg/oam/scholarships"},
 {tag:"ЕВРОПА",title:"Stipendium Hungaricum",text:"Государственная стипендиальная программа Венгрии. Доступность зависит от страны и ежегодного конкурса.",url:"https://stipendiumhungaricum.hu/"},
 {tag:"КАЗАХСТАН",title:"Программа «Болашак»",text:"Международная стипендия с отдельными категориями и требованиями; проверь возрастные и академические критерии.",url:"https://bolashak.gov.kz/"}
 ])+'<p class="sp-note">Не отправляй документы и персональные данные через сторонние сайты без проверки официального домена. Дедлайны здесь намеренно не указаны, поскольку они меняются.</p>',
 favorites: () => '<section class="sp-hero"><span class="sp-eyebrow">SAVED ITEMS</span><h1>Избранное</h1><p>Сохраняй образовательные центры и возможности, чтобы быстро вернуться к ним позже.</p></section><section class="sp-panel"><form id="favoriteForm" class="sp-form"><label>Название центра или возможности<input name="title" required maxlength="120" placeholder="Например, образовательный центр"></label><label>Ссылка (необязательно)<input name="url" type="url" placeholder="https://..."></label><button class="sp-button" type="submit">Добавить в избранное</button></form><div id="favoriteList" class="sp-list"></div></section>',
 applications: () => '<section class="sp-hero"><span class="sp-eyebrow">APPLICATION TRACKER</span><h1>Мои заявки</h1><p>Веди личный список заявок и отмечай этапы поступления или обращения в образовательные центры.</p></section><section class="sp-panel"><form id="applicationForm" class="sp-form"><label>Название заявки<input name="title" required maxlength="140" placeholder="Например, консультация по поступлению"></label><label>Тип<select name="type"><option>Университет</option><option>Грант / стипендия</option><option>Образовательный центр</option><option>Другое</option></select></label><label>Комментарий<textarea name="note" rows="3" maxlength="500" placeholder="Дедлайн, контакт или следующий шаг"></textarea></label><button class="sp-button" type="submit">Добавить заявку</button></form><div id="applicationList" class="sp-list"></div></section>',
 profile: () => '<section class="sp-hero"><span class="sp-eyebrow">PERSONAL PROFILE</span><h1>Мой профиль</h1><p>Обновляй данные, чтобы держать образовательные цели в одном месте.</p></section><section class="sp-panel"><form id="profileForm" class="sp-form"><label>Имя<input name="name" required maxlength="80"></label><label>Город<input name="city" maxlength="80" placeholder="Актобе"></label><label>Класс<input name="grade" maxlength="30" placeholder="10 класс"></label><label>Цель / направление<input name="goal" maxlength="140" placeholder="Например, Computer Science"></label><label>Email<input name="email" type="email" disabled></label><button class="sp-button" type="submit">Сохранить изменения</button></form><p id="profileMessage" class="sp-note" aria-live="polite"></p></section>'
 };
 root.innerHTML = '<div class="sp-top"><a href="student.html">← Личный кабинет</a><span>OQY · STUDENT</span></div><h1 class="sp-page-title">'+pageTitles[page]+'</h1>'+(data[page]?data[page]():'<p>Страница не найдена.</p>');
}
renderStatic();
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
onAuthStateChanged(auth, async user => {
 if(!user){window.location.replace("login.html");return;}
 try {
  const snap=await get(ref(database,"users/"+user.uid));
  if(!snap.exists()||snap.val().role!=="student"){await signOut(auth);window.location.replace("login.html");return;}
  const profile=snap.val()||{};
  const name=profile.name||user.displayName||"Ученик";
  document.getElementById("accountName").textContent=name;
  document.getElementById("accountInitial").textContent=name.charAt(0).toUpperCase();
  document.getElementById("accountPlan").textContent=profile.plan==="premium"?"Premium":"Free";
  root.hidden=false;
  if(page==="profile"){
   const f=document.getElementById("profileForm");
   f.elements.name.value=profile.name||name;f.elements.city.value=profile.city||"";
   f.elements.grade.value=profile.grade||"";f.elements.goal.value=profile.goal||"";f.elements.email.value=user.email||"";
   f.addEventListener("submit",async e=>{e.preventDefault();const values={name:f.elements.name.value.trim(),city:f.elements.city.value.trim(),grade:f.elements.grade.value.trim(),goal:f.elements.goal.value.trim()};if(!values.name)return;await update(ref(database,"users/"+user.uid),values);await updateProfile(user,{displayName:values.name});document.getElementById("profileMessage").textContent="Профиль сохранён.";document.getElementById("accountName").textContent=values.name;document.getElementById("accountInitial").textContent=values.name[0].toUpperCase();});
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
document.getElementById("logoutButton")?.addEventListener("click",async()=>{await signOut(auth);window.location.replace("login.html");});
