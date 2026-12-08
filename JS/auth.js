"use strict";

// OQY — Firebase Authentication + Realtime Database profiles

import { auth, database } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    ref,
    set,
    get,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const OQYAuth = {
    mode: "login",

    init() {
        this.loginTab = document.getElementById("loginTab");
        this.registerTab = document.getElementById("registerTab");
        this.authForm = document.getElementById("authForm");
        this.nameGroup = document.getElementById("nameGroup");
        this.termsConsentGroup = document.getElementById("termsConsentGroup");
        this.termsConsent = document.getElementById("termsConsent");

        if (!this.authForm) return;

        this.loginTab?.addEventListener("click", () => this.setMode("login"));
        this.registerTab?.addEventListener("click", () => this.setMode("register"));

        this.authForm.addEventListener("submit", event => {
            event.preventDefault();
            this.handleSubmit();
        });

        this.setMode("login");
        console.log("OQY Authentication initialized");
    },

    setMode(mode) {
        if (!["login", "register"].includes(mode)) return;
        this.mode = mode;
        const isRegister = mode === "register";

        this.loginTab?.classList.toggle("active", !isRegister);
        this.registerTab?.classList.toggle("active", isRegister);
        this.loginTab?.setAttribute("aria-selected", String(!isRegister));
        this.registerTab?.setAttribute("aria-selected", String(isRegister));

        if (this.nameGroup) this.nameGroup.hidden = !isRegister;
        if (this.termsConsentGroup) this.termsConsentGroup.hidden = !isRegister;
        if (this.termsConsent) { this.termsConsent.required = isRegister; if (!isRegister) this.termsConsent.checked = false; }

        const nameInput = document.getElementById("name");
        if (nameInput) nameInput.required = isRegister;

        const submitButton = this.authForm.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = isRegister ? "Создать аккаунт →" : "Войти →";
        }
    },

    async handleSubmit() {
        if (!this.authForm.reportValidity()) return;

        const email = document.getElementById("email")?.value.trim();
        const password = document.getElementById("password")?.value;
        const name = document.getElementById("name")?.value.trim();

        if (!email || !password) {
            this.showError("Заполните email и пароль.");
            return;
        }

        const submitButton = this.authForm.querySelector('button[type="submit"]');
        const originalText = submitButton?.textContent;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Подождите...";
        }

        try {
            if (this.mode === "register") {
                await this.register(email, password, name);
            } else {
                await this.login(email, password);
            }
        } catch (error) {
            console.error("OQY Authentication error:", error);
            this.showError(this.getErrorMessage(error));
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }
        }
    },

    async register(email, password, name) {
        if (!this.termsConsent?.checked) {
            this.showError("Для регистрации необходимо принять Условия использования OQY.");
            return;
        }
        if (!name || name.length > 80) {
            this.showError("Имя должно содержать от 1 до 80 символов.");
            return;
        }
        if (password.length < 8) {
            this.showError("Пароль должен содержать минимум 8 символов.");
            return;
        }

        let result;
        try {
            result = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(result.user, { displayName: name });

            await set(ref(database, "users/" + result.user.uid), {
                uid: result.user.uid,
                name,
                email: result.user.email,
                role: "student",
                plan: "free",
                termsAccepted: true,
                termsVersion: "2026-12-08",
                termsAcceptedAt: serverTimestamp(),
                createdAt: serverTimestamp()
            });

            window.location.href = "student.html";
        } catch (error) {
            if (result?.user) {
                console.error("OQY profile write failed; keeping Auth account for recovery.", error);
            }
            throw error;
        }
    },

    async login(email, password) {
        const result = await signInWithEmailAndPassword(auth, email, password);

        try {
            const profileSnapshot = await get(ref(database, "users/" + result.user.uid));

            if (!profileSnapshot.exists()) {
                const recoveredName = result.user.displayName || email.split("@")[0] || "Ученик";
                await set(ref(database, "users/" + result.user.uid), {
                    uid: result.user.uid,
                    name: recoveredName,
                    email: result.user.email,
                    role: "student",
                    plan: "free",
                    createdAt: serverTimestamp()
                });
                window.location.href = "student.html";
                return;
            }

            const profile = profileSnapshot.val() || {};
            if (profile.role === "student") {
                window.location.href = "student.html";
                return;
            }
            if (profile.role === "admin") {
                window.location.href = "admin.html";
                return;
            }

            await signOut(auth);
            if (profile.role === "business") {
                this.showError("Business Dashboard пока находится в разработке.");
                return;
            }
            if (profile.role === "admin") {
                this.showError("Admin Dashboard пока находится в разработке.");
                return;
            }
            this.showError("Роль аккаунта не распознана.");
        } catch (error) {
            if (auth.currentUser) {
                try { await signOut(auth); }
                catch (signOutError) { console.error("Sign out error:", signOutError); }
            }
            throw error;
        }
    },

    showError(message) {
        let errorElement = document.getElementById("authError");
        if (!errorElement) {
            errorElement = document.createElement("p");
            errorElement.id = "authError";
            errorElement.setAttribute("role", "alert");
            errorElement.style.color = "#dc2626";
            errorElement.style.marginTop = "12px";
            this.authForm.appendChild(errorElement);
        }
        errorElement.textContent = message;
    },

    getErrorMessage(error) {
        const code = typeof error === "string" ? error : (error?.code || "");
        const normalized = String(code).toLowerCase();

        if (normalized.includes("api-key-not-valid") || normalized.includes("invalid-api-key")) {
            return "Firebase API-ключ недействителен. Проверьте Web API Key в настройках проекта Firebase.";
        }
        if (normalized.includes("unauthorized-domain")) {
            return "Домен сайта не разрешён. Добавьте домен OQY в Authentication → Settings → Authorized domains.";
        }
        if (normalized.includes("operation-not-allowed")) {
            return "В Firebase не включён вход по Email/Password. Включите его в Authentication → Sign-in method.";
        }
        if (normalized.includes("email-already-in-use")) return "Этот email уже зарегистрирован.";
        if (normalized.includes("invalid-email")) return "Некорректный email.";
        if (normalized.includes("weak-password")) return "Слишком простой пароль.";
        if (normalized.includes("invalid-credential") || normalized.includes("user-not-found") || normalized.includes("wrong-password")) return "Неверный email или пароль.";
        if (normalized.includes("network-request-failed")) return "Проверьте подключение к интернету.";
        if (normalized.includes("permission-denied") || normalized.includes("database/permission-denied")) {
            return "Realtime Database отклонила доступ. Проверьте Rules и URL базы данных.";
        }
        if (normalized.includes("unavailable") || normalized.includes("network-error")) return "Firebase временно недоступен. Попробуйте позже.";

        return code
            ? "Ошибка Firebase: " + code + ". Проверьте настройки проекта и консоль браузера."
            : "Не удалось выполнить действие. Откройте консоль браузера (F12) и проверьте ошибку Firebase.";
    }
};

document.addEventListener("DOMContentLoaded", () => OQYAuth.init());
