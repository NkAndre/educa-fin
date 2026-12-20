import { PAGE_TITLES } from "./config.js";
import { state } from "./state.js";
import { updateDashboard } from "./dashboard.js";
import { renderGoals } from "./goals.js";

export function showPage(pageId) {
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
    if (breadcrumb && PAGE_TITLES[pageId]) {
        breadcrumb.textContent = PAGE_TITLES[pageId];
    }

    if (pageId === "dashboard" && state.currentUser) {
        updateDashboard();
        renderGoals();
    }
}

export function initNavigation() {
    document.querySelectorAll(".nav-item").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });
}