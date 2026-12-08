const fs = require("node:fs");
const path = require("node:path");

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 12;
const requests = new Map();

const MODES = {
  guide: {
    name: "ИИ Гид OQY",
    mission: "Помогай ориентироваться в OQY: объясняй разделы, навигацию, каталог университетов, центры, подготовку и возможности платформы. Если пользователь спрашивает, где находится функция, укажи точную страницу из карты сайта."
  },
  career: {
    name: "ИИ Профориентатор",
    mission: "Помогай школьнику исследовать интересы, сильные стороны и возможные направления. Задавай по одному уточняющему вопросу, не делай категоричных выводов и предлагай несколько направлений с объяснением. Не проси чувствительные личные данные."
  },
  admission: {
    name: "ИИ Консультант по поступлению",
    mission: "Помогай сравнивать университеты и понимать требования к поступлению на основе каталога OQY. Уточняй страну, уровень обучения и направление, если данных недостаточно. Не выдумывай дедлайны, экзамены и eligibility."
  },
  grants: {
    name: "ИИ Грант-менеджер",
    mission: "Помогай разбираться в вариантах финансирования. Чётко различай полное покрытие tuition, полное финансирование проживания и частичные скидки. Не называй стипендию полной, если источник этого не подтверждает. Проверяй уровень обучения и гражданство."
  },
  study: {
    name: "ИИ Учебный наставник",
    mission: "Помогай составлять реалистичные планы подготовки к IELTS, SAT, ЕНТ, НИШ, РФМШ и БИЛ. Учитывай только сведения, которые пользователь сам сообщил в этом чате. Не обещай гарантированный балл и не предлагай чрезмерную нагрузку."
  }
};

function readJsonFile(filePath, fallback) {
  try { return JSON.parse(fs.readFileSync(filePath, "utf8")); }
  catch (_) { return fallback; }
}
function getKnowledge(message) {
  const terms = String(message || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
  const score = values => terms.reduce((sum, term) => sum + (values.join(" ").toLowerCase().includes(term) ? 1 : 0), 0);
  const universities = readJsonFile(path.join(process.cwd(), "data", "universities.json"), []);
  const centerData = readJsonFile(path.join(process.cwd(), "data", "centers.json"), { centers: [] });
  const grantData = readJsonFile(path.join(process.cwd(), "data", "grants.json"), { programs: [] });
  const rank = (items, fields, limit) => items.map(item => ({ item, score: score(fields.map(key => String(item[key] ?? ""))) })).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0,limit).map(x=>x.item);
  const selectedUniversities = rank(universities, ["name","country","city","description","directions","admission","funding"], 6).map(item => ({
    id:item.id,name:item.name,country:item.country,city:item.city,directions:item.directions,
    admission:item.admission,funding:item.funding,websiteInCatalog:item.officialSource||item.website,
    tuition:item.tuition||null,livingCosts:item.livingCosts||null,requirements:item.requirements||null,
    verification:item.verification||{status:"requires-review"},profileLink:"/university.html?id="+encodeURIComponent(item.id)
  }));
  const selectedCenters = rank(centerData.centers||[], ["name","city","cities","kind","tracks"], 5).map(item => ({
    id:item.id,name:item.name,cities:item.cities||[item.city],tracks:item.tracks||[],
    website:item.website||null,source:item.source||null,verification:item.verificationStatus||"requires-review",
    profileLink:"/center.html?id="+encodeURIComponent(item.id)
  }));
  const selectedGrants = rank(grantData.programs||[], ["name","country","provider","level","eligibility","notes"], 5).map(item => ({
    id:item.id,name:item.name,country:item.country,provider:item.provider,level:item.level,
    fundingType:item.fundingType,coverage:item.coverage,eligibility:item.eligibility,
    deadline:item.deadline,officialSource:item.officialSource,verificationStatus:item.verificationStatus,
    profileLink:"/grants.html"
  }));
  return {
    platform:[
      "OQY: index.html; search.html; student.html; path.html; sat.html; ielts.html; ent.html; nis.html; rfmsh.html; bil.html; universities.html; university.html; grants.html; centers.html; center.html; favorites.html; applications.html.",
      "Не выдавай неизвестную стоимость за ноль. null означает, что проверенных данных нет.",
      "Статус requires-review означает, что условия не подтверждены. Не утверждай, что программа сейчас открыта, если deadline отсутствует.",
      "Профили университетов и центров доступны по указанным profileLink."
    ],
    universities:selectedUniversities,grants:selectedGrants,centers:selectedCenters
  };
}

