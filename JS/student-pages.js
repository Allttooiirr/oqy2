"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get, set, update, remove, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const page = document.body.dataset.page;
const root = document.getElementById("pageContent");
const pageTitles = {
  premium:"OQY Premium", path:"Путь ученика", sat:"Подготовка к SAT", ielts:"Подготовка к IELTS",
  ent:"Подготовка к ЕНТ", nis:"Поступление в НИШ", rfmsh:"Поступление в РФМШ", bil:"Поступление в БИЛ",
  universities:"Каталог университетов", university:"Страница университета", grants:"Гранты и стипендии",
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
 nis: () => '<section class="sp-hero"><span class="sp-eyebrow">NIS ADMISSION</span><h1>Подготовка к НИШ</h1><p>Конкурсный отбор в Назарбаев Интеллектуальные школы. Формат зависит от класса и учебного года — ниже приведена структура для набора в 7 класс на 2027–2028 учебный год.</p></section>'+cards([{tag:"ДЕНЬ 1",title:"Естественно-математический тест",text:"Математика — 40 заданий; количественные характеристики — 60; естествознание — 20. Всего 120 заданий за 120 минут."},{tag:"ДЕНЬ 2",title:"Языковой тест",text:"Русский, казахский и английский языки — по 20 заданий. Продолжительность тестирования — 120 минут."},{tag:"ПОДАЧА",title:"Документы и конкурс",text:"Проверь класс поступления, список документов, даты и процедуру регистрации в официальном разделе NIS."}])+'<section class="sp-panel"><h2>Подготовка</h2><ul class="sp-checks"><li>Повторяй математику и работу с количественными данными.</li><li>Тренируй анализ естественно-научных текстов и задач.</li><li>Развивай чтение и языковые навыки на казахском, русском и английском.</li><li>Решай задания в условиях ограниченного времени и анализируй ошибки.</li></ul><p class="sp-note">Структура и даты могут меняться по году набора. Сверяй информацию с официальным буклетом.</p><p><a class="sp-link" href="https://www.nis.edu.kz/ru/page/konkurs-zoninde-xabarlama" target="_blank" rel="noopener noreferrer">Официальные объявления NIS ↗</a></p><p><a class="sp-link" href="https://www.nis.edu.kz/storage/files/01M59XF33AGWBKB83F4HR4YDPA.pdf" target="_blank" rel="noopener noreferrer">Информационный буклет для претендентов ↗</a></p></section>',
 rfmsh: () => '<section class="sp-hero"><span class="sp-eyebrow">FIZMAT ADMISSION</span><h1>Подготовка к РФМШ</h1><p>Республиканская физико-математическая школа проводит конкурсный отбор. Требования зависят от класса и текущего набора.</p></section>'+cards([{tag:"7 КЛАСС",title:"Математика и логика",text:"Официальная информация РФМШ указывает на проверку математических знаний и логического мышления."},{tag:"8 КЛАСС",title:"Алгебра, геометрия и физика",text:"Для поступающих в 8 класс проверяются знания по алгебре, геометрии и физике."},{tag:"ФОРМАТ",title:"Экзамен и регистрация",text:"В объявлении набора 2027–2028 указан экзамен из 30 заданий, 120 минут и дополнительные 15 минут на заполнение бланка. Сверяй требования для своего класса."}])+'<section class="sp-panel"><h2>План подготовки</h2><ul class="sp-checks"><li>Закрой пробелы по математике и алгебре.</li><li>Решай задачи на логику и нестандартное мышление.</li><li>Для 8 класса отдельно повторяй геометрию и физику.</li><li>Проверь актуальные документы, сроки и формат на сайте приёмной комиссии.</li></ul><p><a class="sp-link" href="https://admissions.fizmat.kz/" target="_blank" rel="noopener noreferrer">Официальная приёмная комиссия РФМШ ↗</a></p><p><a class="sp-link" href="https://astana.fizmat.kz/ru/news/konkursnyj-otbor-na-2027-2028-uchebnyj-god-otkryta-onlajn-registracziya/" target="_blank" rel="noopener noreferrer">Объявление о наборе 2027–2028 ↗</a></p></section>',
 bil: () => '<section class="sp-hero"><span class="sp-eyebrow">BIL ADMISSION</span><h1>Подготовка к БИЛ</h1><p>Білім-Инновация лицейлеріне қабылдау конкурс арқылы жүргізіледі. Ресми сайтта тестілеудің екі негізгі блогы көрсетілген.</p></section>'+cards([{tag:"БЛОК 1",title:"Математика және логика",text:"Математические знания, закономерности, логические рассуждения и решение задач."},{tag:"БЛОК 2",title:"Грамотность чтения",text:"Понимание текста, поиск информации, выводы и анализ содержания."},{tag:"РЕГИСТРАЦИЯ",title:"Конкурсный отбор",text:"Регистрация на вступительный экзамен проводится через официальный портал bilemtihan.kz. Точные даты, задания и правила проверяй перед набором."}])+'<section class="sp-panel"><h2>План подготовки</h2><ul class="sp-checks"><li>Укрепляй базовую математику.</li><li>Практикуй логические задачи и последовательности.</li><li>Читайте тексты и отвечай на вопросы по смыслу и деталям.</li><li>Отрабатывай тайм-менеджмент на пробных вариантах.</li></ul><p><a class="sp-link" href="https://bil.edu.kz/?lang=ru" target="_blank" rel="noopener noreferrer">Официальный сайт БИЛ ↗</a></p><p><a class="sp-link" href="https://bilemtihan.kz/" target="_blank" rel="noopener noreferrer">Регистрация на вступительный экзамен ↗</a></p></section>',
 universities: () => '<section class="sp-hero"><span class="sp-eyebrow">GRANTPATH · UNIVERSITY DISCOVERY</span><h1>Университеты и финансирование</h1><p>Сравнивай университеты, проверяй требования и изучай официальные источники. Неподтверждённые цены и условия помечены отдельно.</p><div class="sp-status">100 записей · финансовые данные требуют проверки</div></section><section class="sp-panel uni-catalog-panel"><div class="uni-catalog-head"><div><h2>Каталог университетов</h2><p id="uniCount" class="sp-note">Загружаем список…</p></div></div><div class="uni-filters"><label class="uni-search-label">Поиск<input id="uniSearch" type="search" placeholder="Название, город или направление…"></label><label>Страна<select id="uniCountry"><option value="">Все страны</option></select></label><label>Направление<select id="uniDirection"><option value="">Все направления</option><option>IT и Computer Science</option><option>Инженерия</option><option>Экономика и бизнес</option><option>Медицина и биология</option><option>Право и международные отношения</option><option>Естественные науки</option></select></label><label>Проверка<select id="uniVerification"><option value="">Любой статус</option><option value="verified">Проверено</option><option value="requires-review">Требует проверки</option></select></label><label>Финансирование<select id="uniFunding"><option value="">Любое</option><option value="yes">Есть связанная программа</option><option value="no">Нет связанной записи</option></select></label></div><div class="uni-tools"><label>Годовая стоимость, максимум<input id="uniMaxCost" type="number" min="0" placeholder="Оставь пустым, если без фильтра"></label><span class="sp-note">У записей без подтверждённой стоимости фильтр не предполагает нулевую цену.</span></div><div id="uniComparePanel" class="sp-panel" hidden><h3>Сравнение университетов</h3><div id="uniCompareTable"></div></div><div id="uniGrid" class="uni-grid" aria-live="polite"><p class="sp-empty">Загружаем каталог…</p></div><div id="uniPagination" class="uni-pagination"></div><section class="uni-calculator"><h3>Калькулятор стоимости после финансирования</h3><p>Введи подтверждённую стоимость и сумму гранта в одной валюте. Калькулятор не подставляет неподтверждённые значения автоматически.</p><div class="uni-calc-fields"><label>Стоимость за год<input id="uniAnnualCost" type="number" min="0" step="0.01" placeholder="Например, 12000"></label><label>Финансирование за год<input id="uniAward" type="number" min="0" step="0.01" placeholder="Например, 8000"></label><label>Валюта<input id="uniCurrency" maxlength="8" placeholder="USD, EUR, KZT"></label></div><strong id="uniCalcResult" aria-live="polite">Заполни все три поля для расчёта.</strong></section><p class="sp-note">Все цены и требования необходимо уточнять на официальных сайтах. Для каждой записи отдельно отображается статус проверки.</p></section>',
 university: () => '<section id="universityDetail" class="sp-panel"><p class="sp-empty">Загружаем профиль университета…</p></section>',
 grants: () => '<section class="sp-hero"><span class="sp-eyebrow">GRANTPATH · FUNDING</span><h1>Гранты и стипендии</h1><p>Сравнивай программы по подтверждённому покрытию, требованиям и официальным источникам. Отсутствующие сведения не заменяются догадками.</p><div class="sp-status">5 программ · данные с разным статусом проверки</div></section><section class="sp-panel"><div class="uni-filters"><label>Поиск<input id="grantSearch" type="search" placeholder="Название, страна или провайдер"></label><label>Страна<select id="grantCountry"><option value="">Все страны</option></select></label><label>Тип финансирования<select id="grantType"><option value="">Любой тип</option><option value="full">Комплексная стипендия</option><option value="partial">Частичное покрытие</option><option value="unknown">Покрытие не определено</option></select></label><label>Покрывает<select id="grantCoverage"><option value="">Любые расходы</option><option value="tuition">Обучение</option><option value="housing">Проживание</option><option value="living">Ежедневные расходы</option><option value="travel">Перелёт</option></select></label><label>Минимальное покрытие tuition<select id="grantPercent"><option value="">Любой процент</option><option value="50">От 50%</option><option value="75">От 75%</option><option value="100">100%</option></select></label></div><div id="grantGrid" class="sp-grid" aria-live="polite"><p class="sp-empty">Загружаем программы…</p></div><p class="sp-note">Статус «Проверен источник» означает, что ссылка ведёт на официальный ресурс; это не подтверждает открытый набор или право конкретного кандидата на стипендию.</p></section>',
 favorites: () => '<section class="sp-hero"><span class="sp-eyebrow">SAVED ITEMS</span><h1>Избранное</h1><p>Сохраняй образовательные центры и возможности, чтобы быстро вернуться к ним позже.</p></section><section class="sp-panel"><form id="favoriteForm" class="sp-form"><label>Название центра или возможности<input name="title" required maxlength="120" placeholder="Например, образовательный центр"></label><label>Ссылка (необязательно)<input name="url" type="url" placeholder="https://..."></label><button class="sp-button" type="submit">Добавить в избранное</button></form><div id="favoriteList" class="sp-list"></div></section>',
 applications: () => '<section class="sp-hero"><span class="sp-eyebrow">APPLICATION TRACKER</span><h1>Мои заявки</h1><p>Веди личный список заявок и отмечай этапы поступления или обращения в образовательные центры.</p></section><section class="sp-panel"><form id="applicationForm" class="sp-form"><label>Название заявки<input name="title" required maxlength="140" placeholder="Например, консультация по поступлению"></label><label>Тип<select name="type"><option>Университет</option><option>Грант / стипендия</option><option>Образовательный центр</option><option>Другое</option></select></label><label>Комментарий<textarea name="note" rows="3" maxlength="500" placeholder="Документы, следующий шаг или заметка"></textarea></label><label>Дедлайн (необязательно)<input name="deadline" type="date"></label><label class="sp-reminder-option"><input name="reminder" type="checkbox" checked> Показывать напоминание в OQY</label><button class="sp-button" type="submit">Добавить заявку</button></form><div id="deadlineNotice" class="sp-deadline-notice" aria-live="polite"></div><button id="enableDeadlineNotifications" class="sp-secondary-button" type="button">Включить уведомления браузера</button><div id="applicationList" class="sp-list"></div></section>',
 profile: () => '<section class="sp-hero"><span class="sp-eyebrow">PERSONAL PROFILE</span><h1>Мой профиль</h1><p>Обновляй данные, чтобы держать образовательные цели в одном месте.</p></section><section class="sp-panel"><form id="profileForm" class="sp-form"><label>Имя<input name="name" required maxlength="80"></label><label>Город<input name="city" maxlength="80" placeholder="Актобе"></label><label>Класс<input name="grade" maxlength="30" placeholder="10 класс"></label><label>Цель / направление<input name="goal" maxlength="140" placeholder="Например, Computer Science"></label><label>Email<input name="email" type="email" disabled></label><button class="sp-button" type="submit">Сохранить изменения</button></form><p id="profileMessage" class="sp-note" aria-live="polite"></p></section>',
 path: () => '<section class="sp-hero"><span class="sp-eyebrow">YOUR LEARNING JOURNEY</span><h1>Твой образовательный путь</h1><p>Разбей большую цель на понятные этапы. Отмечай завершённые шаги — прогресс сохранится в твоём аккаунте.</p><div class="sp-status" id="pathProgress">Загрузка прогресса…</div></section><section class="sp-panel"><h2>Этапы твоего пути</h2><div id="pathSteps" class="sp-path-steps" aria-live="polite"></div><p class="sp-note">Выбирай следующие шаги в зависимости от своей цели. Отметки сохраняются в аккаунте OQY.</p></section>'
 };
 root.innerHTML = '<div class="sp-top"><a href="student.html">← Личный кабинет</a><span>OQY · STUDENT</span></div><h1 class="sp-page-title">'+pageTitles[page]+'</h1>'+(data[page]?data[page]():'<p>Страница не найдена.</p>');
}
renderStatic();

