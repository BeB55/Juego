"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const W = canvas.width;
const H = canvas.height;
const keys = {};
const colors = {
  skyTop: "#67b7d1",
  skyBottom: "#b9d99b",
  ink: "#20233a",
  grass: "#65a85b",
  grassLight: "#a7cf70",
  dirt: "#80634b",
  dirtDark: "#574433",
};

const level = {
  spawn: { x: 18, y: 128 },
  goal: { x: 824, y: 126, w: 20, h: 34 },
  gems: [
    { x: 86, y: 116 },
    { x: 180, y: 76 },
    { x: 285, y: 116 },
    { x: 398, y: 84 },
    { x: 510, y: 116 },
    { x: 635, y: 72 },
    { x: 742, y: 116 },
  ],
  platforms: [
    { x: 0, y: 160, w: 110, h: 20 },
    { x: 128, y: 160, w: 74, h: 20 },
    { x: 220, y: 160, w: 112, h: 20 },
    { x: 350, y: 160, w: 90, h: 20 },
    { x: 458, y: 160, w: 100, h: 20 },
    { x: 575, y: 160, w: 78, h: 20 },
    { x: 670, y: 160, w: 170, h: 20 },
    { x: 74, y: 132, w: 38, h: 8 },
    { x: 166, y: 104, w: 40, h: 8 },
    { x: 264, y: 132, w: 42, h: 8 },
    { x: 386, y: 112, w: 42, h: 8 },
    { x: 496, y: 132, w: 38, h: 8 },
    { x: 620, y: 100, w: 44, h: 8 },
    { x: 724, y: 132, w: 38, h: 8 },
  ],
  enemies: [
    { x: 238, y: 148, min: 224, max: 326, dir: 1, speed: 20 },
    { x: 470, y: 148, min: 462, max: 552, dir: -1, speed: 24 },
    { x: 680, y: 148, min: 672, max: 738, dir: 1, speed: 22 },
  ],
};

const player = {
  x: level.spawn.x,
  y: level.spawn.y,
  w: 12,
  h: 16,
  vx: 0,
  vy: 0,
  speed: 72,
  jump: 220,
  grounded: false,
  coyote: 0,
  facing: 1,
  invulnerable: 0,
  gems: 0,
  deaths: 0,
};

let cameraX = 0;
let state = "title";
let winTimer = 0;
let elapsed = 0;
let lastTime = 0;

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
    a.y < b.y + b.h && a.y + a.h > b.y;
}

function resetPlayer() {
  player.x = level.spawn.x;
  player.y = level.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.invulnerable = 1.2;
}

function collectGems() {
  for (const gem of level.gems) {
    if (!gem.collected && rectsOverlap(player, gemBox(gem))) {
      gem.collected = true;
      player.gems++;
    }
  }
}

function gemBox(gem) {
  return { x: gem.x - 3, y: gem.y - 5, w: 6, h: 10 };
}

function loseLife() {
  player.deaths++;
  resetPlayer();
  cameraX = 0;
}

function update(dt) {
  if (state === "title" || state === "gameover") {
    if (keys.jump || keys.enter) startGame();
    return;
  }
  if (state === "won") {
    winTimer -= dt;
    if (winTimer <= 0 && (keys.jump || keys.enter)) startGame();
    return;
  }

  elapsed += dt;
  const moveLeft = keys.left || keys.a;
  const moveRight = keys.right || keys.d;

  if (moveLeft) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (moveRight) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx *= Math.pow(0.001, dt);
  }

  if (player.grounded) player.coyote = 0.09;
  else player.coyote -= dt;

  if (keys.jumpPressed && player.coyote > 0) {
    player.vy = -player.jump;
    player.grounded = false;
    player.coyote = 0;
  }
  keys.jumpPressed = false;

  player.vy += 520 * dt;
  if (player.vy > 300) player.vy = 300;

  player.x += player.vx * dt;
  resolveCollisions("x");
  player.grounded = false;
  player.y += player.vy * dt;
  resolveCollisions("y");

  if (player.invulnerable > 0) player.invulnerable -= dt;

  for (const enemy of level.enemies) {
    enemy.x += enemy.dir * enemy.speed * dt;
    if (enemy.x <= enemy.min || enemy.x >= enemy.max) enemy.dir *= -1;
    const enemyBox = { x: enemy.x, y: enemy.y, w: 12, h: 12 };
    if (player.invulnerable <= 0 && rectsOverlap(player, enemyBox)) {
      loseLife();
    }
  }

  collectGems();

  if (player.y > H + 30) loseLife();

  if (rectsOverlap(player, level.goal)) {
    state = "won";
    winTimer = 0.8;
  }

  cameraX += (Math.max(0, Math.min(level.goal.x - 140, player.x - 120)) - cameraX) * Math.min(1, dt * 8);
}