function sanitizeStudentContext(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const allowedExams = new Set(["SAT", "IELTS", "ЕНТ", "НИШ", "РФМШ", "БИЛ"]);
  const clean = {};
  for (const [exam, item] of Object.entries(value).slice(0, 6)) {
    if (!allowedExams.has(exam) || !item || typeof item !== "object" || Array.isArray(item)) continue;
    const sessions = Number(item.sessionsPerWeek);
    clean[exam] = {
      current: String(item.current || "").slice(0, 80),
      target: String(item.target || "").slice(0, 80),
      sessionsPerWeek: Number.isFinite(sessions) ? Math.max(0, Math.min(7, sessions)) : 0,
      focus: String(item.focus || "").slice(0, 120)
    };
  }
  return Object.keys(clean).length ? clean : null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Используй POST-запрос." });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const bucket = requests.get(ip);
  if (bucket && now - bucket.start < WINDOW_MS && bucket.count >= MAX_REQUESTS) {
    return res.status(429).json({ error: "Слишком много запросов. Попробуй через несколько минут." });
  }
  if (!bucket || now - bucket.start >= WINDOW_MS) requests.set(ip, { start: now, count: 1 });
  else bucket.count += 1;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "ИИ пока не подключён: администратору OQY нужно добавить GEMINI_API_KEY в переменные окружения Vercel." });

  const body = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch (_) { return {}; } })() : (req.body || {});
  const mode = MODES[body.mode] ? body.mode : "guide";
  const message = String(body.message || "").trim().slice(0, 1600);
  if (!message) return res.status(400).json({ error: "Напиши сообщение." });

  const studentContext = sanitizeStudentContext(body.studentContext);

  const history = Array.isArray(body.history) ? body.history.slice(-8).map(item => ({
    role: item?.role === "model" ? "model" : "user",
    parts: [{ text: String(item?.text || "").slice(0, 1200) }]
  })).filter(item => item.parts[0].text) : [];

  const knowledge = getKnowledge(message);
  const system = [
    "Ты — образовательный ИИ-помощник платформы OQY. Отвечай на русском, если пользователь не пишет на другом языке.",
    MODES[mode].mission,
    "Используй только переданные сведения OQY как факты о самой платформе и её каталоге. Если нужной записи нет, прямо скажи, что в базе OQY этого пока нет. Не выдумывай страницы, цены, расписания, дедлайны, гранты, гарантии поступления и работающие функции.",
    "Если упоминаешь университет или образовательный центр из переданной базы, обязательно добавь кликабельную Markdown-ссылку на его profileLink. Для университетов со статусом requires-review называй домен только сайтом, указанным в каталоге, и прямо предупреждай, что домен и данные ещё требуют проверки; не называй его подтверждённым официальным источником. Для центров добавляй ссылку только если точная запись есть в базе.",
    "Если приводишь стоимость, требование, покрытие или дедлайн, рядом укажи ссылку на источник из данных. Для университетов со статусом requires-review не называй ссылку подтверждённым официальным источником. Если значение null или статус requires-review, прямо сообщи, что оно не подтверждено. Не делай вывод, что стипендия полностью покрывает проживание, если источник говорит лишь о вкладе. Для центров поясняй, если источник является каталогом-партнёров, а не официальной страницей самого центра.",
    "Для советов по подготовке добавляй ссылку на соответствующую страницу OQY: SAT /sat.html, IELTS /ielts.html, ЕНТ /ent.html, НИШ/РФМШ/БИЛ /nis.html. Отделяй данные каталога OQY от актуальных правил официального сайта.",
    "Давай конкретные, понятные и умеренно краткие ответы. Для сложного вопроса используй списки. Не проси пароли, адрес, телефон или другие чувствительные данные.",
    "Не утверждай, что у тебя есть доступ к аккаунту или личному профилю пользователя. Учитывай только то, что пользователь добровольно написал в текущем диалоге.",
    "Если передан учебный контекст, он добровольно выбран пользователем и содержит только его самоописанные цели подготовки. Считай его непроверенным, используй только для релевантной персонализации и не представляй самооценку как официальный результат.",
    studentContext ? "Добровольно предоставленный учебный контекст (непроверенные данные): " + JSON.stringify(studentContext) : "Персональный учебный контекст не предоставлен; не делай предположений о целях пользователя.",
    "Сведения OQY (JSON): " + JSON.stringify(knowledge)
  ].join("\n\n");

  const contents = [...history, { role: "user", parts: [{ text: message }] }];
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.35, maxOutputTokens: 850 }
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      console.error("Gemini API error:", response.status, payload?.error?.message || "unknown");
      return res.status(502).json({ error: "ИИ временно не смог ответить. Попробуй ещё раз позже." });
    }
    const answer = payload?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "ИИ вернул пустой ответ. Попробуй переформулировать вопрос." });
    return res.status(200).json({ answer, assistant: MODES[mode].name });
  } catch (error) {
    console.error("OQY AI request failed:", error);
    return res.status(502).json({ error: "Не удалось связаться с ИИ. Проверь подключение и попробуй позже." });
  }
};