const examDetails={
 sat:'<section class="sp-panel"><h2>Структура цифрового SAT</h2><div class="sp-grid"><article class="sp-card"><h3>Reading and Writing</h3><p>64 минуты · 54 вопроса · два адаптивных модуля по 32 минуты</p></article><article class="sp-card"><h3>Math</h3><p>70 минут · 44 вопроса · два адаптивных модуля по 35 минут</p></article></div><p>Всего 2 часа 14 минут и 98 вопросов. Второй модуль каждого раздела адаптируется к результату первого. Итоговая шкала SAT — 400–1600; оценка зависит от адаптивной модели, а не только от числа правильных ответов.</p><p><a class="sp-link" href="https://satsuite.collegeboard.org/sat/whats-on-the-test/structure" target="_blank" rel="noopener noreferrer">Структура SAT — College Board ↗</a> · <a class="sp-link" href="https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated" target="_blank" rel="noopener noreferrer">Как рассчитывается балл ↗</a></p></section>',
 ielts:'<section class="sp-panel"><h2>Структура IELTS Academic</h2><div class="sp-grid"><article class="sp-card"><h3>Listening</h3><p>Около 30 минут · 4 части · 40 вопросов</p></article><article class="sp-card"><h3>Reading</h3><p>60 минут · 3 текста/раздела · 40 вопросов</p></article><article class="sp-card"><h3>Writing</h3><p>60 минут · Task 1 и Task 2</p></article><article class="sp-card"><h3>Speaking</h3><p>11–14 минут · интервью в три части</p></article></div><p>Общая продолжительность — около 2 часов 45 минут. Каждый навык оценивается по шкале 0–9; общий балл — среднее четырёх компонентов, округлённое до ближайшей половины балла. Для Writing оцениваются выполнение задания/ответ, связность, лексика и грамматический диапазон/точность; для Speaking — беглость и связность, лексика, грамматика и произношение.</p><p><a class="sp-link" href="https://www.ielts.org/take-a-test/test-types/ielts-academic-test" target="_blank" rel="noopener noreferrer">Формат IELTS Academic ↗</a> · <a class="sp-link" href="https://www.ielts.org/take-a-test/your-results/ielts-scoring-in-detail" target="_blank" rel="noopener noreferrer">Критерии оценивания ↗</a></p></section>',
 ent:'<section class="sp-panel"><h2>Формат ЕНТ для полного срока обучения</h2><p>В формате, опубликованном Национальным центром тестирования: 5 предметов, 120 заданий, максимум 140 баллов, 240 минут.</p><div class="sp-grid"><article class="sp-card"><h3>Обязательные предметы</h3><p>Математическая грамотность — 10 заданий; грамотность чтения — 10; история Казахстана — 20.</p></article><article class="sp-card"><h3>Два профильных предмета</h3><p>По 40 заданий на каждый предмет. Комбинация выбирается в зависимости от группы образовательных программ.</p></article></div><p>В профильных предметах используются задания с одним ответом, контекстные задания, задания на соответствие и задания с одним или несколькими правильными ответами. Пороговые значения и комбинации предметов проверяй для своего набора.</p><p><a class="sp-link" href="https://new.testcenter.kz/?lang=ru&page_id=15074" target="_blank" rel="noopener noreferrer">Официальный формат ЕНТ — НЦТ ↗</a></p></section>',
 nis:'<section class="sp-panel"><h2>Структура отбора в 7 класс NIS · 2027–2028</h2><p>По информационному буклету NIS конкурсное тестирование проходит в течение двух дней.</p><div class="sp-grid"><article class="sp-card"><h3>День 1 · 120 минут</h3><p>Математика — 40 заданий; количественные характеристики — 60; естествознание — 20.</p></article><article class="sp-card"><h3>День 2 · 120 минут</h3><p>Языковой тест: русский, казахский и английский языки — по 20 заданий.</p></article></div><p>Эти сведения относятся к указанному набору в 7 класс на 2027–2028 год. Для других классов и лет формат может отличаться.</p><p><a class="sp-link" href="https://www.nis.edu.kz/storage/files/01M59XF33AGWBKB83F4HR4YDPA.pdf" target="_blank" rel="noopener noreferrer">Официальная памятка NIS ↗</a></p></section>'
};
if(examDetails[page])root.insertAdjacentHTML("beforeend",examDetails[page]);
if(["sat","ielts","ent","nis","rfmsh","bil"].includes(page)){
 const goalPanel='<section class="sp-panel sp-exam-goal"><span class="sp-eyebrow">PERSONAL STUDY PLAN</span><h2>Моя цель по этому экзамену</h2><p>Запиши текущий уровень, желаемый результат и удобную частоту занятий. OQY сохранит цель в твоём аккаунте.</p><form id="examGoalForm" class="sp-form"><label>Текущий уровень / результат<input name="current" maxlength="80" placeholder="Например, пробный результат или уровень"></label><label>Целевой результат<input name="target" maxlength="80" placeholder="К чему хочешь прийти"></label><label>Удобные занятия в неделю<select name="days"><option value="1">1 день</option><option value="2">2 дня</option><option value="3" selected>3 дня</option><option value="4">4 дня</option><option value="5">5 дней</option></select></label><label>Главная тема для улучшения<input name="focus" maxlength="120" placeholder="Например, алгебра или speaking"></label><button class="sp-button" type="submit">Сохранить цель</button></form><p id="examGoalMessage" class="sp-note" aria-live="polite"></p></section>';
 root.insertAdjacentHTML("beforeend",goalPanel);
}