function resolveCollisions(axis) {
  for (const platform of level.platforms) {
    if (!rectsOverlap(player, platform)) continue;

    if (axis === "x") {
      if (player.vx > 0) player.x = platform.x - player.w;
      if (player.vx < 0) player.x = platform.x + platform.w;
      player.vx = 0;
    } else {
      if (player.vy > 0) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.grounded = true;
      } else if (player.vy < 0) {
        player.y = platform.y + platform.h;
        player.vy = 0;
      }
    }
  }
}

function startGame() {
  if (state === "won") {
    for (const gem of level.gems) gem.collected = false;
  }
  player.gems = 0;
  player.deaths = 0;
  elapsed = 0;
  cameraX = 0;
  resetPlayer();
  state = "playing";
}

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, colors.skyTop);
  gradient.addColorStop(1, colors.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#f7efb0";
  ctx.fillRect(246 - cameraX * 0.05, 24, 18, 18);
  ctx.fillRect(252 - cameraX * 0.05, 21, 6, 24);
  ctx.fillRect(243 - cameraX * 0.05, 30, 24, 6);

  ctx.fillStyle = "#eef5d5";
  drawCloud(44 - cameraX * 0.12, 34);
  drawCloud(145 - cameraX * 0.12, 22);
  drawCloud(286 - cameraX * 0.12, 46);

  ctx.fillStyle = "#82b99a";
  ctx.beginPath();
  ctx.moveTo(0, 130);
  for (let x = -20; x <= W + 40; x += 40) {
    const px = x - (cameraX * 0.2) % 40;
    ctx.lineTo(px, 118 - ((x / 40) % 2) * 8);
    ctx.lineTo(px + 40, 130);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
}

function drawCloud(x, y) {
  ctx.fillRect(Math.floor(x), y, 26, 5);
  ctx.fillRect(Math.floor(x + 5), y - 4, 12, 4);
  ctx.fillRect(Math.floor(x + 20), y - 2, 14, 6);
}

function drawPlatform(p) {
  const x = Math.round(p.x - cameraX);
  ctx.fillStyle = colors.dirt;
  ctx.fillRect(x, p.y, p.w, p.h);
  ctx.fillStyle = colors.grass;
  ctx.fillRect(x, p.y, p.w, 4);
  ctx.fillStyle = colors.grassLight;
  for (let sx = x + 3; sx < x + p.w; sx += 10) {
    ctx.fillRect(sx, p.y - 2, 5, 2);
  }
  ctx.fillStyle = colors.dirtDark;
  for (let sx = x + 6; sx < x + p.w - 2; sx += 16) {
    ctx.fillRect(sx, p.y + 9, 3, 3);
  }
}

function drawGem(gem) {
  if (gem.collected) return;
  const x = Math.round(gem.x - cameraX);
  const y = Math.round(gem.y + Math.sin(elapsed * 5 + gem.x) * 2);
  ctx.fillStyle = "#fff7b2";
  ctx.fillRect(x - 2, y - 4, 4, 2);
  ctx.fillStyle = "#63d9d0";
  ctx.fillRect(x - 4, y - 2, 8, 5);
  ctx.fillStyle = "#37a7ad";
  ctx.fillRect(x - 2, y + 3, 4, 3);
  ctx.fillStyle = "#dfffe8";
  ctx.fillRect(x - 2, y - 1, 2, 2);
}

function drawEnemy(enemy) {
  const x = Math.round(enemy.x - cameraX);
  const y = enemy.y;
  ctx.fillStyle = "#3a2b42";
  ctx.fillRect(x + 1, y + 3, 10, 9);
  ctx.fillStyle = "#9b4a69";
  ctx.fillRect(x + 3, y, 6, 10);
  ctx.fillStyle = "#e9a3b4";
  ctx.fillRect(x + 4, y + 2, 2, 2);
  ctx.fillRect(x + 8, y + 2, 2, 2);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 2, y + 12, 3, 2);
  ctx.fillRect(x + 8, y + 12, 3, 2);
}

