
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 32;
const COLS = 30;
const ROWS = 18;

let gold = 300;
let wood = 150;
let people = 0;
let selected = "house";
let buildings = [];
let day = 1;
let happiness = 100;
let lastIncome = Date.now();

const costs = {
    house: { gold: 50, wood: 20 },
    farm: { gold: 40, wood: 30 },
    castle: { gold: 150, wood: 80 },
    tower: { gold: 60, wood: 40 },
    road: { gold: 5, wood: 0 },
    well: { gold: 30, wood: 10 }
};

// Create forest
let trees = [];

for (let i = 0; i < 95; i++) {
    let x = Math.floor(Math.random() * COLS);
    let y = Math.floor(Math.random() * ROWS);

    trees.push({ x, y, alive: true });
}

const citizens = [];

function updateUI() {
    document.getElementById("gold").textContent = gold;
    document.getElementById("wood").textContent = wood;
    document.getElementById("people").textContent = people;
    document.getElementById("buildingCount").textContent = buildings.length;
    document.getElementById("happiness").textContent = happiness + "%";
    document.getElementById("day").textContent = "☀️ Day " + day;
    document.getElementById("season").textContent =
        ["Spring", "Summer", "Autumn", "Winter"][
            Math.floor((day - 1) / 5) % 4
        ];
}

function message(text) {
    document.getElementById("message").textContent = text;
}

