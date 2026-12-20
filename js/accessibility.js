import { A11Y_KEY } from "./config.js";
import { showToast } from "./utils.js";
import { showPage } from "./navigation.js";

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

export function loadAccessibilitySettings() {
    applyA11ySettings(getA11ySettings());
}

function toggleA11yOption(key, toastMsg) {
    const current = getA11ySettings();
    const updated = { ...current, [key]: !current[key] };
    localStorage.setItem(A11Y_KEY, JSON.stringify(updated));
    applyA11ySettings(updated);
    showToast(toastMsg);
}

export function setHeaderDropdownOpen(open) {
    const dropdown = document.getElementById("headerDropdown");
    const btn = document.getElementById("headerMenuBtn");
    if (!dropdown || !btn) return;
    dropdown.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
}

export function initAccessibility() {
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
}