"use strict";
import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const loginPage = "login.html";
const dashboard = document.querySelector(".student-dashboard");
const logoutButton = document.querySelector(".logout-button");
const nameNode = document.getElementById("accountName");
const avatarNode = document.getElementById("accountInitial") || document.querySelector(".student-avatar");
const planNode = document.getElementById("accountPlan");

function applyProfile(user, profile = {}) {
  const name = String(profile.name || user.displayName || user.email?.split("@")[0] || "Ученик");
  if (nameNode) nameNode.textContent = name;
  if (avatarNode) avatarNode.textContent = name.charAt(0).toUpperCase();
  if (planNode) planNode.textContent = profile.plan === "premium" ? "Premium" : "Free";
  const heading = document.querySelector(".student-header h1");
  if (heading) heading.textContent = "Добро пожаловать, " + name + "!";
  const planCard = document.querySelector(".dashboard-card h2");
  if (planCard) planCard.textContent = profile.plan === "premium" ? "Premium" : "Free";
  if (dashboard) dashboard.style.visibility = "visible";
}

onAuthStateChanged(auth, user => {
  if (!user) {
    window.location.replace(loginPage);
    return;
  }

  let cached = {};
  try { cached = JSON.parse(sessionStorage.getItem("oqy-profile-" + user.uid) || "{}"); } catch {}
  if (cached.role === "student" || cached.name) applyProfile(user, cached);
  else if (dashboard) dashboard.style.visibility = "visible";

  // Verify the account in the background; never hold the whole dashboard behind this read.
  get(ref(database, "users/" + user.uid)).then(snapshot => {
    if (!snapshot.exists() || snapshot.val()?.role !== "student") {
      return signOut(auth).finally(() => window.location.replace(loginPage));
    }
    const profile = snapshot.val() || {};
    try { sessionStorage.setItem("oqy-profile-" + user.uid, JSON.stringify(profile)); } catch {}
    applyProfile(user, profile);
  }).catch(error => {
    console.error("OQY profile refresh failed:", error);
    if (cached.role !== "student" && !cached.name) {
      const notice = document.createElement("p");
      notice.className = "sp-error";
      notice.textContent = "Не удалось обновить профиль. Проверь подключение; часть функций может быть временно недоступна.";
      document.querySelector(".student-main")?.prepend(notice);
    }
  });
});

logoutButton?.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try {
    await signOut(auth);
    window.location.replace(loginPage);
  } catch (error) {
    console.error("Logout error:", error);
    logoutButton.disabled = false;
  }
});