function drawPlayer() {
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) return;
  const x = Math.round(player.x - cameraX);
  const y = Math.round(player.y);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 2, y + 2, 8, 12);
  ctx.fillStyle = "#e6a66f";
  ctx.fillRect(x + 3, y + 3, 6, 5);
  ctx.fillStyle = "#6e7eb7";
  ctx.fillRect(x + 2, y + 8, 8, 6);
  ctx.fillStyle = "#d64f67";
  ctx.fillRect(x + (player.facing > 0 ? 7 : 3), y + 4, 2, 2);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 1, y + 14, 4, 2);
  ctx.fillRect(x + 7, y + 14, 4, 2);
  ctx.fillStyle = "#f1eccd";
  ctx.fillRect(x + 2, y, 8, 3);
  ctx.fillRect(x + 1, y + 2, 3, 3);
}

function drawGoal() {
  const x = Math.round(level.goal.x - cameraX);
  const y = level.goal.y;
  ctx.fillStyle = "#6d4d8f";
  ctx.fillRect(x, y, 20, 34);
  ctx.fillStyle = "#9b77bb";
  ctx.fillRect(x + 3, y + 3, 14, 28);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 7, y + 14, 6, 10);
  ctx.fillStyle = "#fff4ad";
  ctx.fillRect(x + 9, y + 16, 2, 6);
  ctx.fillStyle = "#3f3158";
  ctx.fillRect(x - 3, y + 31, 26, 3);
}

function drawHud() {
  ctx.fillStyle = "#20233a";
  ctx.fillRect(8, 7, 82, 18);
  ctx.fillStyle = "#63d9d0";
  ctx.fillRect(14, 12, 6, 8);
  ctx.fillStyle = "#f1eccd";
  ctx.font = "8px monospace";
  ctx.fillText(`x ${player.gems}/${level.gems.length}`, 24, 18);
  ctx.fillText(`MUERTES ${player.deaths}`, 232, 18);
}

function drawOverlay() {
  ctx.fillStyle = "#20233acc";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 20px monospace";

  if (state === "title") {
    ctx.fillText("PIXEL QUEST", W / 2, 72);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px monospace";
    ctx.fillText("RECOGE LAS GEMAS Y LLEGA AL PORTAL", W / 2, 94);
    ctx.fillStyle = "#f1eccd";
    ctx.fillText("W/ESPACIO - SALTAR", W / 2, 112);
    ctx.fillText("A/D o FLECHAS - MOVER", W / 2, 124);
    ctx.fillStyle = "#f4d35e";
    ctx.fillText("PRESIONA ESPACIO", W / 2, 146);
  } else if (state === "won") {
    ctx.fillText("¡NIVEL COMPLETADO!", W / 2, 76);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "9px monospace";
    ctx.fillText(`${player.gems}/${level.gems.length} GEMAS`, W / 2, 96);
    ctx.fillText(`${player.deaths} MUERTES`, W / 2, 110);
    ctx.fillStyle = "#f1eccd";
    ctx.fillText("ESPACIO PARA JUGAR DE NUEVO", W / 2, 132);
  }
  ctx.textAlign = "left";
}

function draw() {
  drawSky();
  for (const platform of level.platforms) drawPlatform(platform);
  for (const gem of level.gems) drawGem(gem);
  drawGoal();
  for (const enemy of level.enemies) drawEnemy(enemy);
  drawPlayer();
  drawHud();
  if (state === "title" || state === "won") drawOverlay();
}

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000 || 0, 0.033);
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const handled = ["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w", "enter"];
  if (handled.includes(key)) event.preventDefault();
  if (!keys[key]) {
    if (key === " " || key === "w" || key === "arrowup") keys.jumpPressed = true;
  }
  keys[key] = true;
  if (key === " " || key === "w" || key === "arrowup") keys.jump = true;
  if (key === "arrowleft" || key === "a") keys.left = true;
  if (key === "arrowright" || key === "d") keys.right = true;
  if (key === "enter") keys.enter = true;
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys[key] = false;
  if (key === " " || key === "w" || key === "arrowup") keys.jump = false;
  if (key === "arrowleft" || key === "a") keys.left = false;
  if (key === "arrowright" || key === "d") keys.right = false;
  if (key === "enter") keys.enter = false;
});

for (const button of document.querySelectorAll("[data-key]")) {
  const key = button.dataset.key;
  const press = (event) => {
    event.preventEvent?.();
    button.classList.add("active");
    if (key === "jump") {
      keys.jump = true;
      keys.jumpPressed = true;
    } else {
      keys[key] = true;
    }
  };
  const release = (event) => {
    event.preventDefault();
    button.classList.remove("active");
    if (key === "jump") keys.jump = false;
    else keys[key] = false;
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
}

requestAnimationFrame(loop);
