export function trackGlowGrid(grid: HTMLElement) {
    const cards = [...grid.querySelectorAll<HTMLElement>(".glow-card")];
    grid.addEventListener("pointermove", (event) => {
        // Measure every card before writing styles; interleaving forces a layout per card.
        const measuredCards = cards.map((card) => ({ card, bounds: card.getBoundingClientRect() }));
        measuredCards.forEach(({ card, bounds }) => {
            card.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
            card.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
        });
    });
}