if (["sat","ielts","ent","nis","rfmsh","bil"].includes(page)) {
 const trackMap={sat:["SAT"],ielts:["IELTS"],ent:["ЕНТ"],nis:["НИШ"],rfmsh:["РФМШ"],bil:["БИЛ"]};
 const panel=document.createElement("section");
 panel.className="sp-panel sp-related-centers";
 panel.innerHTML='<div class="sp-related-head"><div><span class="sp-eyebrow">OQY EDUCATION DIRECTORY</span><h2>Центры по направлению</h2><p>Организации, у которых в каталоге указана соответствующая специализация.</p></div><a href="centers.html?track='+encodeURIComponent(trackMap[page][0])+'">Весь каталог →</a></div><label class="sp-center-city">Город<select id="prepCenterCity"><option value="">Все города</option></select></label><div id="prepCenterGrid" class="sp-grid"><p class="sp-empty">Загружаем центры…</p></div>';
 root.appendChild(panel);
 void initPreparationCenters(trackMap[page]);
}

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
 container.innerHTML=values.map(([id,v])=>{
  let deadline="";
  if(v.deadline){const days=Math.ceil((new Date(v.deadline+"T00:00:00").getTime()-new Date(new Date().toDateString()).getTime())/86400000);deadline='<small class="sp-deadline '+(days<0?"is-overdue":days<=7?"is-soon":"")+'">Дедлайн: '+esc(new Date(v.deadline+"T00:00:00").toLocaleDateString("ru-RU"))+(days<0?" · срок прошёл":days===0?" · сегодня":days<=7?" · осталось "+days+" дн.":"")+'</small>';}
  return '<article class="sp-row"><div><strong>'+esc(v.title||"Без названия")+'</strong><p>'+esc(v.note||v.type||"")+'</p>'+deadline+(v.url?link(v.url,"Открыть ссылку"):"")+'<small>'+esc(v.createdAt?new Date(v.createdAt).toLocaleDateString("ru-RU"):"")+'</small></div><button class="sp-remove" data-id="'+esc(id)+'" type="button">Удалить</button></article>';
 }).join("");
 container.querySelectorAll(".sp-remove").forEach(btn=>btn.addEventListener("click",async()=>{await remove(ref(database,type+"/"+uid+"/"+btn.dataset.id)); loadCollection(uid,type,container);}));
}
async function loadCollection(uid,type,container) {
 const snap=await get(ref(database,type+"/"+uid));
 const obj=snap.exists()?snap.val():{};
 renderRows(container,Object.entries(obj).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0)),type,uid);
 return obj;
}
async function refreshDeadlineNotice(uid){
 const notice=document.getElementById("deadlineNotice");if(!notice)return;
 const [appsSnap,grantsSnap]=await Promise.all([get(ref(database,"applications/"+uid)),get(ref(database,"trackedGrants/"+uid))]);
 const appItems=appsSnap.exists()?Object.entries(appsSnap.val()).map(([id,item])=>({id,item,kind:"Заявка"})):[];
 const grantItems=grantsSnap.exists()?Object.entries(grantsSnap.val()).map(([id,item])=>({id,item,kind:"Грант"})):[];
 const today=new Date();today.setHours(0,0,0,0);
 const upcoming=[...appItems,...grantItems].map(entry=>({...entry,days:entry.item.deadline?Math.ceil((new Date(entry.item.deadline+"T00:00:00")-today)/86400000):null})).filter(x=>x.item.reminder!==false&&x.days!==null&&x.days>=0&&x.days<=30).sort((a,b)=>a.days-b.days);
 notice.innerHTML=upcoming.length?'<strong>Приближающиеся дедлайны</strong>'+upcoming.map(x=>'<p>'+esc(x.item.title)+' · '+x.kind+' — '+(x.days===0?"сегодня":"через "+x.days+" дн.")+'</p>').join(""):'<p>Нет подтверждённых дедлайнов в ближайшие 30 дней. Если у программы нет даты, OQY не придумывает её.</p>';
 if("Notification" in window&&Notification.permission==="granted"){
  for(const entry of upcoming){
   const key="oqy-deadline-"+entry.kind+"-"+entry.id+"-"+new Date().toISOString().slice(0,10);
   if(!localStorage.getItem(key)){new Notification("OQY · приближается дедлайн",{body:entry.item.title+" · "+(entry.days===0?"сегодня":"через "+entry.days+" дн.")});localStorage.setItem(key,"1");}
  }
 }
}

