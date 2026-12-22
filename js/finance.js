import { state } from "./state.js";

export function getLevelInfo(xp) {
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

export function calculateExpenses() {
    return (state.currentUser?.expenses || []).reduce((total, expense) => total + expense.value, 0);
}

export function calculateBalance() {
    return (Number(state.currentUser?.income) || 0) - calculateExpenses();
}