export function initAuthCarousel() {
    const art = document.querySelector(".auth-art");
    const imageSlide = art?.querySelector(".auth-art-image");
    const dots = art?.querySelectorAll(".auth-art-dot");
    if (!art || !imageSlide || !dots || dots.length === 0) return;

    const INTERVAL_MS = 6000;
    let current = 0; // 0 = texto, 1 = imagem
    let timer = null;

    function goTo(index) {
        current = index;
        imageSlide.classList.toggle("active", current === 1);
        dots.forEach((dot, i) => dot.classList.toggle("active", i === current));
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function start() {
        stop();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timer = setInterval(() => goTo(current === 0 ? 1 : 0), INTERVAL_MS);
    }

    dots.forEach((dot, i) => {
        dot.addEventListener("click", () => {
            goTo(i);
            start();
        });
    });

    art.addEventListener("mouseenter", stop);
    art.addEventListener("mouseleave", start);

    start();
}