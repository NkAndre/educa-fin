import { STORAGE_KEY, SESSION_KEY } from "./config.js";
import { state } from "./state.js";

export function normalizeUserData(rawUser) {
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

export function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

export function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (!sessionId) return null;
    const found = getUsers().find(user => user.id === sessionId) || null;
    return normalizeUserData(found);
}

export function updateCurrentUser(updatedData) {
    if (!state.currentUser) return;
    const users = getUsers();
    const index = users.findIndex(user => user.id === state.currentUser.id);
    if (index === -1) return;

    users[index] = normalizeUserData({
        ...users[index],
        ...updatedData
    });

    saveUsers(users);
    state.currentUser = users[index];
}