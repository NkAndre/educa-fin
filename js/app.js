// ==========================================
// este nao é mais o arquivo principal
// ==========================================

/** 

const STORAGE_KEY = "educafin_users";
const SESSION_KEY = "educafin_session";
const A11Y_KEY = "educafin_a11y";
const ADVISOR_API_URL = "http://localhost:8000/api/advisor";

let currentUser = null;
let activeLessonId = null;
let quizAnsweredCorrectly = false;
let activeChallengeId = null;
let advisorInitialized = false;
let advisorChatHistory = [];

const CATEGORY_COLORS = {
    "Alimentação": "#237b62",
    "Transporte": "#58a48b",
    "Lazer": "#f2a65a",
    "Educação": "#3c78d8",
    "Outros": "#8fa39b"
};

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

const CHALLENGES = [
    {
        id: "economia-mensal",
        type: "savings",
        category: "RESERVA E METAS",
        icon: "fa-piggy-bank",
        title: "Desafio da economia",
        description: "Defina quanto você pretende guardar neste mês e veja como isso se compara ao seu saldo simulado.",
        xp: 50
    },
    {
        id: "consumo-consciente",
        type: "conscious",
        category: "HÁBITOS DE CONSUMO",
        icon: "fa-cart-shopping",
        title: "Consumo consciente",
        description: "Identifique um gasto por impulso que você pode evitar e escolha uma alternativa mais inteligente.",
        xp: 30
    },
    {
        id: "planejamento-orcamento",
        type: "budget",
        category: "ORÇAMENTO",
        icon: "fa-coins",
        title: "Planejamento financeiro",
        description: "Distribua 100% da sua renda simulada entre necessidades, desejos e reserva/objetivos.",
        xp: 40
    }
];

const pageTitles = {
    dashboard: "Dashboard",
    simulator: "Despesas",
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
        challengeAnswers: {},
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

    if (pageId === "dashboard" && currentUser) {
        updateDashboard();
        renderGoals();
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
    setAdvisorVisibility(true);

    updateDashboard();
    updateProfile();
    renderGoals();
    renderChallenges();
    renderLessons();
    showPage("dashboard");
}

document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    currentUser = null;
    activeLessonId = null;
    activeChallengeId = null;
    advisorInitialized = false;
    advisorChatHistory = [];
    setHeaderDropdownOpen(false);
    setAdvisorDrawerOpen(false);
    setAdvisorVisibility(false);

    const advisorMsgs = document.getElementById("advisorMessages");
    if (advisorMsgs) advisorMsgs.replaceChildren();

    appSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    switchAuthTab("login");
    showToast("Você saiu da sua conta.");
});

// ==========================================
// NÍVEL, DASHBOARD, GRÁFICOS & SIMULADOR
// ==========================================

function getLevelInfo(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    if (safeXp < 100) {
        return {
            name: "Nível Iniciante",
            floorName: "Início",
            nextName: "Organizador",
            floorXp: 0,
            nextXp: 100
        };
    }
    if (safeXp < 220) {
        return {
            name: "Nível Organizador",
            floorName: "Organizador",
            nextName: "Estrategista",
            floorXp: 100,
            nextXp: 220
        };
    }
    return {
        name: "Nível Estrategista",
        floorName: "Estrategista",
        nextName: "Meta Máxima",
        floorXp: 220,
        nextXp: 350
    };
}

function calculateExpenses() {
    return (currentUser?.expenses || []).reduce((total, expense) => total + expense.value, 0);
}

function calculateBalance() {
    return (Number(currentUser?.income) || 0) - calculateExpenses();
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
    document.getElementById("dashIncomeLabel").textContent = formatCurrency(currentUser.income);
    document.getElementById("totalExpenses").textContent = formatCurrency(totalExpenses);
    document.getElementById("userXP").innerHTML = `${currentUser.xp} <span>XP</span>`;

    const chDone = (currentUser.completedChallenges || []).length;
    const lsDone = (currentUser.completedLessons || []).length;
    const chStatEl = document.getElementById("dashChallengesStat");
    const lsStatEl = document.getElementById("dashLessonsStat");
    if (chStatEl) chStatEl.textContent = `${chDone}/${CHALLENGES.length}`;
    if (lsStatEl) lsStatEl.textContent = `${lsDone}/${LESSONS.length}`;

    document.getElementById("incomeSummary").textContent = formatCurrency(currentUser.income);
    document.getElementById("expensesSummary").textContent = formatCurrency(totalExpenses);
    document.getElementById("remainingBalance").textContent = formatCurrency(balance);
    document.getElementById("budgetPercent").textContent = `${percentUsed}%`;
    document.getElementById("budgetBar").style.width = `${percentUsed}%`;
    document.getElementById("budgetLimitLabel").textContent = formatCurrency(currentUser.income);

    updateProgress();
    renderCategoryDonutChart(totalExpenses);
    renderCashflowChart(currentUser.income, totalExpenses, balance);
    updateHistory();
}

function updateProgress() {
    const info = getLevelInfo(currentUser.xp);
    const span = Math.max(1, info.nextXp - info.floorXp);
    const progress = Math.min(
        100,
        Math.max(0, Math.round(((currentUser.xp - info.floorXp) / span) * 100))
    );

    const badge = document.getElementById("userLevelBadge");
    if (badge) badge.innerHTML = `<span>★</span> ${info.name}`;

    const nextLabel = document.getElementById("xpNextLabel");
    if (nextLabel) nextLabel.textContent = `${currentUser.xp} / ${info.nextXp} XP para ${info.nextName}`;

    const floorEl = document.getElementById("xpCurrentFloor");
    const targetEl = document.getElementById("xpNextTarget");
    if (floorEl) floorEl.textContent = info.floorName;
    if (targetEl) targetEl.textContent = info.nextName;

    document.getElementById("progressText").textContent = `${progress}%`;
    document.getElementById("progressFill").style.width = `${progress}%`;
}

function renderCategoryDonutChart(totalExpenses) {
    const container = document.getElementById("categoryChartContainer");
    if (!container) return;

    if (!currentUser.expenses || currentUser.expenses.length === 0 || totalExpenses <= 0) {
        container.innerHTML = `<p class="empty-state-box">Nenhuma despesa registrada ainda. Vá ao <strong>Simulador</strong> para lançar gastos e ver o gráfico por categoria.</p>`;
        return;
    }

    const totalsByCategory = {};
    currentUser.expenses.forEach(exp => {
        totalsByCategory[exp.category] = (totalsByCategory[exp.category] || 0) + exp.value;
    });

    const entries = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);

    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let accumulatedLength = 0;

    const circlesSvg = entries.map(([cat, val]) => {
        const ratio = val / totalExpenses;
        const dashLength = ratio * circumference;
        const color = CATEGORY_COLORS[cat] || "#237b62";
        const offset = -accumulatedLength;
        accumulatedLength += dashLength;

        return `
            <circle
                cx="75"
                cy="75"
                r="${radius}"
                fill="transparent"
                stroke="${color}"
                stroke-width="18"
                stroke-dasharray="${dashLength} ${circumference}"
                stroke-dashoffset="${offset}"
                transform="rotate(-90 75 75)"
            />
        `;
    }).join("");

    const legendHtml = entries.map(([cat, val]) => {
        const pct = Math.round((val / totalExpenses) * 100);
        const color = CATEGORY_COLORS[cat] || "#237b62";
        return `
            <div class="legend-row">
                <div class="legend-left">
                    <span class="legend-dot" style="background:${color};"></span>
                    <span>${cat}</span>
                </div>
                <span class="legend-values">${formatCurrency(val)} (${pct}%)</span>
            </div>
        `;
    }).join("");

    container.innerHTML = `
        <div class="donut-wrap">
            <svg width="150" height="150" viewBox="0 0 150 150">
                <circle cx="75" cy="75" r="${radius}" fill="transparent" stroke="#edf2ef" stroke-width="18" />
                ${circlesSvg}
            </svg>
            <div class="donut-center">
                <strong>${formatCurrency(totalExpenses)}</strong>
                <small>TOTAL GASTO</small>
            </div>
        </div>
        <div class="chart-legend">${legendHtml}</div>
    `;
}

function renderCashflowChart(income, expenses, balance) {
    const container = document.getElementById("cashflowChartContainer");
    if (!container) return;

    const safeIncome = Math.max(0, Number(income) || 0);
    const safeExpenses = Math.max(0, Number(expenses) || 0);
    const maxScale = Math.max(safeIncome, safeExpenses, 1);

    const incomePct = Math.round((safeIncome / maxScale) * 100);
    const expensePct = Math.min(100, Math.round((safeExpenses / maxScale) * 100));
    const remainingPct = safeIncome > 0
        ? Math.max(0, Math.min(100, Math.round((Math.max(0, balance) / safeIncome) * 100)))
        : 0;

    container.innerHTML = `
        <div>
            <div class="cashflow-item-top">
                <strong>Renda mensal</strong>
                <span>${formatCurrency(safeIncome)}</span>
            </div>
            <div class="progress-track large">
                <span style="width:${incomePct}%; background:#237b62;"></span>
            </div>
        </div>

        <div>
            <div class="cashflow-item-top">
                <strong>Despesas totais</strong>
                <span>${formatCurrency(safeExpenses)}</span>
            </div>
            <div class="progress-track large">
                <span style="width:${expensePct}%; background:${balance < 0 ? "#d96b65" : "#f2a65a"};"></span>
            </div>
        </div>

        <div>
            <div class="cashflow-item-top">
                <strong>Saldo restante</strong>
                <span>${formatCurrency(balance)} (${remainingPct}% da renda)</span>
            </div>
            <div class="progress-track large">
                <span style="width:${remainingPct}%; background:${balance < 0 ? "#d96b65" : "#8ec46a"};"></span>
            </div>
        </div>
    `;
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
    renderGoals();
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
    renderGoals();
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

    const available = Math.max(0, calculateBalance());

    currentUser.goals.forEach(goal => {
        const pct = Math.min(100, Math.round((available / goal.value) * 100));

        const card = document.createElement("div");
        card.className = "goal-card";
        card.innerHTML = `
            <h3>${goal.name}</h3>
            <div class="goal-progress-meta">
                <span>Meta: <strong>${formatCurrency(goal.value)}</strong></span>
                <span>Cobertura pelo saldo: <strong>${pct}%</strong></span>
            </div>
            <div class="progress-track">
                <span style="width:${pct}%;"></span>
            </div>
        `;

        goalsList.appendChild(card);
        dashboardGoalsList.appendChild(card.cloneNode(true));
    });
}

// ==========================================
// DESAFIOS INTERATIVOS & XP
// ==========================================

function getCompletedChallenges() {
    if (!currentUser) return [];
    if (!Array.isArray(currentUser.completedChallenges)) {
        currentUser.completedChallenges = [];
    }
    return currentUser.completedChallenges;
}

function getChallengeAnswers() {
    if (!currentUser) return {};
    if (!currentUser.challengeAnswers || typeof currentUser.challengeAnswers !== "object") {
        currentUser.challengeAnswers = {};
    }
    return currentUser.challengeAnswers;
}

function renderChallenges() {
    const grid = document.getElementById("challengesGrid");
    if (!grid || !currentUser) return;

    const completed = getCompletedChallenges();
    const earnedXp = CHALLENGES
        .filter(ch => completed.includes(ch.id))
        .reduce((sum, ch) => sum + ch.xp, 0);

    const pill = document.getElementById("challengesCountPill");
    const xpTotalEl = document.getElementById("challengesXpTotal");
    if (pill) pill.innerHTML = `<span>★</span> ${completed.length}/${CHALLENGES.length} concluídos`;
    if (xpTotalEl) xpTotalEl.textContent = `${earnedXp} XP`;

    grid.replaceChildren();

    CHALLENGES.forEach(challenge => {
        const isDone = completed.includes(challenge.id);
        const card = document.createElement("div");
        card.className = `challenge-card${isDone ? " completed" : ""}`;
        card.innerHTML = `
            ${isDone ? `<span class="challenge-card-badge">Concluído</span>` : ""}
            <div class="card-symbol"><i class="fa-solid ${challenge.icon}"></i></div>
            <h3>${challenge.title}</h3>
            <p>${challenge.description}</p>
            <div class="card-meta">
                <span class="xp-tag">+${challenge.xp} XP</span>
                <button type="button" class="btn btn-primary open-challenge-btn" data-challenge="${challenge.id}">
                    ${isDone ? "Ver / Refazer" : "Praticar desafio"}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });

    grid.querySelectorAll(".open-challenge-btn").forEach(btn => {
        btn.addEventListener("click", () => openChallenge(btn.dataset.challenge));
    });
}

function openChallenge(challengeId) {
    const challenge = CHALLENGES.find(item => item.id === challengeId);
    if (!challenge || !currentUser) return;

    activeChallengeId = challenge.id;

    const workspace = document.getElementById("challengeWorkspace");
    const body = document.getElementById("challengeInteractiveBody");
    const savedBox = document.getElementById("challengeSavedSummary");
    const completeBtn = document.getElementById("completeChallengeBtn");
    const resetBtn = document.getElementById("resetChallengeBtn");

    if (!workspace || !body) return;

    document.getElementById("challengeCategoryTag").textContent = challenge.category;
    document.getElementById("challengeTitle").textContent = challenge.title;
    document.getElementById("challengeDescription").textContent = challenge.description;
    document.getElementById("challengeXpBadge").textContent = `+${challenge.xp} XP`;

    const isDone = getCompletedChallenges().includes(challenge.id);
    const savedAnswer = getChallengeAnswers()[challenge.id];

    completeBtn.disabled = isDone;
    completeBtn.textContent = isDone ? "Desafio concluído" : "Concluir desafio";
    resetBtn.classList.toggle("hidden", !isDone);

    if (savedAnswer) {
        savedBox.classList.remove("hidden");
        savedBox.textContent = `Registro salvo: ${savedAnswer.summary}`;
    } else {
        savedBox.classList.add("hidden");
        savedBox.textContent = "";
    }

    const currentBalance = calculateBalance();
    const income = currentUser.income || 0;

    if (challenge.type === "savings") {
        const defaultSave = savedAnswer?.amount ?? Math.max(Math.round(income * 0.15), 50);
        body.innerHTML = `
            <label for="challengeSaveAmount">Quanto você quer guardar neste mês? (R$)</label>
            <input type="number" id="challengeSaveAmount" min="1" step="0.01" value="${defaultSave}">
            <div id="challengeSaveFeedback" class="challenge-calc-box"></div>
        `;

        const inputEl = document.getElementById("challengeSaveAmount");
        const fbEl = document.getElementById("challengeSaveFeedback");

        const refreshSavingsPreview = () => {
            const val = Number(inputEl.value) || 0;
            const pctIncome = income > 0 ? Math.round((val / income) * 100) : 0;
            const diffBalance = currentBalance - val;

            fbEl.innerHTML = `
                Isso representa <strong>${pctIncome}%</strong> da sua renda (${formatCurrency(income)}).
                ${diffBalance >= 0
                    ? `Após guardar, sobrariam <strong>${formatCurrency(diffBalance)}</strong> do seu saldo simulado.`
                    : `Atenção: esse valor supera seu saldo atual em <strong>${formatCurrency(Math.abs(diffBalance))}</strong>.`
                }
            `;
        };

        inputEl.addEventListener("input", refreshSavingsPreview);
        refreshSavingsPreview();
    }

    if (challenge.type === "conscious") {
        const impulseVal = savedAnswer?.impulse || "";
        const altVal = savedAnswer?.alternative || "";

        body.innerHTML = `
            <label for="challengeImpulseItem">Qual compra ou gasto por impulso você pode evitar?</label>
            <input type="text" id="challengeImpulseItem" placeholder="Ex: Lanche fora toda tarde ou compra por impulso" value="${impulseVal}">

            <label for="challengeAlternativeChoice">Qual alternativa você vai adotar?</label>
            <input type="text" id="challengeAlternativeChoice" placeholder="Ex: Preparar lanche em casa ou esperar 48h antes de comprar" value="${altVal}">
        `;
    }

    if (challenge.type === "budget") {
        const needsPct = savedAnswer?.needs ?? 50;
        const wantsPct = savedAnswer?.wants ?? 30;
        const reservePct = savedAnswer?.reserve ?? 20;

        body.innerHTML = `
            <div class="two-fields">
                <div>
                    <label for="budgetNeedsPct">Necessidades (%)</label>
                    <input type="number" id="budgetNeedsPct" min="0" max="100" value="${needsPct}">
                </div>
                <div>
                    <label for="budgetWantsPct">Desejos (%)</label>
                    <input type="number" id="budgetWantsPct" min="0" max="100" value="${wantsPct}">
                </div>
            </div>
            <label for="budgetReservePct">Reserva / Metas (%)</label>
            <input type="number" id="budgetReservePct" min="0" max="100" value="${reservePct}">
            <div id="challengeBudgetFeedback" class="challenge-calc-box"></div>
        `;

        const nInput = document.getElementById("budgetNeedsPct");
        const wInput = document.getElementById("budgetWantsPct");
        const rInput = document.getElementById("budgetReservePct");
        const fbEl = document.getElementById("challengeBudgetFeedback");

        const refreshBudgetPreview = () => {
            const n = Number(nInput.value) || 0;
            const w = Number(wInput.value) || 0;
            const r = Number(rInput.value) || 0;
            const totalPct = n + w + r;

            fbEl.innerHTML = `
                Soma: <strong>${totalPct}%</strong> (precisa fechar exatamente em <strong>100%</strong>) •
                Necessidades: <strong>${formatCurrency((income * n) / 100)}</strong> •
                Desejos: <strong>${formatCurrency((income * w) / 100)}</strong> •
                Reserva/Metas: <strong>${formatCurrency((income * r) / 100)}</strong>.
            `;
        };

        [nInput, wInput, rInput].forEach(el => el.addEventListener("input", refreshBudgetPreview));
        refreshBudgetPreview();
    }

    workspace.classList.remove("hidden");
    workspace.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.getElementById("closeChallengeBtn")?.addEventListener("click", () => {
    document.getElementById("challengeWorkspace")?.classList.add("hidden");
    activeChallengeId = null;
});

document.getElementById("resetChallengeBtn")?.addEventListener("click", () => {
    if (!currentUser || !activeChallengeId) return;
    const challenge = CHALLENGES.find(item => item.id === activeChallengeId);
    if (!challenge) return;

    const updatedCompleted = getCompletedChallenges().filter(id => id !== challenge.id);
    const updatedAnswers = { ...getChallengeAnswers() };
    delete updatedAnswers[challenge.id];

    updateCurrentUser({
        xp: Math.max(0, currentUser.xp - challenge.xp),
        completedChallenges: updatedCompleted,
        challengeAnswers: updatedAnswers
    });

    renderChallenges();
    updateDashboard();
    openChallenge(challenge.id);
    showToast("Desafio liberado para refazer.");
});

document.getElementById("completeChallengeBtn")?.addEventListener("click", () => {
    if (!currentUser || !activeChallengeId) return;
    const challenge = CHALLENGES.find(item => item.id === activeChallengeId);
    if (!challenge) return;

    if (getCompletedChallenges().includes(challenge.id)) {
        showToast("Você já concluiu este desafio!");
        return;
    }

    let answerData = null;

    if (challenge.type === "savings") {
        const amount = Number(document.getElementById("challengeSaveAmount")?.value);
        if (!Number.isFinite(amount) || amount <= 0) {
            showToast("Informe um valor de economia maior que zero.");
            return;
        }
        answerData = {
            amount,
            summary: `Meta de guardar ${formatCurrency(amount)} no mês.`
        };
    }

    if (challenge.type === "conscious") {
        const impulse = document.getElementById("challengeImpulseItem")?.value.trim();
        const alternative = document.getElementById("challengeAlternativeChoice")?.value.trim();
        if (!impulse || !alternative) {
            showToast("Preencha o gasto a evitar e a alternativa escolhida.");
            return;
        }
        answerData = {
            impulse,
            alternative,
            summary: `Evitar "${impulse}" optando por "${alternative}".`
        };
    }

    if (challenge.type === "budget") {
        const needs = Number(document.getElementById("budgetNeedsPct")?.value);
        const wants = Number(document.getElementById("budgetWantsPct")?.value);
        const reserve = Number(document.getElementById("budgetReservePct")?.value);

        if (![needs, wants, reserve].every(v => Number.isFinite(v) && v >= 0)) {
            showToast("Preencha percentuais válidos.");
            return;
        }
        if (needs + wants + reserve !== 100) {
            showToast("A soma das porcentagens precisa dar exatamente 100%.");
            return;
        }

        answerData = {
            needs,
            wants,
            reserve,
            summary: `${needs}% necessidades, ${wants}% desejos e ${reserve}% reserva/metas.`
        };
    }

    updateCurrentUser({
        xp: currentUser.xp + challenge.xp,
        completedChallenges: [...getCompletedChallenges(), challenge.id],
        challengeAnswers: {
            ...getChallengeAnswers(),
            [challenge.id]: answerData
        }
    });

    renderChallenges();
    updateDashboard();
    openChallenge(challenge.id);
    showToast(`Parabéns! Você ganhou +${challenge.xp} XP!`);
});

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
// MENU SUPERIOR, ACESSIBILIDADE & MODAL SOBRE
// ==========================================

function getA11ySettings() {
    try {
        return {
            largeFont: false,
            highContrast: false,
            reduceMotion: false,
            ...(JSON.parse(localStorage.getItem(A11Y_KEY)) || {})
        };
    } catch {
        return { largeFont: false, highContrast: false, reduceMotion: false };
    }
}

function applyA11ySettings(settings) {
    document.body.classList.toggle("a11y-large-font", Boolean(settings.largeFont));
    document.body.classList.toggle("a11y-high-contrast", Boolean(settings.highContrast));
    document.body.classList.toggle("a11y-reduce-motion", Boolean(settings.reduceMotion));

    const setBadge = (id, active) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = active ? "On" : "Off";
        el.classList.toggle("active", Boolean(active));
    };

    setBadge("largeFontStatus", settings.largeFont);
    setBadge("contrastStatus", settings.highContrast);
    setBadge("motionStatus", settings.reduceMotion);
}

function loadAccessibilitySettings() {
    applyA11ySettings(getA11ySettings());
}

function toggleA11yOption(key, toastMsg) {
    const current = getA11ySettings();
    const updated = { ...current, [key]: !current[key] };
    localStorage.setItem(A11Y_KEY, JSON.stringify(updated));
    applyA11ySettings(updated);
    showToast(toastMsg);
}

function setHeaderDropdownOpen(open) {
    const dropdown = document.getElementById("headerDropdown");
    const btn = document.getElementById("headerMenuBtn");
    if (!dropdown || !btn) return;
    dropdown.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
}

document.getElementById("headerMenuBtn")?.addEventListener("click", event => {
    event.stopPropagation();
    const dropdown = document.getElementById("headerDropdown");
    const isHidden = dropdown?.classList.contains("hidden");
    setHeaderDropdownOpen(Boolean(isHidden));
});

document.addEventListener("click", event => {
    const wrap = document.querySelector(".header-menu-wrap");
    if (wrap && !wrap.contains(event.target)) {
        setHeaderDropdownOpen(false);
    }
});

document.getElementById("toggleLargeFontBtn")?.addEventListener("click", () => {
    toggleA11yOption("largeFont", "Fonte ampliada alternada.");
});

document.getElementById("toggleContrastBtn")?.addEventListener("click", () => {
    toggleA11yOption("highContrast", "Alto contraste alternado.");
});

document.getElementById("toggleMotionBtn")?.addEventListener("click", () => {
    toggleA11yOption("reduceMotion", "Redução de animações alternada.");
});

document.getElementById("openAboutModalBtn")?.addEventListener("click", () => {
    setHeaderDropdownOpen(false);
    document.getElementById("aboutModalBackdrop")?.classList.remove("hidden");
});

document.getElementById("closeAboutModalBtn")?.addEventListener("click", () => {
    document.getElementById("aboutModalBackdrop")?.classList.add("hidden");
});

document.getElementById("aboutModalBackdrop")?.addEventListener("click", event => {
    if (event.target.id === "aboutModalBackdrop") {
        event.currentTarget.classList.add("hidden");
    }
});

document.getElementById("goProfileFromMenuBtn")?.addEventListener("click", () => {
    setHeaderDropdownOpen(false);
    showPage("profile");
});

document.getElementById("logoutFromMenuBtn")?.addEventListener("click", () => {
    setHeaderDropdownOpen(false);
    document.getElementById("logoutButton")?.click();
});

// ==========================================
// CONSELHEIRO FINANCEIRO (API PYTHON + FALLBACK)
// ==========================================

function setAdvisorVisibility(visible) {
    const fab = document.getElementById("advisorFabBtn");
    if (!fab) return;
    fab.classList.toggle("hidden", !visible);
}

function setAdvisorDrawerOpen(open) {
    const drawer = document.getElementById("advisorDrawer");
    if (!drawer) return;
    drawer.classList.toggle("hidden", !open);
    if (open) {
        renderAdvisorGreeting();
        document.getElementById("advisorInput")?.focus();
    }
}

function appendAdvisorMessage(sender, text, recordHistory = true) {
    const container = document.getElementById("advisorMessages");
    if (!container) return;

    const bubble = document.createElement("div");
    bubble.className = `advisor-msg ${sender}`;
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;

    if (recordHistory) {
        advisorChatHistory.push({ sender, text });
    }
    return bubble;
}

function renderAdvisorGreeting() {
    if (!currentUser || advisorInitialized) return;
    advisorInitialized = true;
    const balance = calculateBalance();
    appendAdvisorMessage(
        "bot",
        `Olá, ${currentUser.name}! Sua renda simulada é ${formatCurrency(currentUser.income)} e seu saldo disponível é ${formatCurrency(balance)}. Posso consultar suas despesas, histórico, metas e XP — o que você quer analisar?`,
        false
    );
}

function getAdvisorContext() {
    if (!currentUser) return {};

    const income = Number(currentUser.income) || 0;
    const expensesList = Array.isArray(currentUser.expenses) ? currentUser.expenses : [];
    const goalsList = Array.isArray(currentUser.goals) ? currentUser.goals : [];
    const totalExpenses = calculateExpenses();
    const balance = calculateBalance();
    const positiveBalance = Math.max(0, balance);

    const expensesByCategory = expensesList.reduce((acc, item) => {
        const cat = item.category || "Outros";
        acc[cat] = (acc[cat] || 0) + (Number(item.value) || 0);
        return acc;
    }, {});

    const history = [...expensesList]
        .reverse()
        .slice(0, 15)
        .map(item => ({
            id: item.id,
            description: item.description,
            category: item.category,
            value: Number(item.value) || 0,
            date: item.date || ""
        }));

    const goals = goalsList.map(goal => {
        const target = Number(goal.value) || 0;
        const coveragePercent = target > 0
            ? Math.min(100, Math.round((positiveBalance / target) * 100))
            : 0;
        return {
            id: goal.id,
            name: goal.name,
            targetValue: target,
            coveragePercent
        };
    });

    return {
        userName: currentUser.name,
        role: currentUser.role || "Estudante",
        focusGoal: currentUser.focusGoal || "",
        income,
        totalExpenses,
        balance,
        budgetUsedPercent: income > 0 ? Math.round((totalExpenses / income) * 100) : 0,
        expensesByCategory,
        history,
        goals,
        xp: Number(currentUser.xp) || 0,
        level: getLevelInfo(currentUser.xp).name,
        completedChallengesCount: (currentUser.completedChallenges || []).length,
        totalChallengesCount: CHALLENGES.length,
        completedLessonsCount: (currentUser.completedLessons || []).length,
        totalLessonsCount: LESSONS.length
    };
}

function extractMoneyValue(rawText) {
    const normalized = rawText.replace(/\./g, "").replace(",", ".");
    const match = normalized.match(/(\d+(?:\.\d{1,2})?)/);
    if (!match) return null;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > 0 ? num : null;
}

function buildLocalAdvisorReply(rawPrompt) {
    if (!currentUser) {
        return "Entre na sua conta para que eu possa ler sua renda, despesas, histórico, metas e XP.";
    }

    const q = rawPrompt.toLowerCase().trim();
    const income = Number(currentUser.income) || 0;
    const expenses = calculateExpenses();
    const balance = calculateBalance();
    const pctUsed = income > 0 ? Math.round((expenses / income) * 100) : 0;

    const asksPurchase = /posso (gastar|comprar|pagar)|cabe no orçamento|e se gastar|valor de|r\$|\d+/.test(q);
    const amount = extractMoneyValue(q);
    if (asksPurchase && amount !== null) {
        const after = balance - amount;
        if (after >= 0) {
            return `Simulando um gasto de ${formatCurrency(amount)}: você ainda ficaria com ${formatCurrency(after)} de saldo disponível (de ${formatCurrency(balance)} atuais).`;
        }
        return `Um gasto de ${formatCurrency(amount)} ultrapassaria seu saldo atual em ${formatCurrency(Math.abs(after))}, deixando o orçamento negativo.`;
    }

    if (/histórico|historico|últimos gastos|ultimos gastos|movimentaç|movimentac/.test(q)) {
        if (!currentUser.expenses || currentUser.expenses.length === 0) {
            return "Seu histórico de despesas ainda está vazio.";
        }
        const recent = [...currentUser.expenses]
            .reverse()
            .slice(0, 5)
            .map(item => `• ${item.description} (${item.category}): -${formatCurrency(item.value)} [${item.date}]`)
            .join("\n");
        return `Últimas movimentações registradas:\n${recent}`;
    }

    if (/categoria|gastando mais|onde vai|despesa/.test(q)) {
        if (!currentUser.expenses || currentUser.expenses.length === 0) {
            return "Você ainda não registrou despesas. Vá até a aba Despesas e lance um gasto.";
        }
        const byCat = {};
        currentUser.expenses.forEach(item => {
            byCat[item.category] = (byCat[item.category] || 0) + item.value;
        });
        const ranked = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
        const top = ranked[0];
        const topPct = expenses > 0 ? Math.round((top[1] / expenses) * 100) : 0;
        const resumo = ranked.map(([cat, val]) => `• ${cat}: ${formatCurrency(val)}`).join("\n");
        return `Sua maior categoria é ${top[0]} com ${formatCurrency(top[1])} (${topPct}% do total gasto).\n${resumo}`;
    }

    if (/meta|objetivo|juntar|guardar|reserva/.test(q)) {
        if (!currentUser.goals || currentUser.goals.length === 0) {
            return "Você ainda não criou objetivos financeiros na aba Objetivos.";
        }
        const avail = Math.max(0, balance);
        const linhas = currentUser.goals.map(g => {
            const cov = Math.min(100, Math.round((avail / g.value) * 100));
            return `• ${g.name}: ${formatCurrency(g.value)} (${cov}% coberto pelo saldo atual)`;
        }).join("\n");
        return `Resumo das suas metas com base no saldo positivo de ${formatCurrency(avail)}:\n${linhas}`;
    }

    if (/xp|nível|nivel|desafio|lição|licao|aprender|pont/.test(q)) {
        const chDone = (currentUser.completedChallenges || []).length;
        const lsDone = (currentUser.completedLessons || []).length;
        const level = getLevelInfo(currentUser.xp);
        return `Você tem ${currentUser.xp} XP (${level.name}), com ${chDone}/${CHALLENGES.length} desafios e ${lsDone}/${LESSONS.length} lições concluídas.`;
    }

    const statusMsg = balance < 0
        ? `Atenção: suas despesas (${formatCurrency(expenses)}) superaram sua renda (${formatCurrency(income)}) em ${formatCurrency(Math.abs(balance))}.`
        : `Seu orçamento comprometeu ${pctUsed}% da renda (${formatCurrency(expenses)} de ${formatCurrency(income)}), deixando ${formatCurrency(balance)} livres.`;

    return `${statusMsg}\n(Modo local ativo — inicie o back-end Python para respostas completas com IA.)`;
}

async function fetchAdvisorReply(message) {
    try {
        const res = await fetch(ADVISOR_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                mensagem: message,
                nome: currentUser?.name || "Estudante",
                contexto_financeiro: getAdvisorContext()
            })
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data?.resposta) return data.resposta;
        throw new Error("Resposta sem campo 'resposta'");
    } catch {
        return buildLocalAdvisorReply(message);
    }
}
async function handleAdvisorPrompt(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    setAdvisorDrawerOpen(true);
    appendAdvisorMessage("user", cleanText, true);

    const thinkingBubble = appendAdvisorMessage("bot", "Analisando seus dados...", false);
    const reply = await fetchAdvisorReply(cleanText);
    thinkingBubble.textContent = reply;
    advisorChatHistory.push({ sender: "bot", text: reply });
}

document.getElementById("advisorFabBtn")?.addEventListener("click", () => {
    const drawer = document.getElementById("advisorDrawer");
    const isHidden = drawer?.classList.contains("hidden");
    setAdvisorDrawerOpen(Boolean(isHidden));
});

document.getElementById("closeAdvisorBtn")?.addEventListener("click", () => {
    setAdvisorDrawerOpen(false);
});

document.querySelectorAll(".advisor-chip").forEach(chip => {
    chip.addEventListener("click", () => {
        const promptText = chip.dataset.prompt;
        if (!promptText) return;
        handleAdvisorPrompt(promptText);
    });
});

document.getElementById("advisorForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const input = document.getElementById("advisorInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    input.value = "";
    handleAdvisorPrompt(text);
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

function initializeApp() {
    loadAccessibilitySettings();
    currentUser = getCurrentUser();

    if (currentUser) {
        enterApplication();
    } else {
        setAdvisorVisibility(false);
        authSection.classList.remove("hidden");
        appSection.classList.add("hidden");
        switchAuthTab("login");
    }
}

initializeApp();*/