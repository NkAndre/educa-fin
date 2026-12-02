// ==========================================
// EDUCAFIN - JAVASCRIPT COMPLETO
// ==========================================

const STORAGE_KEY = "educafin_users";
const SESSION_KEY = "educafin_session";

let currentUser = null;
let activeLessonId = null;
let quizAnsweredCorrectly = false;

const LESSONS = [
    {
        id: "educacao-financeira",
        category: "FUNDAMENTOS",
        icon: "fa-wallet",
        title: "Educação financeira",
        summary: "Cuidar do dinheiro começa por separar o que você ganha do que você gasta e entender a diferença entre necessidade e impulso.",
        xp: 25,
        question: "Qual é o primeiro passo saudável ao receber uma renda ou mesada?",
        options: [
            "Gastar tudo nos primeiros dias e ajustar depois",
            "Registrar quanto entra e planejar limites antes de gastar",
            "Ignorar pequenos gastos do dia a dia"
        ],
        correctIndex: 1
    },
    {
        id: "orcamento-pessoal",
        category: "PLANEJAMENTO",
        icon: "fa-chart-pie",
        title: "Orçamento pessoal",
        summary: "Um orçamento simples ajuda você a enxergar quanto sobra para metas e evita que as despesas ultrapassem sua renda mensal.",
        xp: 25,
        question: "O que acontece quando suas despesas mensais superam sua renda?",
        options: [
            "Você cria margem automática para investimentos",
            "Seu saldo fica negativo e você perde capacidade de cumprir metas",
            "O orçamento se equilibra sozinho no mês seguinte"
        ],
        correctIndex: 1
    },
    {
        id: "juros-porcentagem",
        category: "MATEMÁTICA FINANCEIRA",
        icon: "fa-percent",
        title: "Juros e porcentagem",
        summary: "Parcelar ou pegar crédito com juros aumenta o valor final pago. Entender percentuais evita compras que parecem baratas no curto prazo.",
        xp: 30,
        question: "Em uma compra parcelada com juros, o valor total pago ao final tende a ser:",
        options: [
            "Menor que o preço à vista",
            "Igual ao preço de etiqueta sem acréscimos",
            "Maior do que o valor original à vista"
        ],
        correctIndex: 2
    }
];

const pageTitles = {
    dashboard: "Dashboard",
    simulator: "Simulador",
    goals: "Objetivos",
    challenges: "Desafios",
    learning: "Aprendizado",
    profile: "Meu perfil"
};

function normalizeUserData(rawUser) {
    if (!rawUser) return null;
    return {
        expenses: [],
        goals: [],
        xp: 0,
        completedChallenges: [],
        completedLessons: [],
        photo: null,
        bio: "",
        role: "Estudante",
        focusGoal: "",
        ...rawUser
    };
}

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (!sessionId) return null;
    const found = getUsers().find(user => user.id === sessionId) || null;
    return normalizeUserData(found);
}

function updateCurrentUser(updatedData) {
    if (!currentUser) return;
    const users = getUsers();
    const index = users.findIndex(user => user.id === currentUser.id);
    if (index === -1) return;

    users[index] = normalizeUserData({
        ...users[index],
        ...updatedData
    });

    saveUsers(users);
    currentUser = users[index];
}

function formatCurrency(value) {
    return Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==========================================
// NAVEGAÇÃO
// ==========================================

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle("active", button.dataset.page === pageId);
    });

    const breadcrumb = document.getElementById("breadcrumbCurrent");
    if (breadcrumb && pageTitles[pageId]) {
        breadcrumb.textContent = pageTitles[pageId];
    }
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// ==========================================
// AUTENTICAÇÃO
// ==========================================

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("app");
const loginBox = document.getElementById("loginBox");
const registerBox = document.getElementById("registerBox");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function switchAuthTab(mode) {
    const isLogin = mode === "login";
    loginBox.classList.toggle("hidden", !isLogin);
    registerBox.classList.toggle("hidden", isLogin);
    tabLogin.classList.toggle("active", isLogin);
    tabRegister.classList.toggle("active", !isLogin);
}

