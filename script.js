
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("highScore");
const statusElement = document.getElementById("status");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const restartButton = document.getElementById("restartButton");
const restartSmall = document.getElementById("restartSmall");
const pauseButton = document.getElementById("pauseButton");

const GRID = 20;
const CELL = canvas.width / GRID;
const SPEED = 115;

let snake;
let food;
let direction;
let nextDirection;
let score;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

let gameOver = false;
let paused = false;

let lastTime = 0;
let accumulator = 0;

highScoreElement.textContent = highScore;

// Generate random food
function generateFood() {
    let newFood;

    do {
        newFood = {
            x: Math.floor(Math.random() * GRID),
            y: Math.floor(Math.random() * GRID)
        };
    } while (
        snake.some(part =>
            part.x === newFood.x && part.y === newFood.y
        )
    );

    return newFood;
}

// Start or restart the game
function restartGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    gameOver = false;
    paused = false;

    food = generateFood();

    accumulator = 0;
    lastTime = 0;

    scoreElement.textContent = score;
    overlay.classList.add("hidden");

    statusElement.textContent = "● PLAYING";
    pauseButton.textContent = "Ⅱ PAUSE";

    draw();
}

// Change snake direction
function changeDirection(newDirection) {
    if (gameOver || paused) return;

    if (
        newDirection.x === -direction.x &&
        newDirection.y === -direction.y
    ) {
        return;
    }

    nextDirection = newDirection;
}

// Move snake
function update() {
    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Wall collision
    if (
        head.x < 0 ||
        head.x >= GRID ||
        head.y < 0 ||
        head.y >= GRID
    ) {
        endGame();
        return;
    }

    // Snake collision
    if (
        snake.some(part =>
            part.x === head.x && part.y === head.y
        )
    ) {
        endGame();
        return;
    }

    snake.unshift(head);

    // Eat food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;

        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;

            localStorage.setItem("snakeHighScore", highScore);
        }

        food = generateFood();
    } else {
        snake.pop();
    }
}

// Draw rounded rectangle
function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
}

// Draw game graphics
function draw() {
    // Background
    ctx.fillStyle = "#091322";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = "#142238";
    ctx.lineWidth = 1;

    for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);
        ctx.stroke();
    }

    // Food glow
    ctx.shadowColor = "#ff4f81";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#ff4f81";

    roundedRect(
        food.x * CELL + 5,
        food.y * CELL + 5,
        CELL - 10,
        CELL - 10,
        7
    );

    ctx.shadowBlur = 0;

    // Snake body
    snake.forEach((part, index) => {
        const padding = index === 0 ? 2 : 3;

        const gradient = ctx.createLinearGradient(
            part.x * CELL,
            part.y * CELL,
            (part.x + 1) * CELL,
            (part.y + 1) * CELL
        );

        gradient.addColorStop(0, "#73ffb2");
        gradient.addColorStop(1, "#16c879");

        ctx.fillStyle = gradient;

        if (index === 0) {
            ctx.shadowColor = "#54f5a1";
            ctx.shadowBlur = 15;
        }

        roundedRect(
            part.x * CELL + padding,
            part.y * CELL + padding,
            CELL - padding * 2,
            CELL - padding * 2,
            7
        );

        ctx.shadowBlur = 0;
    });

    // Snake eyes
    const head = snake[0];

    if (head) {
        ctx.fillStyle = "#082019";

        let eye1, eye2;

        if (direction.x === 1) {
            eye1 = [head.x * CELL + 21, head.y * CELL + 10];
            eye2 = [head.x * CELL + 21, head.y * CELL + 20];
        } else if (direction.x === -1) {
            eye1 = [head.x * CELL + 9, head.y * CELL + 10];
            eye2 = [head.x * CELL + 9, head.y * CELL + 20];
        } else if (direction.y === -1) {
            eye1 = [head.x * CELL + 10, head.y * CELL + 9];
            eye2 = [head.x * CELL + 20, head.y * CELL + 9];
        } else {
            eye1 = [head.x * CELL + 10, head.y * CELL + 21];
            eye2 = [head.x * CELL + 20, head.y * CELL + 21];
        }

        [eye1, eye2].forEach(eye => {
            ctx.beginPath();
            ctx.arc(eye[0], eye[1], 2, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

// Game over
function endGame() {
    gameOver = true;

    statusElement.textContent = "● GAME OVER";

    overlayTitle.textContent = "GAME OVER";
    overlayMessage.textContent = `You scored ${score} points!`;
    restartButton.textContent = "PLAY AGAIN ↻";

    overlay.classList.remove("hidden");
}

// Pause and resume
function togglePause() {
    if (gameOver) return;

    paused = !paused;
    accumulator = 0;
    lastTime = 0;

    if (paused) {
        statusElement.textContent = "● PAUSED";
        pauseButton.textContent = "▶ RESUME";

        overlayTitle.textContent = "PAUSED";
        overlayMessage.textContent = "Take a break!";
        restartButton.textContent = "RESUME GAME";

        overlay.classList.remove("hidden");
    } else {
        statusElement.textContent = "● PLAYING";
        pauseButton.textContent = "Ⅱ PAUSE";

        overlay.classList.add("hidden");
    }
}

// Keyboard controls
document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    const controls = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },

        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },

        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },

        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 }
    };

    if (controls[key]) {
        event.preventDefault();
        changeDirection(controls[key]);
    }

    if (key === " " || key === "escape") {
        event.preventDefault();
        togglePause();
    }
});

// Mobile controls
document.querySelectorAll("[data-direction]").forEach(button => {
    button.addEventListener("click", () => {
        const directions = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };

        changeDirection(directions[button.dataset.direction]);
    });
});

// Buttons
restartButton.addEventListener("click", () => {
    if (paused && !gameOver) {
        togglePause();
    } else {
        restartGame();
    }
});

restartSmall.addEventListener("click", restartGame);
pauseButton.addEventListener("click", togglePause);

// Main game loop
function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;

    const delta = Math.min(timestamp - lastTime, 250);
    lastTime = timestamp;

    if (!paused && !gameOver) {
        accumulator += delta;

        while (accumulator >= SPEED) {
            update();
            accumulator -= SPEED;

            if (gameOver) break;
        }

        draw();
    }

    requestAnimationFrame(gameLoop);
}

// Start everything
restartGame();
requestAnimationFrame(gameLoop);
