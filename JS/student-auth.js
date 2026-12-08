"use strict";

import { auth, database } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    ref,
    get
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const loginPage = "login.html";
const dashboard = document.querySelector(".student-dashboard");
const logoutButton = document.querySelector(".logout-button");

// Keep static dashboard visible while authentication and profile checks run.
if (dashboard) dashboard.style.visibility = "visible";

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.replace(loginPage);
        return;
    }

    try {
        const userSnapshot = await get(ref(database, "users/" + user.uid));
        if (!userSnapshot.exists()) {
            await signOut(auth);
            window.location.replace(loginPage);
            return;
        }

        const profile = userSnapshot.val() || {};
        if (profile.role !== "student") {
            window.location.replace("index.html");
            return;
        }

        const name = String(profile.name || user.displayName || "Ученик");
        const heading = document.querySelector(".student-header h1");
        if (heading) heading.textContent = `Добро пожаловать, ${name}!`;

        const avatar = document.querySelector(".student-avatar");
        if (avatar) avatar.textContent = name.charAt(0).toUpperCase();

        const plan = document.querySelector(".dashboard-card h2");
        if (plan) plan.textContent = profile.plan === "premium" ? "Premium" : "Free";

        if (dashboard) dashboard.style.visibility = "visible";
    } catch (error) {
        // A temporary database outage must not force a valid user to sign out.
        console.error("OQY profile hydration error:", error);
        const heading = document.querySelector(".student-header p");
        if (heading) heading.textContent = "Профиль временно не загрузился. Основные разделы доступны; попробуй обновить страницу позже.";
        if (dashboard) dashboard.style.visibility = "visible";
    }
});

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        try {
            await signOut(auth);
            window.location.replace(loginPage);
        } catch (error) {
            console.error("Logout error:", error);
            alert("Не удалось выйти из аккаунта.");
        }
    });
}
