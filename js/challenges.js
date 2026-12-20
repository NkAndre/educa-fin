import { CHALLENGES } from "./data.js";
import { state } from "./state.js";
import { updateCurrentUser } from "./storage.js";
import { formatCurrency, showToast } from "./utils.js";
import { calculateBalance } from "./finance.js";
import { updateDashboard } from "./dashboard.js";

function getCompletedChallenges() {
    if (!state.currentUser) return [];
    if (!Array.isArray(state.currentUser.completedChallenges)) {
        state.currentUser.completedChallenges = [];
    }
    return state.currentUser.completedChallenges;
}

function getChallengeAnswers() {
    if (!state.currentUser) return {};
    if (!state.currentUser.challengeAnswers || typeof state.currentUser.challengeAnswers !== "object") {
        state.currentUser.challengeAnswers = {};
    }
    return state.currentUser.challengeAnswers;
}

export function renderChallenges() {
    const grid = document.getElementById("challengesGrid");
    if (!grid || !state.currentUser) return;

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
    if (!challenge || !state.currentUser) return;

    state.activeChallengeId = challenge.id;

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
    const income = state.currentUser.income || 0;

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

export function initChallenges() {
    document.getElementById("closeChallengeBtn")?.addEventListener("click", () => {
        document.getElementById("challengeWorkspace")?.classList.add("hidden");
        state.activeChallengeId = null;
    });

    document.getElementById("resetChallengeBtn")?.addEventListener("click", () => {
        if (!state.currentUser || !state.activeChallengeId) return;
        const challenge = CHALLENGES.find(item => item.id === state.activeChallengeId);
        if (!challenge) return;

        const updatedCompleted = getCompletedChallenges().filter(id => id !== challenge.id);
        const updatedAnswers = { ...getChallengeAnswers() };
        delete updatedAnswers[challenge.id];

        updateCurrentUser({
            xp: Math.max(0, state.currentUser.xp - challenge.xp),
            completedChallenges: updatedCompleted,
            challengeAnswers: updatedAnswers
        });

        renderChallenges();
        updateDashboard();
        openChallenge(challenge.id);
        showToast("Desafio liberado para refazer.");
    });

    document.getElementById("completeChallengeBtn")?.addEventListener("click", () => {
        if (!state.currentUser || !state.activeChallengeId) return;
        const challenge = CHALLENGES.find(item => item.id === state.activeChallengeId);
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
            xp: state.currentUser.xp + challenge.xp,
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
}