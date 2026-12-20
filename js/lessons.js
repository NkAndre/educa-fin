import { LESSONS } from "./data.js";
import { state } from "./state.js";
import { updateCurrentUser } from "./storage.js";
import { showToast } from "./utils.js";
import { updateDashboard } from "./dashboard.js";

function getCompletedLessons() {
    if (!state.currentUser) return [];
    if (!Array.isArray(state.currentUser.completedLessons)) {
        state.currentUser.completedLessons = [];
    }
    return state.currentUser.completedLessons;
}

export function renderLessons() {
    const grid = document.getElementById("lessonsGrid");
    if (!grid || !state.currentUser) return;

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

    state.activeLessonId = lesson.id;
    state.quizAnsweredCorrectly = getCompletedLessons().includes(lesson.id);

    const panel = document.getElementById("lessonModalPanel");
    if (!panel) return;

    document.getElementById("lessonCategoryTag").textContent = lesson.category;
    document.getElementById("lessonTitle").textContent = lesson.title;
    document.getElementById("lessonBody").textContent = lesson.summary;
    document.getElementById("lessonXpReward").textContent = `+${lesson.xp} XP`;
    document.getElementById("quizQuestion").textContent = lesson.question;

    const feedback = document.getElementById("quizFeedback");
    feedback.textContent = state.quizAnsweredCorrectly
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
                state.quizAnsweredCorrectly = true;
                feedback.textContent = "Resposta correta! Agora você pode concluir a lição e ganhar XP.";
            } else {
                state.quizAnsweredCorrectly = false;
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

export function initLessons() {
    document.getElementById("closeLessonBtn")?.addEventListener("click", () => {
        document.getElementById("lessonModalPanel")?.classList.add("hidden");
        state.activeLessonId = null;
    });

    document.getElementById("completeLessonBtn")?.addEventListener("click", () => {
        if (!state.currentUser || !state.activeLessonId) return;
        const lesson = LESSONS.find(item => item.id === state.activeLessonId);
        if (!lesson) return;

        const completed = getCompletedLessons();
        if (completed.includes(lesson.id)) {
            showToast("Você já concluiu esta lição!");
            return;
        }

        if (!state.quizAnsweredCorrectly) {
            showToast("Responda ao quiz corretamente antes de concluir!");
            return;
        }

        updateCurrentUser({
            xp: state.currentUser.xp + lesson.xp,
            completedLessons: [...completed, lesson.id]
        });

        renderLessons();
        updateDashboard();
        openLesson(lesson.id);
        showToast(`Lição concluída! +${lesson.xp} XP`);
    });
}