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

function getKnowledge(message) {
  const base = [
    "OQY — образовательная платформа: главная index.html; личный кабинет student.html; каталог университетов universities.html; гранты grants.html; центры centers.html; профиль profile.html; подготовка sat.html, ielts.html, ent.html, nis.html; Premium premium.html; избранное favorites.html; заявки applications.html.",
    "Каталог университетов содержит структурированные поля: страна, город, название, описание, направления, ориентиры по поступлению, финансирование и официальный сайт. Это справочная база, а не гарантия зачисления или гранта.",
    "Тарифы и оплата Premium могут быть не подключены. Не утверждай, что оплата, заявки или функции реально работают, если в доступных данных это не подтверждено.",
    "Требования, стоимость и финансирование меняются. Для окончательного решения направляй пользователя на официальный сайт университета и проси сверять текущий набор."
  ];

  let universities = [];
  try {
    const file = path.join(process.cwd(), "data", "universities.json");
    universities = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {}

  const terms = String(message || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
  const ranked = universities.map(item => {
    const haystack = [item.name, item.country, item.city, item.description, item.directions, item.admission, item.funding].join(" ").toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
    return { item, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);

  const selected = ranked.map(({ item }) => ({
    name: item.name,
    country: item.country,
    city: item.city,
    directions: item.directions,
    admission: item.admission,
    funding: item.funding,
    officialWebsite: item.website
  }));

  let centers = [], grants = [];
  try {
    const file = path.join(process.cwd(), "data", "centers.json");
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    centers = parsed.centers || [];
  } catch (_) {}
  try {
    const file = path.join(process.cwd(), "data", "grants.json");
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    grants = parsed.programs || [];
  } catch (_) {}

  const rankedCenters = centers.map(item => {
    const haystack = [item.name, item.city, ...(item.cities || []), item.kind, ...(item.tracks || [])].join(" ").toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
    return { item, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 6);

  const rankedGrants = grants.map(item => {
    const haystack = [item.name, item.country, item.provider, item.eligibility].join(" ").toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
    return { item, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);

  return {
    platform: base,
    universities: selected.map(item => ({ ...item, oqyProfile: "/university.html?id=" + encodeURIComponent(ranked.find(x => x.item.name === item.name)?.item.id) })),
    centers: rankedCenters.map(({ item }) => ({
      name: item.name, cities: item.cities?.length ? item.cities : [item.city],
      tracks: item.tracks || [], officialWebsite: item.website || null,
      source: item.source || null, verificationStatus: item.verification?.status || "requires-review",
      oqyProfile: "/center.html?id=" + encodeURIComponent(item.id)
    })),
    grants: rankedGrants.map(({ item }) => ({
      name: item.name, country: item.country, provider: item.provider,
      officialSource: item.officialSource, eligibility: item.eligibility,
      fundingType: item.fundingType, coverage: item.coverage,
      deadline: item.deadline, verificationStatus: item.verification?.status || "requires-review"
    }))
  };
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

  const history = Array.isArray(body.history) ? body.history.slice(-8).map(item => ({
    role: item?.role === "model" ? "model" : "user",
    parts: [{ text: String(item?.text || "").slice(0, 1200) }]
  })).filter(item => item.parts[0].text) : [];

  const knowledge = getKnowledge(message);
  const system = [
    "Ты — образовательный ИИ-помощник платформы OQY. Отвечай на русском, если пользователь не пишет на другом языке.",
    MODES[mode].mission,
    "Используй только переданные сведения OQY как факты о самой платформе и её каталоге. Если нужной записи нет, прямо скажи, что в базе OQY этого пока нет. Не выдумывай страницы, цены, расписания, дедлайны, гранты, гарантии поступления и работающие функции.",
    "Если упоминаешь университет из каталога OQY, добавь его внутреннюю страницу по точному oqyProfile и официальный сайт, если он указан. Для подходящего образовательного центра добавь внутреннюю страницу по точному oqyProfile. Для подготовки используй только известные маршруты /sat.html, /ielts.html, /ent.html, /nis.html. Не выдумывай URL.",
    "Не называй стоимость, требования, дедлайны или покрытие гранта подтверждёнными, если статус записи не verified и соответствующие поля не заполнены. Если данных нет или они требуют проверки, прямо обозначь это и не делай предположений.",
    "Указывай источники, переданные в данных OQY. Не создавай ссылку на источник, которого нет в контексте.",
    "Давай конкретные, понятные и умеренно краткие ответы. Для сложного вопроса используй списки. Не проси пароли, адрес, телефон или другие чувствительные данные.",
    "Не утверждай, что у тебя есть доступ к аккаунту или личному профилю пользователя. Учитывай только то, что пользователь добровольно написал в текущем диалоге.",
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
