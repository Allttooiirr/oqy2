"use strict";

import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const dashboard = document.querySelector(".student-dashboard");
const logoutButton = document.querySelector(".logout-button");
const heading = document.querySelector(".student-header h1");
const avatar = document.querySelector(".student-avatar");

// Keep the dashboard visible. Authentication state is checked without a
// Realtime Database round-trip; profile details hydrate from local cache.
onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.replace("login.html");
        return;
    }
    let cached = {};
    try { cached = JSON.parse(sessionStorage.getItem("oqy-profile-" + user.uid) || "{}"); } catch {}
    const fallbackName = user.displayName || user.email?.split("@")[0] || "Ученик";
    const name = cached.name || fallbackName;
    if (heading) heading.textContent = "Добро пожаловать, " + name + "!";
    if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
    const plan = document.querySelector(".dashboard-card h2");
    if (plan) plan.textContent = cached.plan === "premium" ? "Premium" : "Free";
    if (dashboard) dashboard.style.visibility = "visible";
});

logoutButton?.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
        await signOut(auth);
        window.location.replace("login.html");
    } catch (error) {
        console.error("OQY logout error:", error);
        logoutButton.disabled = false;
        alert("Не удалось выйти из аккаунта. Попробуй ещё раз.");
    }
});
