"use strict";
// OQY — Firebase Configuration

import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getDatabase } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

// Web config is public client configuration. Protect data with Realtime
// Database Security Rules; never put service-account credentials in the site.
const firebaseConfig = {
    apiKey: "AIzaSyCvJL73WjnQ2Bsk_7uIZAHzR1Ry4OaW4I_4",
    authDomain: "oqy1-cd6ae.firebaseapp.com",
    databaseURL: "https://oqy1-cd6ae-default-rtdb.firebaseio.com",
    projectId: "oqy1-cd6ae",
    storageBucket: "oqy1-cd6ae.firebasestorage.app",
    messagingSenderId: "292817891512",
    appId: "1:292817891512:web:4e4a5f7c41f98c4f91444d",
    measurementId: "G-RHTNJNHTFQ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export { app, auth, database };

console.log("OQY Firebase initialized (Authentication + Realtime Database)");
