"use strict";

import { auth, database } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const guestItems = document.querySelectorAll("[data-auth-guest]");
const userItems = document.querySelectorAll("[data-auth-user]");
const logoutButton = document.querySelector("[data-auth-logout]");

function showAuthState(isSignedIn) {
    guestItems.forEach(item => { item.hidden = isSignedIn; item.style.display = isSignedIn ? "none" : ""; });
    userItems.forEach(item => { item.hidden = !isSignedIn; item.style.display = isSignedIn ? "" : "none"; });
    if (logoutButton) { logoutButton.hidden = !isSignedIn; logoutButton.style.display = isSignedIn ? "" : "none"; }
}

showAuthState(false);

onAuthStateChanged(auth, async user => {
    if (!user) {
        showAuthState(false);
        return;
    }

    // The homepage is public. A profile read failure must never sign the user out.
    showAuthState(true);

    const profileLink = document.querySelector('[data-auth-user][href="profile.html"]');
    if (profileLink) {
        const displayName = user.displayName || user.email || "Мой профиль";
        profileLink.textContent = displayName.length > 22
            ? displayName.slice(0, 20) + "…"
            : displayName;
        profileLink.setAttribute("aria-label", "Открыть профиль");
    }

    try {
        const snapshot = await get(ref(database, "users/" + user.uid));
        const profile = snapshot.exists() ? snapshot.val() : null;
        if (profile && profile.role && profile.role !== "student") {
            console.info("Signed-in account role:", profile.role);
        }
    } catch (error) {
        console.warn("OQY homepage: profile details unavailable; session remains active.", error);
    }
});

logoutButton?.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
        await signOut(auth);
        showAuthState(false);
        window.location.href = "index.html";
    } catch (error) {
        console.error("OQY logout failed:", error);
        logoutButton.disabled = false;
        alert("Не удалось выйти из аккаунта. Попробуй ещё раз.");
    }
});
