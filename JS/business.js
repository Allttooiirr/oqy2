"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, push, set, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const WHATSAPP_NUMBER = "77715265864";
const form = document.getElementById("centerApplicationForm");
const status = document.getElementById("formStatus");
let currentUser = auth.currentUser;
onAuthStateChanged(auth, user => { currentUser = user; });

document.querySelectorAll("[data-plan]").forEach(link => link.addEventListener("click", () => {
  if (form?.elements.plan) form.elements.plan.value = link.dataset.plan;
}));

form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const fd = new FormData(form);
  const payload = {
    centerName: String(fd.get("centerName") || "").trim(),
    city: String(fd.get("city") || "").trim(),
    contactName: String(fd.get("contactName") || "").trim(),
    phone: String(fd.get("phone") || "").trim(),
    email: String(fd.get("email") || "").trim(),
    link: String(fd.get("link") || "").trim(),
    plan: String(fd.get("plan") || "Basic"),
    description: String(fd.get("description") || "").trim()
  };
  const message = [
    "Здравствуйте! Хочу разместить образовательный центр на OQY.", "",
    "Центр: " + payload.centerName, "Город: " + payload.city,
    "Контактное лицо: " + payload.contactName, "Телефон: " + payload.phone,
    "Email: " + (payload.email || "не указан"), "Сайт / Instagram: " + (payload.link || "не указан"),
    "Тариф: " + payload.plan, "Описание: " + (payload.description || "не указано")
  ].join("\n");
  const waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  const whatsappWindow = window.open("about:blank", "_blank");
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Подготавливаем заявку…";
  try {
    if (currentUser) {
      const applicationRef = push(ref(database, "centerApplications"));
      await set(applicationRef, {
        ...payload, status: "pending", submittedBy: currentUser.uid,
        createdAt: Date.now(), serverCreatedAt: serverTimestamp()
      });
      status.textContent = "Заявка сохранена в OQY. Сейчас откроется WhatsApp для отправки сообщения.";
    } else {
      status.innerHTML = 'Чтобы заявка появилась в панели OQY, войдите в аккаунт. <a href="login.html">Войти</a>. Сообщение всё равно откроется в WhatsApp.';
    }
    if (whatsappWindow) whatsappWindow.location.href = waUrl;
    else window.location.href = waUrl;
  } catch (error) {
    console.error("Center application could not be saved", error);
    status.textContent = "Не удалось сохранить заявку в панели OQY. Отправьте её через открывшийся WhatsApp.";
    if (whatsappWindow) whatsappWindow.location.href = waUrl;
    else window.location.href = waUrl;
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Отправить заявку в WhatsApp <span>↗</span>';
  }
});