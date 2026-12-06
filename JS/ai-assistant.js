(() => {
  "use strict";
  if (document.getElementById("oqy-ai-root")) return;

  const modes = [
    ["guide", "ИИ Гид", "Помогает ориентироваться в OQY"],
    ["career", "Профориентатор", "Интересы и выбор направления"],
    ["admission", "Поступление", "Университеты и требования"],
    ["grants", "Гранты", "Варианты финансирования"],
    ["study", "Учебный наставник", "Планы IELTS, SAT и ЕНТ"]
  ];

  const root = document.createElement("div");
  root.id = "oqy-ai-root";
  root.innerHTML = `
    <button class="oqy-ai-launcher" type="button" aria-label="Открыть ИИ-помощников OQY">
      <span class="oqy-ai-launcher-mark">✦</span><span>OQY AI</span>
    </button>
    <section class="oqy-ai-panel" aria-label="ИИ-помощник OQY" hidden>
      <header class="oqy-ai-header">
        <div class="oqy-ai-brand"><span class="oqy-ai-brand-icon">✦</span><div><strong>OQY Intelligence</strong><small>Образовательные помощники</small></div></div>
        <button class="oqy-ai-close" type="button" aria-label="Закрыть чат">×</button>
      </header>
      <div class="oqy-ai-mode-wrap"><label for="oqy-ai-mode">Выбери помощника</label><select id="oqy-ai-mode"></select></div>
      <div class="oqy-ai-intro"><span class="oqy-ai-eyebrow">YOUR AI COMPANION</span><h3>Чем могу помочь?</h3><p>Я ориентируюсь в материалах OQY и отмечаю, если информации в каталоге недостаточно.</p></div>
      <div class="oqy-ai-messages" aria-live="polite"><div class="oqy-ai-message is-assistant">Привет! Я ИИ Гид OQY. Могу показать, где найти нужный раздел, объяснить возможности платформы или помочь с каталогом университетов.</div></div>
      <div class="oqy-ai-suggestions">
        <button type="button" data-prompt="Какие разделы есть на платформе OQY?">Что есть в OQY?</button>
        <button type="button" data-prompt="Как найти университет по стране и направлению?">Как искать университет?</button>
        <button type="button" data-prompt="Объясни разницу между полным финансированием и покрытием только tuition.">Виды финансирования</button>
      </div>
      <form class="oqy-ai-form">
        <textarea rows="1" maxlength="1600" placeholder="Напиши свой вопрос..." aria-label="Сообщение ИИ-помощнику" required></textarea>
        <button type="submit" aria-label="Отправить сообщение">↑</button>
      </form>
      <footer class="oqy-ai-footnote">Ответы ИИ могут содержать ошибки. Проверяй важные условия на официальных сайтах.</footer>
    </section>`;
  document.body.appendChild(root);

  const launcher = root.querySelector(".oqy-ai-launcher");
  const panel = root.querySelector(".oqy-ai-panel");
  const close = root.querySelector(".oqy-ai-close");
  const select = root.querySelector("#oqy-ai-mode");
  const form = root.querySelector(".oqy-ai-form");
  const input = form.querySelector("textarea");
  const send = form.querySelector("button");
  const messages = root.querySelector(".oqy-ai-messages");
  const suggestions = root.querySelector(".oqy-ai-suggestions");
  const history = [];
  let busy = false;

  modes.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  });

  const welcome = {
    guide: "Привет! Я ИИ Гид OQY. Могу показать, где найти нужный раздел, объяснить возможности платформы или помочь с каталогом университетов.",
    career: "Давай исследуем твои интересы и возможные направления. Начнём с того, какие школьные предметы и занятия тебе действительно интересны?",
    admission: "Помогу разобраться с университетами и требованиями. Какую страну или направление ты рассматриваешь?",
    grants: "Помогу разобраться в типах финансирования и возможностях из каталога. Тебе важно покрытие обучения, проживания или и того и другого?",
    study: "Помогу составить реалистичный учебный план. К какому экзамену ты готовишься и какой результат хочешь улучшить?"
  };

  function addMessage(text, type) {
    const item = document.createElement("div");
    item.className = "oqy-ai-message " + (type === "user" ? "is-user" : "is-assistant");
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  function resetWelcome() {
    history.length = 0;
    messages.innerHTML = "";
    addMessage(welcome[select.value], "assistant");
    suggestions.hidden = select.value !== "guide";
  }

  function openPanel() {
    panel.hidden = false;
    launcher.hidden = true;
    input.focus();
  }
  function closePanel() {
    panel.hidden = true;
    launcher.hidden = false;
  }

  launcher.addEventListener("click", openPanel);
  document.querySelectorAll("[data-oqy-ai-open]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); openPanel(); }));
  close.addEventListener("click", closePanel);
  select.addEventListener("change", resetWelcome);

  suggestions.addEventListener("click", event => {
    const button = event.target.closest("[data-prompt]");
    if (!button || busy) return;
    input.value = button.dataset.prompt;
    form.requestSubmit();
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || busy) return;
    busy = true;
    send.disabled = true;
    input.disabled = true;
    suggestions.hidden = true;
    addMessage(message, "user");
    input.value = "";
    const pending = addMessage("Подбираю информацию из OQY…", "assistant");
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: select.value, message, history })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось получить ответ.");
      pending.textContent = result.answer;
      history.push({ role: "user", text: message }, { role: "model", text: result.answer });
      if (history.length > 8) history.splice(0, history.length - 8);
    } catch (error) {
      pending.textContent = error.message || "Произошла ошибка. Попробуй ещё раз.";
    } finally {
      busy = false;
      send.disabled = false;
      input.disabled = false;
      input.focus();
    }
  });
})();
