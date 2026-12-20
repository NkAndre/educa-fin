import { SESSION_KEY } from "./config.js";
import { state } from "./state.js";
import { getUsers, saveUsers, normalizeUserData } from "./storage.js";
import { showToast } from "./utils.js";
import { showPage } from "./navigation.js";
import { updateDashboard } from "./dashboard.js";
import { updateProfile } from "./profile.js";
import { renderGoals } from "./goals.js";
import { renderChallenges } from "./challenges.js";
import { renderLessons } from "./lessons.js";
import { setHeaderDropdownOpen } from "./accessibility.js";
import { setAdvisorDrawerOpen, setAdvisorVisibility } from "./advisor.js";

export function switchAuthTab(mode) {
    const isLogin = mode === "login";
    document.getElementById("loginBox").classList.toggle("hidden", !isLogin);
    document.getElementById("registerBox").classList.toggle("hidden", isLogin);
    document.getElementById("tabLogin").classList.toggle("active", isLogin);
    document.getElementById("tabRegister").classList.toggle("active", !isLogin);
}

export function showAuthScreen() {
    setAdvisorVisibility(false);
    document.getElementById("authSection").classList.remove("hidden");
    document.getElementById("app").classList.add("hidden");
    switchAuthTab("login");
}

export function enterApplication() {
    document.getElementById("authSection").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    setAdvisorVisibility(true);

    updateDashboard();
    updateProfile();
    renderGoals();
    renderChallenges();
    renderLessons();
    showPage("dashboard");
}

export function initAuth() {
    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    document.getElementById("tabLogin").addEventListener("click", () => switchAuthTab("login"));
    document.getElementById("tabRegister").addEventListener("click", () => switchAuthTab("register"));
    document.getElementById("showRegister").addEventListener("click", () => switchAuthTab("register"));
    document.getElementById("showLogin").addEventListener("click", () => switchAuthTab("login"));

    registerForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const password = document.getElementById("registerPassword").value;

        if (name.length < 2 || password.length < 4) {
            showToast("Informe um nome e uma senha com pelo menos 4 caracteres.");
            return;
        }

        const users = getUsers();
        const existingUser = users.find(user =>
            user.name.toLowerCase() === name.toLowerCase()
        );

        if (existingUser) {
            showToast("Este nome já está cadastrado.");
            return;
        }

        const newUser = normalizeUserData({
            id: Date.now().toString(),
            name,
            password,
            income: 1000
        });

        users.push(newUser);
        saveUsers(users);

        state.currentUser = newUser;
        localStorage.setItem(SESSION_KEY, newUser.id);

        registerForm.reset();
        showToast("Cadastro realizado com sucesso!");
        enterApplication();
    });

    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("loginName").value.trim();
        const password = document.getElementById("loginPassword").value;

        const user = getUsers().find(u =>
            u.name.toLowerCase() === name.toLowerCase() &&
            u.password === password
        );

        if (!user) {
            showToast("Nome ou senha incorretos.");
            return;
        }

        state.currentUser = normalizeUserData(user);
        localStorage.setItem(SESSION_KEY, user.id);
        loginForm.reset();
        enterApplication();
    });

    document.getElementById("logoutButton").addEventListener("click", () => {
        localStorage.removeItem(SESSION_KEY);
        state.currentUser = null;
        state.activeLessonId = null;
        state.activeChallengeId = null;
        state.advisorInitialized = false;
        state.advisorChatHistory = [];
        setHeaderDropdownOpen(false);
        setAdvisorDrawerOpen(false);
        setAdvisorVisibility(false);

        const advisorMsgs = document.getElementById("advisorMessages");
        if (advisorMsgs) advisorMsgs.replaceChildren();

        document.getElementById("app").classList.add("hidden");
        document.getElementById("authSection").classList.remove("hidden");
        switchAuthTab("login");
        showToast("Você saiu da sua conta.");
    });
}