tabLogin.addEventListener("click", () => switchAuthTab("login"));
tabRegister.addEventListener("click", () => switchAuthTab("register"));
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

    currentUser = newUser;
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

    currentUser = normalizeUserData(user);
    localStorage.setItem(SESSION_KEY, user.id);
    loginForm.reset();
    enterApplication();
});

function enterApplication() {
    authSection.classList.add("hidden");
    appSection.classList.remove("hidden");

    updateDashboard();
    updateProfile();
    renderGoals();
    updateChallenges();
    renderLessons();
    showPage("dashboard");
}

document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    currentUser = null;
    activeLessonId = null;

    appSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    switchAuthTab("login");
    showToast("Você saiu da sua conta.");
});

// ==========================================
// DASHBOARD & SIMULADOR
// ==========================================

function calculateExpenses() {
    return currentUser.expenses.reduce((total, expense) => total + expense.value, 0);
}

function calculateBalance() {
    return currentUser.income - calculateExpenses();
}

function updateDashboard() {
    if (!currentUser) return;

    const totalExpenses = calculateExpenses();
    const balance = calculateBalance();
    const percentUsed = currentUser.income > 0
        ? Math.min(Math.round((totalExpenses / currentUser.income) * 100), 100)
        : 0;

    document.getElementById("userName").textContent = currentUser.name;
    document.getElementById("headerUserName").textContent = currentUser.name;
    document.getElementById("balance").textContent = formatCurrency(balance);
    document.getElementById("totalExpenses").textContent = formatCurrency(totalExpenses);
    document.getElementById("userXP").innerHTML = `${currentUser.xp} <span>XP</span>`;

    document.getElementById("incomeSummary").textContent = formatCurrency(currentUser.income);
    document.getElementById("expensesSummary").textContent = formatCurrency(totalExpenses);
    document.getElementById("remainingBalance").textContent = formatCurrency(balance);
    document.getElementById("budgetPercent").textContent = `${percentUsed}%`;
    document.getElementById("budgetBar").style.width = `${percentUsed}%`;
    document.getElementById("budgetLimitLabel").textContent = formatCurrency(currentUser.income);

    updateProgress();
    updateHistory();
}

function updateProgress() {
    const progress = Math.min(currentUser.xp, 100);
    document.getElementById("progressText").textContent = `${progress}%`;
    document.getElementById("progressFill").style.width = `${progress}%`;
}

document.getElementById("saveIncome").addEventListener("click", () => {
    const incomeInput = document.getElementById("monthlyIncome");
    const income = Number(incomeInput.value);

    if (!Number.isFinite(income) || income <= 0) {
        showToast("Informe uma renda válida.");
        return;
    }

    updateCurrentUser({ income });
    incomeInput.value = "";
    updateDashboard();
    showToast("Renda atualizada!");
});

document.getElementById("expenseForm").addEventListener("submit", event => {
    event.preventDefault();

    const description = document.getElementById("expenseDescription").value.trim();
    const category = document.getElementById("expenseCategory").value;
    const value = Number(document.getElementById("expenseValue").value);

    if (!description || !category || !Number.isFinite(value) || value <= 0) {
        showToast("Preencha todos os campos corretamente.");
        return;
    }

    const newExpense = {
        id: Date.now().toString(),
        description,
        category,
        value,
        date: new Date().toLocaleDateString("pt-BR")
    };

    updateCurrentUser({
        expenses: [...currentUser.expenses, newExpense]
    });

    event.target.reset();
    updateDashboard();
    showToast("Despesa registrada com sucesso!");
});

