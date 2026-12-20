import { ADVISOR_API_URL } from "./config.js";
import { CHALLENGES, LESSONS } from "./data.js";
import { state } from "./state.js";
import { formatCurrency } from "./utils.js";
import { getLevelInfo, calculateExpenses, calculateBalance } from "./finance.js";

export function setAdvisorVisibility(visible) {
    const fab = document.getElementById("advisorFabBtn");
    if (!fab) return;
    fab.classList.toggle("hidden", !visible);
}

export function setAdvisorDrawerOpen(open) {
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
        state.advisorChatHistory.push({ sender, text });
    }
    return bubble;
}

function renderAdvisorGreeting() {
    if (!state.currentUser || state.advisorInitialized) return;
    state.advisorInitialized = true;
    const balance = calculateBalance();
    appendAdvisorMessage(
        "bot",
        `Olá, ${state.currentUser.name}! Sua renda simulada é ${formatCurrency(state.currentUser.income)} e seu saldo disponível é ${formatCurrency(balance)}. Posso consultar suas despesas, histórico, metas e XP — o que você quer analisar?`,
        false
    );
}

function getAdvisorContext() {
    const user = state.currentUser;
    if (!user) return {};

    const income = Number(user.income) || 0;
    const expensesList = Array.isArray(user.expenses) ? user.expenses : [];
    const goalsList = Array.isArray(user.goals) ? user.goals : [];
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
        userName: user.name,
        role: user.role || "Estudante",
        focusGoal: user.focusGoal || "",
        income,
        totalExpenses,
        balance,
        budgetUsedPercent: income > 0 ? Math.round((totalExpenses / income) * 100) : 0,
        expensesByCategory,
        history,
        goals,
        xp: Number(user.xp) || 0,
        level: getLevelInfo(user.xp).name,
        completedChallengesCount: (user.completedChallenges || []).length,
        totalChallengesCount: CHALLENGES.length,
        completedLessonsCount: (user.completedLessons || []).length,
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
    const user = state.currentUser;
    if (!user) {
        return "Entre na sua conta para que eu possa ler sua renda, despesas, histórico, metas e XP.";
    }

    const q = rawPrompt.toLowerCase().trim();
    const income = Number(user.income) || 0;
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
        if (!user.expenses || user.expenses.length === 0) {
            return "Seu histórico de despesas ainda está vazio.";
        }
        const recent = [...user.expenses]
            .reverse()
            .slice(0, 5)
            .map(item => `• ${item.description} (${item.category}): -${formatCurrency(item.value)} [${item.date}]`)
            .join("\n");
        return `Últimas movimentações registradas:\n${recent}`;
    }

    if (/categoria|gastando mais|onde vai|despesa/.test(q)) {
        if (!user.expenses || user.expenses.length === 0) {
            return "Você ainda não registrou despesas. Vá até a aba Despesas e lance um gasto.";
        }
        const byCat = {};
        user.expenses.forEach(item => {
            byCat[item.category] = (byCat[item.category] || 0) + item.value;
        });
        const ranked = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
        const top = ranked[0];
        const topPct = expenses > 0 ? Math.round((top[1] / expenses) * 100) : 0;
        const resumo = ranked.map(([cat, val]) => `• ${cat}: ${formatCurrency(val)}`).join("\n");
        return `Sua maior categoria é ${top[0]} com ${formatCurrency(top[1])} (${topPct}% do total gasto).\n${resumo}`;
    }

    if (/meta|objetivo|juntar|guardar|reserva/.test(q)) {
        if (!user.goals || user.goals.length === 0) {
            return "Você ainda não criou objetivos financeiros na aba Objetivos.";
        }
        const avail = Math.max(0, balance);
        const linhas = user.goals.map(g => {
            const cov = Math.min(100, Math.round((avail / g.value) * 100));
            return `• ${g.name}: ${formatCurrency(g.value)} (${cov}% coberto pelo saldo atual)`;
        }).join("\n");
        return `Resumo das suas metas com base no saldo positivo de ${formatCurrency(avail)}:\n${linhas}`;
    }

    if (/xp|nível|nivel|desafio|lição|licao|aprender|pont/.test(q)) {
        const chDone = (user.completedChallenges || []).length;
        const lsDone = (user.completedLessons || []).length;
        const level = getLevelInfo(user.xp);
        return `Você tem ${user.xp} XP (${level.name}), com ${chDone}/${CHALLENGES.length} desafios e ${lsDone}/${LESSONS.length} lições concluídas.`;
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
                nome: state.currentUser?.name || "Estudante",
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
    state.advisorChatHistory.push({ sender: "bot", text: reply });
}

export function initAdvisor() {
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
}