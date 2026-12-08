"use strict";

import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const profileButton = document.getElementById("profileBtn");
const sidebarProfile = document.getElementById("sidebarProfile");
const sidebarName = document.getElementById("sidebarName");
const sidebarAvatar = document.getElementById("sidebarAvatar");
const sidebarStatus = document.getElementById("sidebarStatus");
const logoutButton = document.getElementById("sidebarLogout");
let currentUser = null;

function showAccount(user, profile = {}) {
  currentUser = user || null;
  const name = profile.name || user?.displayName || user?.email?.split("@")[0] || "Гость";
  if (profileButton) profileButton.textContent = user ? "Мой профиль" : "Войти";
  if (sidebarProfile) sidebarProfile.href = user ? "profile.html" : "login.html";
  if (sidebarName) sidebarName.textContent = name;
  if (sidebarAvatar) sidebarAvatar.textContent = name.charAt(0).toUpperCase();
  if (sidebarStatus) sidebarStatus.textContent = user ? `Ученик · ${profile.plan === "premium" ? "Premium" : "Free"}` : "Войти в аккаунт";
  if (logoutButton) logoutButton.hidden = !user;
}

profileButton?.addEventListener("click", () => {
  window.location.href = currentUser ? "profile.html" : "login.html";
});

logoutButton?.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    console.error("OQY sign out failed:", error);
    alert("Не удалось выйти из аккаунта. Попробуй ещё раз.");
    logoutButton.disabled = false;
  }
});

showAccount(null);
onAuthStateChanged(auth, async user => {
  if (!user) {
    showAccount(null);
    return;
  }
  showAccount(user);
  try {
    const snapshot = await get(ref(database, "users/" + user.uid));
    showAccount(user, snapshot.exists() ? snapshot.val() || {} : {});
  } catch (error) {
    console.warn("OQY profile details are temporarily unavailable:", error);
  }
});