function updateHistory() {
    const history = document.getElementById("transactionHistory");
    history.replaceChildren();

    if (currentUser.expenses.length === 0) {
        history.innerHTML = `
            <div class="history-row">
                <div class="history-info">
                    <strong>Nenhuma movimentação registrada</strong>
                    <small>Adicione despesas no simulador</small>
                </div>
            </div>
        `;
        return;
    }

    [...currentUser.expenses].reverse().forEach(expense => {
        const row = document.createElement("div");
        row.className = "history-row";

        const info = document.createElement("div");
        info.className = "history-info";
        info.innerHTML = `<strong>${expense.description}</strong><small>${expense.category} • ${expense.date}</small>`;

        const amount = document.createElement("span");
        amount.className = "history-amount";
        amount.textContent = `- ${formatCurrency(expense.value)}`;

        row.append(info, amount);
        history.appendChild(row);
    });
}

// ==========================================
// OBJETIVOS FINANCEIROS
// ==========================================

document.getElementById("goalForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();
    const value = Number(document.getElementById("goalValue").value);

    if (!name || !Number.isFinite(value) || value <= 0) {
        showToast("Informe um objetivo e um valor válido.");
        return;
    }

    const newGoal = {
        id: Date.now().toString(),
        name,
        value
    };

    updateCurrentUser({
        goals: [...currentUser.goals, newGoal]
    });

    event.target.reset();
    renderGoals();
    showToast("Objetivo criado com sucesso!");
});

function renderGoals() {
    const goalsList = document.getElementById("goalsList");
    const dashboardGoalsList = document.getElementById("dashboardGoalsList");

    goalsList.replaceChildren();
    dashboardGoalsList.replaceChildren();

    if (currentUser.goals.length === 0) {
        goalsList.innerHTML = `<p>Você ainda não possui objetivos cadastrados.</p>`;
        dashboardGoalsList.innerHTML = `<p>Nenhum objetivo criado ainda.</p>`;
        return;
    }

    currentUser.goals.forEach(goal => {
        const card = document.createElement("div");
        card.className = "goal-card";
        card.innerHTML = `
            <h3>${goal.name}</h3>
            <p>Meta: <strong>${formatCurrency(goal.value)}</strong></p>
        `;

        goalsList.appendChild(card);
        dashboardGoalsList.appendChild(card.cloneNode(true));
    });
}

// ==========================================
// DESAFIOS E XP
// ==========================================

document.querySelectorAll(".challenge-button").forEach(button => {
    const challengeId = button.dataset.xp;

    button.addEventListener("click", () => {
        if (!currentUser) return;

        if (currentUser.completedChallenges.includes(challengeId)) {
            showToast("Você já concluiu este desafio!");
            return;
        }

        const xp = Number(challengeId);

        updateCurrentUser({
            xp: currentUser.xp + xp,
            completedChallenges: [...currentUser.completedChallenges, challengeId]
        });

        updateChallenges();
        updateDashboard();
        showToast(`Parabéns! Você ganhou ${xp} XP!`);
    });
});

function updateChallenges() {
    document.querySelectorAll(".challenge-button").forEach(button => {
        const challengeId = button.dataset.xp;
        const completed = currentUser.completedChallenges.includes(challengeId);

        button.disabled = completed;
        button.textContent = completed ? "Desafio concluído" : "Concluir desafio";
    });
}

// ==========================================
// APRENDIZADO INTERATIVO & QUIZ
// ==========================================

function getCompletedLessons() {
    if (!currentUser) return [];
    if (!Array.isArray(currentUser.completedLessons)) {
        currentUser.completedLessons = [];
    }
    return currentUser.completedLessons;
}

