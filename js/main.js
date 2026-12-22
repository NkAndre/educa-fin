import { state } from "./state.js";
import { getCurrentUser } from "./storage.js";
import { initNavigation } from "./navigation.js";
import { initAuth, enterApplication, showAuthScreen } from "./auth.js";
import { initDashboard } from "./dashboard.js";
import { initGoals } from "./goals.js";
import { initChallenges } from "./challenges.js";
import { initLessons } from "./lessons.js";
import { initProfile } from "./profile.js";
import { initAccessibility, loadAccessibilitySettings } from "./accessibility.js";
import { initAdvisor } from "./advisor.js";
import { initAuthCarousel } from "./authCarousel.js";



function initializeApp() {
    console.log("main.js carregou");

    initNavigation();
    initAuth();
    initDashboard();
    initGoals();
    initChallenges();
    initLessons();
    initProfile();
    initAccessibility();
    initAdvisor();
    initAuthCarousel();

    loadAccessibilitySettings();
    state.currentUser = getCurrentUser();

    if (state.currentUser) {
        enterApplication();
    } else {
        showAuthScreen();
    }
}

initializeApp();