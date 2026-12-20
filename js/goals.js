import { state } from "./state.js";
import { updateCurrentUser } from "./storage.js";
import { formatCurrency, showToast } from "./utils.js";
import { calculateBalance } from "./finance.js";

export function renderGoals() {
    const goalsList = document.getElementById("goalsList");
    const dashboardGoalsList = document.getElementById("dashboardGoalsList");

    goalsList.replaceChildren();
    dashboardGoalsList.replaceChildren();

    if (state.currentUser.goals.length === 0) {
        goalsList.innerHTML = `<p>Você ainda não possui objetivos cadastrados.</p>`;
        dashboardGoalsList.innerHTML = `<p>Nenhum objetivo criado ainda.</p>`;
        return;
    }

    const available = Math.max(0, calculateBalance());

    state.currentUser.goals.forEach(goal => {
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

export function initGoals() {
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
            goals: [...state.currentUser.goals, newGoal]
        });

        event.target.reset();
        renderGoals();
        showToast("Objetivo criado com sucesso!");
    });
}