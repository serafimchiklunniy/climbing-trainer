"use strict";

const COLUMNS = 10;
const ROWS = 6;
const EXITS = new Map([[39, "Пологий склон"], [50, "Волчий коготь"]]);
const START = [0, 1, 2];

const positions = Array.from({ length: ROWS * COLUMNS }, (_, i) => i);
const neighbors = positions.map(i => positions.filter(j =>
    i !== j && Math.abs(i % COLUMNS - j % COLUMNS) <= 1 &&
    Math.abs(Math.floor(i / COLUMNS) - Math.floor(j / COLUMNS)) <= 1
));
const candidates = positions.filter(i => !EXITS.has(i) && !START.includes(i));

function generateDangers() {
    const count = 12 + Math.floor(Math.random() * 3);
    while (true) {
        const pool = [...candidates];
        const dangers = new Set();
        while (dangers.size < count) {
            const index = Math.floor(Math.random() * pool.length);
            dangers.add(pool.splice(index, 1)[0]);
        }

        // Every safe cell must be reachable without losing health.
        const reachable = new Set([0]);
        for (const cell of reachable) {
            for (const next of neighbors[cell]) {
                if (!dangers.has(next) && !EXITS.has(next)) reachable.add(next);
            }
        }
        if (reachable.size === positions.length - count - EXITS.size) return dangers;
    }
}

function describeSound(count) {
    if (count === 0) return "Вы ничего не слышите.";
    const volume = ["", "едва различимый", "тихий", "приглушённый", "громкий", "очень громкий"];
    return `Вы слышите ${volume[Math.min(count, 5)]} звук осыпающихся камней. [${count}]`;
}

class Climb {
    constructor() {
        this.mapNumber = 1;
        this.score = 0;
        this.reset();
    }

    reset() {
        this.dangers = generateDangers();
        this.nearby = neighbors.map(cells => cells.filter(i => this.dangers.has(i)));
        this.safeCount = positions.length - this.dangers.size - EXITS.size;
        this.revealed = new Set(START);
        this.visited = new Set([0]);
        this.position = 0;
        this.health = 2;
        this.message = "Карта обновлена. Первый безопасный шаг можно сделать вправо.";
    }

    moveTo(next) {
        if (!this.health || EXITS.has(next) || !neighbors[this.position].includes(next)) return;
        this.position = next;
        this.revealed.add(next);

        if (this.dangers.has(next)) {
            this.health--;
            this.message = this.health
                ? "Вы наступили на опасную клетку! Осталась половина здоровья."
                : "Вы наступили на опасную клетку и упали!";
            return;
        }

        this.visited.add(next);
        if (this.visited.size === this.safeCount) {
            this.score += this.health / 2;
            this.mapNumber++;
            this.reset();
            this.message = "Все безопасные клетки пройдены! Карта обновлена.";
            return;
        }

        const dangers = this.nearby[next];
        this.message = describeSound(dangers.length);
        // Keep the original 10% chance per nearby danger, at most one discovery per jump.
        for (const danger of dangers) {
            if (!this.revealed.has(danger) && Math.random() < 0.1) {
                this.revealed.add(danger);
                break;
            }
        }
    }
}
