const canvas = document.getElementById("gameBoard");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("bestScore");
const messageEl = document.getElementById("message");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const tileSize = 21;
const tileCount = canvas.width / tileSize;
const speed = 120;

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore;
let gameTimer;
let running;
let paused;
let gameOver;

function loadBestScore() {
  return Number(localStorage.getItem("snakeBestScore")) || 0;
}

function saveBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snakeBestScore", String(bestScore));
    bestScoreEl.textContent = bestScore;
  }
}

function resetGame() {
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  running = false;
  paused = false;
  gameOver = false;
  scoreEl.textContent = score;
  messageEl.textContent = "Press Space or tap Start";
  placeFood();
  drawGame();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function startGame() {
  if (gameOver) {
    restartGame();
    return;
  }

  if (running && !paused) return;

  running = true;
  paused = false;
  messageEl.textContent = "";
  clearInterval(gameTimer);
  gameTimer = setInterval(gameLoop, speed);
}

function pauseGame() {
  if (!running) return;

  paused = !paused;
  messageEl.textContent = paused ? "Paused" : "";

  if (paused) {
    clearInterval(gameTimer);
  } else {
    gameTimer = setInterval(gameLoop, speed);
  }
}

function restartGame() {
  clearInterval(gameTimer);
  resetGame();
  startGame();
}

function gameLoop() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  if (hitWall(head) || hitSnake(head)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    saveBestScore();
    placeFood();
  } else {
    snake.pop();
  }

  drawGame();
}

function hitWall(head) {
  return head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
}

function hitSnake(head) {
  return snake.some(segment => segment.x === head.x && segment.y === head.y);
}

function endGame() {
  clearInterval(gameTimer);
  running = false;
  gameOver = true;
  saveBestScore();
  messageEl.textContent = "Game over. Press Restart or Space.";
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFood();
  drawSnake();
}

function drawSnake() {
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#73f7a8" : "#3ddc84";
    ctx.fillRect(
      segment.x * tileSize + 1,
      segment.y * tileSize + 1,
      tileSize - 2,
      tileSize - 2
    );
  });
}

function drawFood() {
  ctx.fillStyle = "#ff5d73";
  ctx.beginPath();
  ctx.arc(
    food.x * tileSize + tileSize / 2,
    food.y * tileSize + tileSize / 2,
    tileSize / 2.8,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function changeDirection(newDirection) {
  const goingOpposite =
    newDirection.x + direction.x === 0 && newDirection.y + direction.y === 0;

  if (!goingOpposite) {
    nextDirection = newDirection;
  }
}

function handleKeydown(event) {
  const keyMap = {
    ArrowUp: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    d: { x: 1, y: 0 }
  };

  if (event.code === "Space") {
    event.preventDefault();
    gameOver ? restartGame() : startGame();
    return;
  }

  if (event.key.toLowerCase() === "p") {
    pauseGame();
    return;
  }

  const move = keyMap[event.key] || keyMap[event.key.toLowerCase()];
  if (move) {
    event.preventDefault();
    changeDirection(move);
    startGame();
  }
}

function handleTouchControls(event) {
  const button = event.target.closest("[data-direction]");
  if (!button) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  changeDirection(directions[button.dataset.direction]);
  startGame();
}

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", restartGame);
document.addEventListener("keydown", handleKeydown);
document.querySelector(".touch-controls").addEventListener("click", handleTouchControls);

bestScore = loadBestScore();
bestScoreEl.textContent = bestScore;
resetGame();
