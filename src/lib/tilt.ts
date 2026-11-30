const DEFAULT_MAX_DEGREES = 6;

export function trackTilt(element: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }
    const maxDegrees = Number(element.dataset.maxTilt ?? DEFAULT_MAX_DEGREES);
    element.addEventListener("pointermove", (event) => {
        const bounds = element.getBoundingClientRect();
        element.style.setProperty("--tilt-x", `${((event.clientY - bounds.top) / bounds.height - 0.5) * -maxDegrees}deg`);
        element.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - 0.5) * maxDegrees}deg`);
    });
    element.addEventListener("pointerleave", () => {
        element.style.removeProperty("--tilt-x");
        element.style.removeProperty("--tilt-y");
    });
}