// Render the page immediately. Authentication and profile hydration run in the background.
root.hidden = false;
if (page === "universities") initUniversityCatalog();
if (page === "grants") initGrantCatalog();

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
  if(["sat","ielts","ent","nis","rfmsh","bil"].includes(page)) await initPreparationGoal(user);

  if (page === "university") await initUniversityDetail(user);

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
   if(type==="applications"){
    await refreshDeadlineNotice(user.uid);
    document.getElementById("enableDeadlineNotifications")?.addEventListener("click",async()=>{
     if(!("Notification" in window)){document.getElementById("deadlineNotice").textContent="Браузер не поддерживает уведомления.";return;}
     const permission=await Notification.requestPermission();
     document.getElementById("deadlineNotice").textContent=permission==="granted"?"Уведомления включены. Они появятся, когда ты откроешь OQY.":"Разрешение на уведомления не предоставлено.";
     if(permission==="granted")await refreshDeadlineNotice(user.uid);
    });
   }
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
     record.deadline = String(fd.get("deadline") || "");
     record.reminder = fd.get("reminder") === "on";
    }
    await set(push(ref(database, type + "/" + user.uid)), record);
    form.reset();
    await loadCollection(user.uid, type, list);
    if(type==="applications")await refreshDeadlineNotice(user.uid);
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


