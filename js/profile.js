import { state } from "./state.js";
import { getUsers, updateCurrentUser } from "./storage.js";
import { showToast } from "./utils.js";
import { updateDashboard } from "./dashboard.js";

function renderAvatars() {
    const avatars = document.querySelectorAll(".profile-avatar, .user-avatar");
    avatars.forEach(element => {
        if (!element) return;
        element.replaceChildren();

        if (state.currentUser?.photo) {
            const image = document.createElement("img");
            image.src = state.currentUser.photo;
            image.alt = "Foto de perfil";
            element.appendChild(image);
        } else {
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-user";
            element.appendChild(icon);
        }
    });
}

export function updateProfile() {
    const user = state.currentUser;
    if (!user) return;

    document.getElementById("profileName").value = user.name;
    document.getElementById("profileRole").value = user.role || "";
    document.getElementById("profileFocusGoal").value = user.focusGoal || "";
    document.getElementById("profileBio").value = user.bio || "";
    document.getElementById("profilePasswordDisplay").value = user.password || "";

    document.getElementById("profileDisplayName").textContent = user.name;

    const rolePart = user.role || "Estudante";
    const goalPart = user.focusGoal ? ` • ${user.focusGoal}` : "";
    document.getElementById("profileDisplayRole").textContent = `${rolePart}${goalPart}`;

    document.getElementById("profileDisplayBio").textContent =
        user.bio?.trim()
            ? user.bio.trim()
            : "Sem bio adicionada ainda.";

    const removeBtn = document.getElementById("removePhotoBtn");
    if (removeBtn) {
        removeBtn.disabled = !user.photo;
    }

    renderAvatars();
}

export function initProfile() {
    document.getElementById("togglePasswordBtn")?.addEventListener("click", () => {
        const passInput = document.getElementById("profilePasswordDisplay");
        const icon = document.getElementById("togglePasswordIcon");
        if (!passInput || !icon) return;

        const showing = passInput.type === "text";
        passInput.type = showing ? "password" : "text";
        icon.className = showing ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    });

    document.getElementById("removePhotoBtn")?.addEventListener("click", () => {
        if (!state.currentUser?.photo) {
            showToast("Nenhuma foto de perfil definida.");
            return;
        }

        updateCurrentUser({ photo: null });
        document.getElementById("profilePhoto").value = "";
        updateProfile();
        showToast("Foto de perfil removida!");
    });

    document.getElementById("profileForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("profileName").value.trim();
        const role = document.getElementById("profileRole").value.trim() || "Estudante";
        const focusGoal = document.getElementById("profileFocusGoal").value;
        const bio = document.getElementById("profileBio").value.trim();

        if (name.length < 2) {
            showToast("Informe um nome válido.");
            return;
        }

        const users = getUsers();
        const nameExists = users.some(user =>
            user.id !== state.currentUser.id &&
            user.name.toLowerCase() === name.toLowerCase()
        );

        if (nameExists) {
            showToast("Este nome já está sendo utilizado.");
            return;
        }

        updateCurrentUser({ name, role, focusGoal, bio });

        updateProfile();
        updateDashboard();
        showToast("Perfil atualizado com sucesso!");
    });

    document.getElementById("profilePhoto").addEventListener("change", event => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Selecione um arquivo de imagem.");
            event.target.value = "";
            return;
        }

        if (file.size > 1024 * 1024) {
            showToast("A imagem deve ter no máximo 1 MB.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            updateCurrentUser({ photo: reader.result });
            updateProfile();
            showToast("Foto de perfil atualizada!");
        };
        reader.readAsDataURL(file);
    });
}