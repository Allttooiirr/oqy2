"use strict";

import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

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
onAuthStateChanged(auth, user => {
  if (!user) { showAccount(null); return; }
  let cached={};
  try { cached=JSON.parse(sessionStorage.getItem("oqy-profile-"+user.uid)||"{}"); } catch {}
  showAccount(user,cached);
});