async function initPreparationGoal(user){
 const form=document.getElementById("examGoalForm");if(!form)return;
 const target=ref(database,"studentGoals/"+user.uid+"/"+page);
 try{
  const snap=await get(target);
  if(snap.exists()){
   const value=snap.val()||{};
   for(const key of ["current","target","days","focus"])if(form.elements[key]&&value[key]!=null)form.elements[key].value=String(value[key]);
  }
 }catch(error){console.warn("Preparation goal load failed",error);}
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const values={current:form.elements.current.value.trim(),target:form.elements.target.value.trim(),days:Number(form.elements.days.value),focus:form.elements.focus.value.trim(),updatedAt:Date.now()};
  const message=document.getElementById("examGoalMessage");
  try{await set(target,values);message.textContent="Цель сохранена. Возвращайся к ней и обновляй уровень по мере подготовки.";}
  catch(error){console.error("Preparation goal save failed",error);message.textContent="Не удалось сохранить цель. Проверь подключение к аккаунту.";}
 });
}

async function initPreparationCenters(tracks){
 const grid=document.getElementById("prepCenterGrid"),city=document.getElementById("prepCenterCity");
 if(!grid)return;
 try{
  const response=await fetch("data/centers.json");if(!response.ok)throw new Error("HTTP "+response.status);
  const data=(await response.json()).centers||[];
  const matches=data.filter(item=>(item.tracks||[]).some(track=>tracks.includes(track)));
  const cities=[...new Set(matches.flatMap(item=>item.cities?.length?item.cities:[item.city]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ru"));
  cities.forEach(value=>city.add(new Option(value,value)));
  const escText=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const render=()=>{
   const list=matches.filter(item=>!city.value||(item.cities?.length?item.cities:[item.city]).includes(city.value));
   grid.innerHTML=list.slice(0,9).map(item=>'<article class="sp-card"><span class="sp-tag">'+escText((item.tracks||[]).filter(x=>tracks.includes(x)).join(" · "))+'</span><h3>'+escText(item.name)+'</h3><p>'+escText((item.cities?.length?item.cities:[item.city]).join(" · "))+'</p><p>'+escText(item.kind||"Образовательная организация")+'</p><a class="sp-link" href="center.html?id='+encodeURIComponent(item.id)+'">Профиль центра →</a></article>').join("")||'<p class="sp-empty">Для выбранного города центры этого направления пока не указаны.</p>';
  };
  city.addEventListener("change",render);render();
 }catch(error){console.error("Preparation center directory failed",error);grid.innerHTML='<p class="sp-error">Не удалось загрузить каталог центров.</p>';}
}

async function initUniversityCatalog(){
 const grid=document.getElementById("uniGrid"),search=document.getElementById("uniSearch"),country=document.getElementById("uniCountry"),direction=document.getElementById("uniDirection"),verification=document.getElementById("uniVerification"),funding=document.getElementById("uniFunding"),maxCost=document.getElementById("uniMaxCost"),count=document.getElementById("uniCount"),pagination=document.getElementById("uniPagination");
 if(!grid||grid.dataset.ready==="1")return;grid.dataset.ready="1";
 let universities=[],currentPage=1;const pageSize=12,selected=new Set();
 try{
  const response=await fetch("data/universities.json");if(!response.ok)throw new Error("HTTP "+response.status);universities=await response.json();
  [...new Set(universities.map(x=>x.country))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(name=>country.add(new Option(name,name)));
 }catch(error){console.error("University catalog load failed",error);grid.innerHTML='<p class="sp-error">Не удалось загрузить каталог. Обнови страницу или попробуй позже.</p>';count.textContent="Ошибка загрузки";return;}
 const classify=text=>{const s=String(text||"").toLowerCase();if(/computer science|computer engineering|informatics|информат|кибербезопас|software|data science|искусственн.*интеллект|робототехник/.test(s))return "IT и Computer Science";if(/инженер|engineering|машиностро|архитектур|электротехник|аэрокосм|строительств/.test(s))return "Инженерия";if(/экономик|бизнес|финанс|менеджмент|маркетинг|commerce/.test(s))return "Экономика и бизнес";if(/медицин|медицина|биолог|фармац|биомед|ветеринар|биотехнолог/.test(s))return "Медицина и биология";if(/право|международн.*отнош|политолог|юриспруденц/.test(s))return "Право и международные отношения";if(/физик|хими|математ|естественн.*наук/.test(s))return "Естественные науки";return "";};
 const flags={"Казахстан":"🇰🇿","США":"🇺🇸","Великобритания":"🇬🇧","Канада":"🇨🇦","Германия":"🇩🇪","Франция":"🇫🇷","Нидерланды":"🇳🇱","Швейцария":"🇨🇭","Южная Корея":"🇰🇷","Япония":"🇯🇵","Китай":"🇨🇳","Сингапур":"🇸🇬","Австралия":"🇦🇺","Италия":"🇮🇹","Испания":"🇪🇸","Польша":"🇵🇱","Турция":"🇹🇷","ОАЭ":"🇦🇪","Малайзия":"🇲🇾"};
 function compareRender(){
  const panel=document.getElementById("uniComparePanel"),table=document.getElementById("uniCompareTable");
  const items=universities.filter(u=>selected.has(String(u.id)));
  panel.hidden=!items.length;
  table.innerHTML=items.length?'<div class="uni-compare-grid">'+items.map(u=>'<article><strong>'+esc(u.name)+'</strong><p>'+esc(u.country)+' · '+esc(u.city)+'</p><p><b>Направления:</b> '+esc(u.directions)+'</p><p><b>Стоимость:</b> '+(u.tuition?.amount==null?"Не подтверждена":esc(u.tuition.amount+" "+u.tuition.currency))+'</p><p><b>Требования:</b> '+esc(u.requirements?.other||u.admission||"Не указаны")+'</p><p><b>Финансирование:</b> '+(u.fundingRecords?.length?u.fundingRecords.length+" программ":"Не подтверждено")+'</p><a href="university.html?id='+encodeURIComponent(u.id)+'">Профиль →</a></article>').join("")+'</div>':'';
 }
 function render(){
  const q=search.value.trim().toLowerCase(),c=country.value,d=direction.value,v=verification.value,f=funding.value,cap=Number(maxCost.value);
  const filtered=universities.filter(u=>{
   const hay=[u.name,u.country,u.city,u.description,u.directions,u.admission,u.funding].join(" ").toLowerCase();
   const cost=u.tuition?.amount;
   return(!q||hay.includes(q))&&(!c||u.country===c)&&(!d||classify(u.directions)===d)&&(!v||u.verification?.status===v)&&(!f||(f==="yes"?(u.fundingRecords||[]).length>0:(u.fundingRecords||[]).length===0))&&(!maxCost.value||(Number.isFinite(cap)&&cost!=null&&Number(cost)<=cap));
  });
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));currentPage=Math.min(currentPage,pages);count.textContent=filtered.length+" из "+universities.length+" университетов";
  const visible=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize);
  grid.innerHTML=visible.length?visible.map(u=>{
   const status=u.verification?.status==="verified"?"Проверено":u.verification?.status==="requires-review"?"Требует проверки":"Демонстрационные данные";
   return '<article class="uni-card"><div class="uni-card-top"><span class="uni-flag">'+(flags[u.country]||"🌍")+'</span><span class="uni-number">№ '+String(u.id).padStart(2,"0")+'</span></div><p class="uni-location">'+esc(u.city)+", "+esc(u.country)+'</p><h3>'+esc(u.name)+'</h3><p class="uni-description">'+esc(u.description)+'</p><div class="uni-detail"><strong>Направления</strong><p>'+esc(u.directions)+'</p></div><div class="uni-detail"><strong>Стоимость обучения</strong><p>'+(u.tuition?.amount==null?"Не подтверждена":esc(u.tuition.amount+" "+u.tuition.currency+" · "+u.tuition.academicYear))+'</p></div><p class="uni-source">'+(u.officialSource?'<a href="'+esc(u.officialSource)+'" target="_blank" rel="noopener noreferrer">Сайт из базы · проверить ↗</a>':"Сайт не указан")+'</p><span class="uni-status">'+status+'</span><div class="uni-card-actions"><a class="uni-official" href="university.html?id='+encodeURIComponent(u.id)+'">Подробный профиль →</a><label class="uni-compare-choice"><input type="checkbox" data-compare-id="'+esc(u.id)+'" '+(selected.has(String(u.id))?"checked":"")+' '+(!selected.has(String(u.id))&&selected.size>=3?"disabled":"")+'> Сравнить</label></div></article>';
  }).join(""):'<p class="sp-empty">По заданным фильтрам ничего не найдено. Неизвестная стоимость не считается бесплатной.</p>';
  pagination.innerHTML=pages>1?'<button type="button" data-page="prev" '+(currentPage===1?'disabled':'')+'>← Назад</button><span>Страница '+currentPage+' из '+pages+'</span><button type="button" data-page="next" '+(currentPage===pages?'disabled':'')+'>Далее →</button>':'';
  pagination.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{currentPage+=btn.dataset.page==="next"?1:-1;render();grid.scrollIntoView({behavior:"smooth",block:"start"});}));
  compareRender();
 }
 [search,country,direction,verification,funding,maxCost].forEach(el=>el.addEventListener(el===search||el===maxCost?"input":"change",()=>{currentPage=1;render();}));
 grid.addEventListener("change",event=>{const input=event.target.closest("[data-compare-id]");if(!input)return;const id=input.dataset.compareId;if(input.checked){if(selected.size>=3){input.checked=false;return;}selected.add(id);}else selected.delete(id);render();});
 render();
 const cost=document.getElementById("uniAnnualCost"),award=document.getElementById("uniAward"),currency=document.getElementById("uniCurrency"),result=document.getElementById("uniCalcResult");
 const calculate=()=>{if(cost.value===""||award.value===""||!currency.value.trim()){result.textContent="Заполни стоимость, сумму финансирования и валюту.";return;}const a=Math.max(0,Number(cost.value)),b=Math.max(0,Number(award.value));if(!Number.isFinite(a)||!Number.isFinite(b)){result.textContent="Проверь введённые числа.";return;}result.textContent="Ориентировочно к оплате: "+Math.max(0,a-b).toLocaleString("ru-RU")+" "+currency.value.trim().toUpperCase()+" за год. Это расчёт по введённым тобой значениям.";};
 [cost,award,currency].forEach(el=>el.addEventListener("input",calculate));
}
async function initUniversityDetail(user){
 const host=document.getElementById("universityDetail");if(!host)return;
 try{
  const id=new URLSearchParams(location.search).get("id");
  const response=await fetch("data/universities.json");if(!response.ok)throw new Error("catalog unavailable");
  const list=await response.json(),u=list.find(item=>String(item.id)===String(id));
  if(!u){host.innerHTML='<h2>Университет не найден</h2><p>Вернись в каталог и выбери запись из списка.</p><a href="universities.html">← Каталог университетов</a>';return;}
  let grants=[];
  try{const gr=await fetch("data/grants.json");if(gr.ok){const gd=await gr.json();grants=(gd.programs||[]).filter(p=>(p.universityIds||[]).map(String).includes(String(u.id)));}}catch(error){console.warn("University grant links unavailable",error);}
  const status=u.verification?.status==="verified"?"Проверено":u.verification?.status==="requires-review"?"Требует проверки":"Демонстрационные данные";
  const sourceLink=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':"Источник не указан";
  const grantCards=grants.map(p=>'<article class="sp-card"><span class="sp-tag">'+esc(p.country)+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.notes||"Условия смотри в официальной программе.")+'</p><p>'+sourceLink(p.officialSource,"Официальная программа")+'</p><a class="sp-link" href="grants.html">Открыть программу в GrantPath →</a></article>').join("");
  const tuition=u.tuition||{},living=u.livingCosts||{},req=u.requirements||{};
  host.innerHTML='<a href="universities.html">← Все университеты</a><p class="sp-eyebrow">GRANTPATH · UNIVERSITY PROFILE</p><h1>'+esc(u.name)+'</h1><p>'+esc(u.city)+", "+esc(u.country)+'</p><span class="uni-status">'+status+'</span><section class="uni-detail"><h2>Об университете</h2><p>'+esc(u.description)+'</p><p><b>Направления:</b> '+esc(u.directions)+'</p><p><b>Сайт из каталога (домен требует проверки):</b> '+sourceLink(u.officialSource||u.website,"Открыть сайт из записи")+'</p></section><section class="uni-detail"><h2>Стоимость обучения</h2><p>'+(tuition.amount==null?"Нет подтверждённой стоимости обучения.":esc(tuition.amount+" "+tuition.currency+" · "+tuition.academicYear))+'</p><p><b>Источник стоимости:</b> '+sourceLink(tuition.source,"Проверить")+'</p><h3>Проживание и дополнительные расходы</h3><p>'+(living.amount==null?"Нет подтверждённых данных о стоимости проживания.":esc(living.amount+" "+living.currency+" · "+living.period))+'</p><p><b>Источник расходов:</b> '+sourceLink(living.source,"Проверить")+'</p></section><section class="uni-detail"><h2>Требования к поступлению</h2><p>'+esc(req.other||u.admission||"Требования не указаны.")+'</p><p>GPA: '+esc(req.gpa??"не подтверждён")+' · IELTS: '+esc(req.ielts??"не подтверждён")+' · TOEFL: '+esc(req.toefl??"не подтверждён")+' · SAT: '+esc(req.sat??"не подтверждён")+'</p><p><b>Источник требований:</b> '+sourceLink(req.source,"Проверить")+'</p></section><section class="uni-detail"><h2>Гранты и финансирование</h2>'+(grantCards?'<div class="sp-grid">'+grantCards+'</div>':'<p>В базе OQY пока нет связанной проверенной программы для этого университета. Это не означает, что у университета нет стипендий.</p>')+'<p><a href="grants.html">Открыть базу грантов и стипендий →</a></p></section><section class="uni-detail"><h2>Источники и актуальность</h2><p>Статус: '+status+'</p><p>Последняя проверка: '+esc(u.verification?.lastChecked||"не проводилась")+'</p><p>Учебный год: '+esc(u.verification?.academicYear||"не указан")+'</p><p class="sp-note">Не используй неподтверждённые поля как окончательные условия поступления. Сверь требования и стоимость на официальном сайте.</p></section><button type="button" id="saveUniversity" class="sp-button">☆ Сохранить университет</button>';
  document.getElementById("saveUniversity").addEventListener("click",async event=>{const button=event.currentTarget;button.disabled=true;try{await set(ref(database,"favorites/"+user.uid+"/university-"+u.id),{title:u.name,note:"Университет · "+u.country,url:"university.html?id="+encodeURIComponent(u.id),type:"university",universityId:u.id,createdAt:Date.now()});button.textContent="✓ Сохранено в избранном";}catch(error){console.error(error);button.textContent="Ошибка сохранения";}finally{button.disabled=false;}});
 }catch(error){console.error("University detail failed",error);host.innerHTML='<p class="sp-error">Не удалось загрузить профиль университета.</p>';}
}
async function initGrantCatalog(){
 const grid=document.getElementById("grantGrid"),search=document.getElementById("grantSearch"),country=document.getElementById("grantCountry"),type=document.getElementById("grantType"),coverage=document.getElementById("grantCoverage"),percent=document.getElementById("grantPercent");
 if(!grid||grid.dataset.ready==="1")return;grid.dataset.ready="1";
 let programs=[];
 const labels={full:"Комплексная стипендия",partial:"Частичное покрытие",unknown:"Покрытие требует проверки"};
 const statusLabel=p=>p.verificationStatus==="verified-source"?"Официальный источник проверен":"Требует проверки";
 try{
  const response=await fetch("data/grants.json");if(!response.ok)throw new Error("HTTP "+response.status);
  const data=await response.json();programs=data.programs||[];
  [...new Set(programs.map(x=>x.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ru")).forEach(x=>country.add(new Option(x,x)));
 }catch(error){console.error("Grant catalogue failed",error);grid.innerHTML='<p class="sp-error">Не удалось загрузить базу грантов.</p>';return;}
 const escValue=value=>esc(value??"");
 const coverageRows=p=>Object.entries(p.coverage||{}).filter(([key,value])=>value!==null&&value!==""&&value!==false).map(([key,value])=>'<li><b>'+({tuition:"Обучение",housing:"Проживание",living:"Ежедневные расходы",meals:"Питание",travel:"Перелёт",other:"Дополнительно"}[key]||key)+':</b> '+escValue(value)+'</li>').join("");
 const render=()=>{
  const q=search.value.trim().toLowerCase();
  const list=programs.filter(p=>{
   const hay=[p.name,p.country,p.provider,p.eligibility,p.level].join(" ").toLowerCase();
   const hasCoverage=!coverage.value||Boolean(p.coverage&&p.coverage[coverage.value]!=null&&p.coverage[coverage.value]!==false);
   const hasPercent=!percent.value||(p.amount?.tuitionPercent!=null&&Number(p.amount.tuitionPercent)>=Number(percent.value));
   return(!q||hay.includes(q))&&(!country.value||p.country===country.value)&&(!type.value||p.fundingType===type.value)&&hasCoverage&&hasPercent;
  });
  grid.innerHTML=list.map(p=>{
   const associated=(p.universityIds||[]).map(id=>'<a class="sp-link" href="university.html?id='+encodeURIComponent(id)+'">Университет #'+escValue(id)+'</a>').join(" · ");
   const amount=p.amount||{};
   const amountLine=Object.entries(amount).filter(([k,v])=>k!=="currency"&&v!==null&&v!==undefined).map(([k,v])=>escValue(k)+": "+escValue(v)).join(" · ");
   return '<article class="sp-card"><span class="sp-tag">'+escValue(p.country)+'</span><h3>'+escValue(p.name)+'</h3><p><b>Провайдер:</b> '+escValue(p.provider)+'</p><p><b>Уровень:</b> '+escValue(p.level)+'</p><p><b>Тип:</b> '+escValue(labels[p.fundingType]||labels.unknown)+'</p><p><b>Покрытие по официальному описанию:</b></p><ul class="sp-checks">'+(coverageRows(p)||'<li>Покрытие не подтверждено.</li>')+'</ul>'+(amountLine?'<p><b>Опубликованные суммы:</b> '+amountLine+' '+escValue(amount.currency||"")+'</p>':"")+'<p><b>Кандидаты:</b> '+escValue(p.eligibility||"Требования уточняются")+'</p><p><b>Документы:</b> '+escValue((p.requiredDocuments||[]).join("; ")||"Список не подтверждён")+'</p><p><b>Дедлайн:</b> '+escValue(p.deadline||"Не указан; проверь текущий конкурс")+'</p><p><b>Актуальность:</b> '+escValue(p.academicYear||"Не указана")+' · проверено '+escValue(p.lastChecked||"нет даты")+'</p><span class="uni-status">'+statusLabel(p)+'</span>'+(associated?'<p><b>Связанные университеты:</b> '+associated+'</p>':"")+'<p><a class="sp-link" href="'+escValue(p.officialSource)+'" target="_blank" rel="noopener noreferrer">Официальный источник ↗</a></p>'+(p.localSource?'<p><a class="sp-link" href="'+escValue(p.localSource)+'" target="_blank" rel="noopener noreferrer">Источник для Казахстана ↗</a></p>':"")+'<p class="sp-note">'+escValue(p.notes||"Проверь актуальные условия перед подачей.")+'</p><button type="button" class="sp-button" data-grant-favorite="'+escValue(p.id)+'">☆ Отслеживать программу</button></article>';
  }).join("")||'<p class="sp-empty">Подходящих программ не найдено.</p>';
 };
 [search,country,type,coverage,percent].forEach(el=>el.addEventListener(el===search?"input":"change",render));
 grid.addEventListener("click",async event=>{
  const button=event.target.closest("[data-grant-favorite]");if(!button)return;
  await auth.authStateReady();const user=auth.currentUser;if(!user){location.href="login.html";return;}
  const program=programs.find(item=>item.id===button.dataset.grantFavorite);if(!program)return;
  button.disabled=true;
  try{const record={title:program.name,note:"Грант / стипендия · "+program.country,url:"grants.html",type:"grant",grantId:program.id,deadline:program.deadline||null,reminder:true,createdAt:Date.now()};await Promise.all([set(ref(database,"favorites/"+user.uid+"/grant-"+program.id),record),set(ref(database,"trackedGrants/"+user.uid+"/"+program.id),record)]);button.textContent="✓ Отслеживается";}
  catch(error){console.error(error);button.textContent="Ошибка сохранения";}
  finally{button.disabled=false;}
 });
 render();
}