function drawTree(x, y) {
    let px = x * TILE;
    let py = y * TILE;

    ctx.fillStyle = "#684328";
    ctx.fillRect(px + 13, py + 17, 7, 13);

    ctx.fillStyle = "#174e2c";
    ctx.beginPath();
    ctx.arc(px + 16, py + 12, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#28713b";
    ctx.beginPath();
    ctx.arc(px + 11, py + 8, 7, 0, Math.PI * 2);
    ctx.fill();
}

function drawBuilding(b) {
    const x = b.x * TILE;
    const y = b.y * TILE;

    if (b.type === "house") {
        ctx.fillStyle = "#d7b477";
        ctx.fillRect(x + 5, y + 13, 22, 17);

        ctx.fillStyle = "#923e2d";
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 14);
        ctx.lineTo(x + 16, y + 2);
        ctx.lineTo(x + 30, y + 14);
        ctx.fill();

        ctx.fillStyle = "#573622";
        ctx.fillRect(x + 13, y + 20, 7, 10);

        ctx.fillStyle = "#9ce2ef";
        ctx.fillRect(x + 7, y + 18, 5, 5);
    }

    if (b.type === "farm") {
        ctx.fillStyle = "#a77936";
        ctx.fillRect(x + 2, y + 5, 28, 25);

        for (let i = 0; i < 4; i++) {
            ctx.strokeStyle = "#f1d16c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 5, y + 9 + i * 5);
            ctx.lineTo(x + 27, y + 9 + i * 5);
            ctx.stroke();
        }

        ctx.fillStyle = "#438c3a";
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(x + 7 + i * 4, y + 10, 2, 3);
        }
    }

    if (b.type === "castle") {
        ctx.fillStyle = "#b7a18a";
        ctx.fillRect(x + 3, y + 8, 26, 23);

        ctx.fillStyle = "#786b63";
        ctx.fillRect(x + 5, y + 1, 7, 30);
        ctx.fillRect(x + 20, y + 1, 7, 30);

        ctx.fillStyle = "#4b3025";
        ctx.fillRect(x + 12, y + 19, 9, 12);

        ctx.fillStyle = "#e3bb53";
        ctx.fillRect(x + 16, y - 9, 2, 12);

        ctx.fillStyle = "#c73c2e";
        ctx.beginPath();
        ctx.moveTo(x + 18, y - 8);
        ctx.lineTo(x + 29, y - 4);
        ctx.lineTo(x + 18, y);
        ctx.fill();
    }

    if (b.type === "tower") {
        ctx.fillStyle = "#b8a38c";
        ctx.fillRect(x + 8, y + 8, 16, 23);

        ctx.fillStyle = "#655c52";
        ctx.fillRect(x + 5, y + 4, 22, 7);

        ctx.fillStyle = "#553d30";
        ctx.fillRect(x + 13, y + 16, 6, 7);
    }

    if (b.type === "road") {
        ctx.fillStyle = "#a18b66";
        ctx.fillRect(x, y, TILE, TILE);

        ctx.fillStyle = "#c0aa80";
        ctx.fillRect(x + 3, y + 3, 26, 26);
    }

    if (b.type === "well") {
        ctx.fillStyle = "#7b7770";
        ctx.beginPath();
        ctx.arc(x + 16, y + 17, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#3a91a8";
        ctx.beginPath();
        ctx.arc(x + 16, y + 17, 7, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawCitizen(c, time) {
    let x = c.x * TILE + 16;
    let y = c.y * TILE + 16;

    let movement = Math.sin(time / 400 + c.phase) * 3;

    ctx.fillStyle = "#e6b77b";
    ctx.beginPath();
    ctx.arc(x, y + movement - 5, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.color;
    ctx.fillRect(x - 4, y + movement, 8, 10);

    ctx.fillStyle = "#382c21";
    ctx.fillRect(x - 4, y + movement + 9, 3, 6);
    ctx.fillRect(x + 1, y + movement + 9, 3, 6);
}

function draw(time = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grass ground
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            ctx.fillStyle =
                (x + y) % 2 === 0 ? "#83b963" : "#7cae59";

            ctx.fillRect(x * TILE, y * TILE, TILE, TILE);

            ctx.strokeStyle = "rgba(40,80,35,0.12)";
            ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
        }
    }

    // Small grass decoration
    for (let i = 0; i < 80; i++) {
        let x = (i * 137) % canvas.width;
        let y = (i * 89) % canvas.height;

        ctx.fillStyle = "rgba(35,100,40,0.3)";
        ctx.fillRect(x, y, 3, 3);
    }

    // Trees
    trees.forEach(t => {
        if (t.alive) drawTree(t.x, t.y);
    });

    // Buildings
    buildings.forEach(drawBuilding);

    // Citizens
    citizens.forEach(c => drawCitizen(c, time));

    // Day and night
    let night = (Date.now() % 30000) / 30000;

    if (night > 0.55) {
        let darkness = Math.min((night - 0.55) * 1.2, 0.45);
        ctx.fillStyle = `rgba(10,20,55,${darkness})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Mouse preview
    if (mouseX >= 0 && mouseY >= 0) {
        let px = mouseX * TILE;
        let py = mouseY * TILE;

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }

    requestAnimationFrame(draw);
}

let mouseX = -1;
let mouseY = -1;

canvas.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();

    mouseX = Math.floor(
        (e.clientX - rect.left) * canvas.width / rect.width / TILE
    );

    mouseY = Math.floor(
        (e.clientY - rect.top) * canvas.height / rect.height / TILE
    );
});

canvas.addEventListener("mouseleave", () => {
    mouseX = -1;
    mouseY = -1;
});

function occupied(x, y) {
    return buildings.some(b => b.x === x && b.y === y);
}

canvas.addEventListener("click", e => {
    const rect = canvas.getBoundingClientRect();

    const x = Math.floor(
        (e.clientX - rect.left) * canvas.width / rect.width / TILE
    );

    const y = Math.floor(
        (e.clientY - rect.top) * canvas.height / rect.height / TILE
    );

    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;

    // Remove building
    if (selected === "erase") {
        let index = buildings.findIndex(b => b.x === x && b.y === y);

        if (index !== -1) {
            let removed = buildings.splice(index, 1)[0];

            if (removed.type === "house") people = Math.max(0, people - 3);

            if (removed.type === "castle") people = Math.max(0, people - 5);

            happiness = Math.max(0, happiness - 2);
            updateUI();
            message("Building removed!");
        }
        return;
    }

    // Collect wood
    if (selected === "collect") {
        let tree = trees.find(t => t.x === x && t.y === y && t.alive);

        if (tree) {
            tree.alive = false;
            wood += 15;
            updateUI();
            message("+15 Wood collected!");
        } else {
            message("Click on a tree!");
        }
        return;
    }

    if (occupied(x, y)) {
        message("This place is already occupied!");
        return;
    }

    if (trees.some(t => t.x === x && t.y === y && t.alive)) {
        message("Collect the tree before building here!");
        return;
    }

    const cost = costs[selected];

    if (!cost) return;

    if (gold < cost.gold || wood < cost.wood) {
        message("Not enough resources!");
        return;
    }

    gold -= cost.gold;
    wood -= cost.wood;

    buildings.push({ x, y, type: selected });

    if (selected === "house") people += 3;
    if (selected === "castle") people += 5;

    happiness = Math.min(100, happiness + 2);

    updateUI();
    message(selected.toUpperCase() + " built successfully!");
});

// Building selection
document.querySelectorAll(".build").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".build").forEach(b =>
            b.classList.remove("active")
        );

        button.classList.add("active");
        selected = button.dataset.type;

        message("Selected: " + selected);
    });
});

// Collect mode
document.getElementById("collect").addEventListener("click", () => {
    selected = "collect";

    document.querySelectorAll(".build").forEach(b =>
        b.classList.remove("active")
    );

    message("Click trees to collect wood!");
});

// Cancel
document.getElementById("cancel").addEventListener("click", () => {
    selected = "";

    document.querySelectorAll(".build").forEach(b =>
        b.classList.remove("active")
    );

    message("Building cancelled.");
});

// Passive economy
setInterval(() => {
    gold += buildings.filter(b => b.type === "farm").length * 10;
    gold += buildings.filter(b => b.type === "house").length * 3;

    if (buildings.length > 0) {
        day++;
    }

    updateUI();
}, 10000);

// Generate villagers
setInterval(() => {
    citizens.length = 0;

    let homes = buildings.filter(b =>
        b.type === "house" || b.type === "castle"
    );

    homes.forEach(home => {
        for (let i = 0; i < 2; i++) {
            citizens.push({
                x: home.x + Math.random() * 2 - 1,
                y: home.y + Math.random() * 2 - 1,
                phase: Math.random() * 10,
                color: ["#bd443a", "#344e9c", "#d5a63a"][
                    Math.floor(Math.random() * 3)
                ]
            });
        }
    });
}, 3000);

updateUI();
requestAnimationFrame(draw);
