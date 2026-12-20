import { CATEGORY_COLORS } from "./config.js";
import { CHALLENGES, LESSONS } from "./data.js";
import { state } from "./state.js";
import { updateCurrentUser } from "./storage.js";
import { formatCurrency, showToast } from "./utils.js";
import { getLevelInfo, calculateExpenses, calculateBalance } from "./finance.js";
import { renderGoals } from "./goals.js";

export function updateDashboard() {
    const user = state.currentUser;
    if (!user) return;

    const totalExpenses = calculateExpenses();
    const balance = calculateBalance();
    const percentUsed = user.income > 0
        ? Math.min(Math.round((totalExpenses / user.income) * 100), 100)
        : 0;

    document.getElementById("userName").textContent = user.name;
    document.getElementById("headerUserName").textContent = user.name;
    document.getElementById("balance").textContent = formatCurrency(balance);
    document.getElementById("dashIncomeLabel").textContent = formatCurrency(user.income);
    document.getElementById("totalExpenses").textContent = formatCurrency(totalExpenses);
    document.getElementById("userXP").innerHTML = `${user.xp} <span>XP</span>`;

    const chDone = (user.completedChallenges || []).length;
    const lsDone = (user.completedLessons || []).length;
    const chStatEl = document.getElementById("dashChallengesStat");
    const lsStatEl = document.getElementById("dashLessonsStat");
    if (chStatEl) chStatEl.textContent = `${chDone}/${CHALLENGES.length}`;
    if (lsStatEl) lsStatEl.textContent = `${lsDone}/${LESSONS.length}`;

    document.getElementById("incomeSummary").textContent = formatCurrency(user.income);
    document.getElementById("expensesSummary").textContent = formatCurrency(totalExpenses);
    document.getElementById("remainingBalance").textContent = formatCurrency(balance);
    document.getElementById("budgetPercent").textContent = `${percentUsed}%`;
    document.getElementById("budgetBar").style.width = `${percentUsed}%`;
    document.getElementById("budgetLimitLabel").textContent = formatCurrency(user.income);

    updateProgress();
    renderCategoryDonutChart(totalExpenses);
    renderCashflowChart(user.income, totalExpenses, balance);
    updateHistory();
}

function updateProgress() {
    const user = state.currentUser;
    const info = getLevelInfo(user.xp);
    const span = Math.max(1, info.nextXp - info.floorXp);
    const progress = Math.min(
        100,
        Math.max(0, Math.round(((user.xp - info.floorXp) / span) * 100))
    );

    const badge = document.getElementById("userLevelBadge");
    if (badge) badge.innerHTML = `<span>★</span> ${info.name}`;

    const nextLabel = document.getElementById("xpNextLabel");
    if (nextLabel) nextLabel.textContent = `${user.xp} / ${info.nextXp} XP para ${info.nextName}`;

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

    const user = state.currentUser;

    if (!user.expenses || user.expenses.length === 0 || totalExpenses <= 0) {
        container.innerHTML = `<p class="empty-state-box">Nenhuma despesa registrada ainda. Vá ao <strong>Simulador</strong> para lançar gastos e ver o gráfico por categoria.</p>`;
        return;
    }

    const totalsByCategory = {};
    user.expenses.forEach(exp => {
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

function updateHistory() {
    const history = document.getElementById("transactionHistory");
    history.replaceChildren();

    const expenses = state.currentUser.expenses;

    if (expenses.length === 0) {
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

    [...expenses].reverse().forEach(expense => {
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

export function initDashboard() {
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
            expenses: [...state.currentUser.expenses, newExpense]
        });

        event.target.reset();
        updateDashboard();
        renderGoals();
        showToast("Despesa registrada com sucesso!");
    });
}