"use strict";

const game = new Climb();
const field = document.querySelector("#field");
const help = document.querySelector("dialog");
const highlight = document.querySelector("#highlight");
const color = document.querySelector("#color");
const heart = document.querySelector("#heart");
const progress = document.querySelector("#progress");
const loss = document.querySelector("#loss");
const replay = document.querySelector("#replay");

const cells = positions.map(i => {
    const cell = document.createElement("button");
    cell.className = "cell";
    if (EXITS.has(i)) {
        const label = document.createElement("span");
        label.textContent = EXITS.get(i);
        cell.append(label);
        cell.disabled = true;
    } else {
        cell.addEventListener("click", () => move(i));
    }
    field.append(cell);
    return cell;
});

function render() {
    cells.forEach((cell, i) => {
        if (EXITS.has(i)) return;
        const here = game.position === i;
        const open = game.revealed.has(i);
        const danger = open && game.dangers.has(i);
        const reachable = neighbors[game.position].includes(i);
        const count = game.nearby[i].length;
        const mark = danger ? "unsafe0" : "safe" + count;
        const clue = danger ? "Опасность" : count ? "Опасных клеток рядом: " + count : "Щит";

        cell.classList.toggle("safe", open && !danger);
        cell.classList.toggle("unsafe", danger);
        cell.classList.toggle("current", here);
        cell.classList.toggle("reachable", reachable);
        cell.style.setProperty("--mark", open ? `url("new_pics/${mark}.png")` : "none");
        cell.classList.toggle("many", open && !danger && count >= 5);
        // One tab stop follows the cat. Coordinates distinguish even unrevealed cells.
        cell.tabIndex = here ? 0 : -1;
        cell.disabled = !here && !reachable;
        const location = `Ряд ${Math.floor(i / COLUMNS) + 1}, столбец ${i % COLUMNS + 1}`;
        const state = open ? clue : "Неизвестная клетка";
        cell.setAttribute("aria-label", `${here ? "Кот. " : ""}${location}. ${state}`);
    });

    heart.src = ["emptyhealth.png", "halfhealth.png", "fullhealth.png"][game.health];
    heart.alt = ["Нет здоровья", "Половина сердца", "Полное сердце"][game.health];
    document.querySelector("#map-number").textContent = game.mapNumber;
    document.querySelector("#score").textContent = game.score.toLocaleString("ru-RU");
    document.querySelector("#message").textContent = game.message;
    document.querySelector("#count").textContent = game.visited.size + " / " + game.safeCount;
    progress.max = game.safeCount;
    progress.value = game.visited.size;
    loss.hidden = !!game.health;
    field.inert = !game.health;
    if (!loss.hidden) replay.focus({ preventScroll: true });
}

function move(i) {
    if (!cells[i] || cells[i].disabled || i === game.position) return;
    game.moveTo(i);
    render();
    if (game.health) cells[game.position].focus();
}

const directions = {
    KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0],
    KeyQ: [-1, -1], KeyE: [1, -1], KeyZ: [-1, 1], KeyX: [1, 1],
    ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0]
};

document.addEventListener("keydown", event => {
    const vector = directions[event.code];
    if (!vector || help.open || event.altKey || event.ctrlKey || event.metaKey || !game.health) return;
    event.preventDefault();
    move(game.position + vector[0] + vector[1] * COLUMNS);
});

document.querySelector("#help").addEventListener("click", () => help.showModal());
replay.addEventListener("click", () => {
    game.reset();
    render();
    cells[game.position].focus();
});

function applySettings() {
    field.classList.toggle("highlight", highlight.checked);
    document.documentElement.style.setProperty("--safe", color.value);
}

try {
    highlight.checked = localStorage.getItem("climbing.highlight") !== "false";
    color.value = localStorage.getItem("climbing.color") || color.defaultValue;
} catch {
    // The game can also run from a local file with storage disabled.
}

for (const input of [highlight, color]) {
    input.addEventListener("input", applySettings);
    input.addEventListener("change", () => {
        try {
            localStorage.setItem("climbing." + input.id, input === color ? color.value : highlight.checked);
        } catch {
            // Keep the selected settings for this session.
        }
    });
}

applySettings();
render();