function renderLessons() {
    const grid = document.getElementById("lessonsGrid");
    if (!grid || !currentUser) return;

    const completed = getCompletedLessons();
    const total = LESSONS.length;
    const doneCount = completed.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    const pill = document.getElementById("learningCountPill");
    const pctEl = document.getElementById("learningPercentText");
    if (pill) pill.innerHTML = `<span>★</span> ${doneCount}/${total} concluídas`;
    if (pctEl) pctEl.textContent = `${pct}%`;

    grid.replaceChildren();

    LESSONS.forEach(lesson => {
        const isDone = completed.includes(lesson.id);
        const card = document.createElement("article");
        card.className = `lesson-card${isDone ? " completed" : ""}`;
        card.innerHTML = `
            <div class="lesson-symbol"><i class="fa-solid ${lesson.icon}"></i></div>
            <h3>${lesson.title}</h3>
            <p>${lesson.summary}</p>
            <div class="card-meta">
                <span class="xp-tag">+${lesson.xp} XP</span>
                <button type="button" class="btn btn-primary open-lesson-btn" data-lesson="${lesson.id}">
                    ${isDone ? "Revisar lição" : "Estudar lição"}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });

    grid.querySelectorAll(".open-lesson-btn").forEach(btn => {
        btn.addEventListener("click", () => openLesson(btn.dataset.lesson));
    });
}

function openLesson(lessonId) {
    const lesson = LESSONS.find(item => item.id === lessonId);
    if (!lesson) return;

    activeLessonId = lesson.id;
    quizAnsweredCorrectly = getCompletedLessons().includes(lesson.id);

    const panel = document.getElementById("lessonModalPanel");
    if (!panel) return;

    document.getElementById("lessonCategoryTag").textContent = lesson.category;
    document.getElementById("lessonTitle").textContent = lesson.title;
    document.getElementById("lessonBody").textContent = lesson.summary;
    document.getElementById("lessonXpReward").textContent = `+${lesson.xp} XP`;
    document.getElementById("quizQuestion").textContent = lesson.question;

    const feedback = document.getElementById("quizFeedback");
    feedback.textContent = quizAnsweredCorrectly
        ? "Lição já concluída! Você pode revisar ou concluir outras."
        : "Escolha uma alternativa para validar a lição.";

    const optionsContainer = document.getElementById("quizOptions");
    optionsContainer.replaceChildren();

    lesson.options.forEach((optText, idx) => {
        const optBtn = document.createElement("button");
        optBtn.type = "button";
        optBtn.className = "quiz-option";
        optBtn.textContent = optText;

        optBtn.addEventListener("click", () => {
            optionsContainer.querySelectorAll(".quiz-option").forEach(el => el.classList.remove("selected"));
            optBtn.classList.add("selected");

            if (idx === lesson.correctIndex) {
                quizAnsweredCorrectly = true;
                feedback.textContent = "Resposta correta! Agora você pode concluir a lição e ganhar XP.";
            } else {
                quizAnsweredCorrectly = false;
                feedback.textContent = "Ainda não é essa. Tente outra opção.";
            }
        });

        optionsContainer.appendChild(optBtn);
    });

    const completeBtn = document.getElementById("completeLessonBtn");
    const alreadyDone = getCompletedLessons().includes(lesson.id);
    completeBtn.disabled = alreadyDone;
    completeBtn.textContent = alreadyDone ? "Lição concluída" : "Concluir lição";

    panel.classList.remove("hidden");
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.getElementById("closeLessonBtn")?.addEventListener("click", () => {
    document.getElementById("lessonModalPanel")?.classList.add("hidden");
    activeLessonId = null;
});

document.getElementById("completeLessonBtn")?.addEventListener("click", () => {
    if (!currentUser || !activeLessonId) return;
    const lesson = LESSONS.find(item => item.id === activeLessonId);
    if (!lesson) return;

    const completed = getCompletedLessons();
    if (completed.includes(lesson.id)) {
        showToast("Você já concluiu esta lição!");
        return;
    }

    if (!quizAnsweredCorrectly) {
        showToast("Responda ao quiz corretamente antes de concluir!");
        return;
    }

    updateCurrentUser({
        xp: currentUser.xp + lesson.xp,
        completedLessons: [...completed, lesson.id]
    });

    renderLessons();
    updateDashboard();
    openLesson(lesson.id);
    showToast(`Lição concluída! +${lesson.xp} XP`);
});

// ==========================================
// PERFIL AVANÇADO
// ==========================================

function renderAvatars() {
    const avatars = document.querySelectorAll(".profile-avatar, .user-avatar");
    avatars.forEach(element => {
        if (!element) return;
        element.replaceChildren();

        if (currentUser?.photo) {
            const image = document.createElement("img");
            image.src = currentUser.photo;
            image.alt = "Foto de perfil";
            element.appendChild(image);
        } else {
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-user";
            element.appendChild(icon);
        }
    });
}

function updateProfile() {
    if (!currentUser) return;

    document.getElementById("profileName").value = currentUser.name;
    document.getElementById("profileRole").value = currentUser.role || "";
    document.getElementById("profileFocusGoal").value = currentUser.focusGoal || "";
    document.getElementById("profileBio").value = currentUser.bio || "";
    document.getElementById("profilePasswordDisplay").value = currentUser.password || "";

    document.getElementById("profileDisplayName").textContent = currentUser.name;

    const rolePart = currentUser.role || "Estudante";
    const goalPart = currentUser.focusGoal ? ` • ${currentUser.focusGoal}` : "";
    document.getElementById("profileDisplayRole").textContent = `${rolePart}${goalPart}`;

    document.getElementById("profileDisplayBio").textContent =
        currentUser.bio?.trim()
            ? currentUser.bio.trim()
            : "Sem bio adicionada ainda.";

    const removeBtn = document.getElementById("removePhotoBtn");
    if (removeBtn) {
        removeBtn.disabled = !currentUser.photo;
    }

    renderAvatars();
}

document.getElementById("togglePasswordBtn")?.addEventListener("click", () => {
    const passInput = document.getElementById("profilePasswordDisplay");
    const icon = document.getElementById("togglePasswordIcon");
    if (!passInput || !icon) return;

    const showing = passInput.type === "text";
    passInput.type = showing ? "password" : "text";
    icon.className = showing ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
});

document.getElementById("removePhotoBtn")?.addEventListener("click", () => {
    if (!currentUser?.photo) {
        showToast("Nenhuma foto de perfil definida.");
        return;
    }

    updateCurrentUser({ photo: null });
    document.getElementById("profilePhoto").value = "";
    updateProfile();
    showToast("Foto de perfil removida!");
});

document.getElementById("profileForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("profileName").value.trim();
    const role = document.getElementById("profileRole").value.trim() || "Estudante";
    const focusGoal = document.getElementById("profileFocusGoal").value;
    const bio = document.getElementById("profileBio").value.trim();

    if (name.length < 2) {
        showToast("Informe um nome válido.");
        return;
    }

    const users = getUsers();
    const nameExists = users.some(user =>
        user.id !== currentUser.id &&
        user.name.toLowerCase() === name.toLowerCase()
    );

    if (nameExists) {
        showToast("Este nome já está sendo utilizado.");
        return;
    }

    updateCurrentUser({
        name,
        role,
        focusGoal,
        bio
    });

    updateProfile();
    updateDashboard();
    showToast("Perfil atualizado com sucesso!");
});

document.getElementById("profilePhoto").addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Selecione um arquivo de imagem.");
        event.target.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        showToast("A imagem deve ter no máximo 1 MB.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        updateCurrentUser({ photo: reader.result });
        updateProfile();
        showToast("Foto de perfil atualizada!");
    };
    reader.readAsDataURL(file);
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

function initializeApp() {
    currentUser = getCurrentUser();

    if (currentUser) {
        enterApplication();
    } else {
        authSection.classList.remove("hidden");
        appSection.classList.add("hidden");
        switchAuthTab("login");
    }
}

initializeApp();