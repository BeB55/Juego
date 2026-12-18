"use strict";

function resetPlayer() {
  player.x = level.spawn.x;
  player.y = level.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.invulnerable = 1.2;
}

function resetEnemies() {
  level.enemies.splice(
    0,
    level.enemies.length,
    ...initialEnemies.map((enemy) => ({ ...enemy })),
  );
  secretRoom.enemies.splice(
    0,
    secretRoom.enemies.length,
    ...initialSecretEnemies.map((enemy) => ({ ...enemy })),
  );
  enemyBullets.length = 0;
}

function getActiveEnemies() {
  return secretRoomActive ? secretRoom.enemies : level.enemies;
}

function updateFallingEnemies(dt) {
  const enemies = getActiveEnemies();
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    if (!enemy.dying) continue;

    enemy.fallVelocity = Math.min(enemy.fallVelocity + 520 * dt, 300);
    enemy.y += enemy.fallVelocity * dt;
    if (enemy.y > H) enemies.splice(i, 1);
  }
}

function updateEnemyBullets(dt) {
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const bullet = enemyBullets[i];
    bullet.x += bullet.vx * dt;
    bullet.life -= dt;
    if (bullet.life <= 0 || bullet.x < cameraX - 20 || bullet.x > cameraX + W + 20) {
      enemyBullets.splice(i, 1);
      continue;
    }

    if (!rectsOverlap(player, bullet)) continue;
    enemyBullets.splice(i, 1);
    if (player.invulnerable > 0) continue;
    if (player.shieldCooldown <= 0) {
      player.shieldCooldown = 15;
      player.shieldFlash = 0.45;
      saveActivePlayerProfile();
      playSound("coin");
    } else {
      loseLife();
      return true;
    }
  }
  return false;
}

function fireEnemyBullet(enemy) {
  const direction = player.x < enemy.x ? -1 : 1;
  enemy.dir = direction;
  enemyBullets.push({
    x: enemy.x + (direction > 0 ? 12 : -3),
    y: enemy.y + 6,
    w: 4,
    h: 2,
    vx: direction * 66,
    life: 4,
  });
}

function getActivePlatforms() {
  return secretRoomActive ? secretRoom.platforms : level.platforms;
}

function enterSecretRoom() {
  secretReturn = { x: player.x, y: player.y, cameraX };
  secretRoomActive = true;
  levelMusic.pause();
  player.x = secretRoom.x + 20;
  player.y = 144;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.coyote = 0;
  cameraX = secretRoom.x;
  playSound("secret");
}

function exitSecretRoom() {
  if (!secretReturn) return;
  player.bankedBills = Math.max(player.bankedBills, player.secretBills);
  secretRoomCompleted = true;
  player.x = secretReturn.x;
  player.y = secretReturn.y;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  cameraX = secretReturn.cameraX;
  secretReturn = null;
  secretRoomActive = false;
  playLevelMusic();
}

function handleSecretCode(key) {
  if (state !== "playing" || secretRoomActive || key.length !== 1 || !/[a-z]/.test(key)) {
    secretCodeBuffer = "";
    return false;
  }

  const secretCode = secretCodes[activeLevelIndex];
  const next = secretCodeBuffer + key;
  let matched = false;
  if (secretCode.startsWith(next)) {
    secretCodeBuffer = next;
    matched = true;
  } else {
    secretCodeBuffer = key === secretCode[0] ? key : "";
    matched = secretCodeBuffer.length > 0;
  }

  if (secretCodeBuffer === secretCode) {
    secretCodeBuffer = "";
    enterSecretRoom();
    return true;
  }
  return matched;
}

function collectItems() {
  const items = secretRoomActive ? secretRoom.bills : level.coins;
  for (const item of items) {
    if (item.visible === false) continue;
    const box = secretRoomActive ? billBox(item) : coinBox(item);
    if (!item.collected && rectsOverlap(player, box)) {
      item.collected = true;
      if (secretRoomActive) {
        player.secretBills++;
        player.score += scoreValues.bill;
      } else {
        player.score += scoreValues.coin;
        playSound("coin");
      }
    }
  }
}

function billBox(bill) {
  return { x: bill.x - 5, y: bill.y - 4, w: 10, h: 8 };
}

function coinBox(coin) {
  return { x: coin.x - 4, y: coin.y - 5, w: 8, h: 10 };
}

function loseLife() {
  player.deaths++;
  player.lives--;
  player.score = Math.max(0, player.score - scoreValues.lifeLoss);
  saveActivePlayerProfile();
  const nextPlayerIndex = playersInMatch > 1
    ? findNextPlayerWithLives()
    : player.lives > 0 ? activePlayerIndex : -1;
  playSound(nextPlayerIndex === -1 ? "gameover" : "hurt");
  secretRoomActive = false;
  secretCodeBuffer = "";
  secretReturn = null;
  resetEnemies();
  for (const coin of level.coins) coin.collected = false;

  if (playersInMatch > 1) {
    for (const bill of secretRoom.bills) bill.collected = false;
    player.secretBills = 0;
    secretRoomCompleted = false;
    elapsed = 0;
    levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
    cameraX = 0;
    clearPlayerInput();
    resetPlayer();

    if (nextPlayerIndex === -1) {
      state = "gameover";
      levelMusic.pause();
      return;
    }

    activePlayerIndex = nextPlayerIndex;
    loadPlayerProfile(activePlayerIndex);
    player.secretBills = 0;
    state = "playing";
    playLevelMusic(true);
    return;
  }

  resetPlayer();
  if (!secretRoomCompleted) {
    for (const bill of secretRoom.bills) bill.collected = false;
    player.secretBills = 0;
  }
  cameraX = 0;
  if (player.lives <= 0) {
    state = "gameover";
    levelMusic.pause();
  } else {
    playLevelMusic();
  }
}

function update(dt) {
  if (state === "paused") return;
  updateFallingEnemies(dt);
  if (state === "title") {
    if (menuPage === "main" && (keys.jump || keys.enter)) {
      menuReturnPage = "main";
      setMenuPage("players");
      clearPlayerInput();
    }
    return;
  }
  if (state === "gameover") {
    if (keys.jump || keys.enter) startGame(playersInMatch);
    return;
  }
  if (state === "won") {
    winTimer -= dt;
    if (winTimer <= 0 && (keys.jump || keys.enter)) continueAfterVictory();
    return;
  }

  if (activeLevelIndex === 1) {
    player.shieldCooldown = Math.max(0, player.shieldCooldown - dt);
    player.shieldFlash = Math.max(0, player.shieldFlash - dt);
    if (!secretRoomActive) nyAirplaneElapsed += dt;
  }
  levelTimeRemaining = Math.max(0, levelTimeRemaining - dt);
  if (levelTimeRemaining === 0) {
    loseLife();
    if (state !== "gameover") levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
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
    playSound("jump");
  }
  keys.jumpPressed = false;

  const gravity = player.vy < 0 && !keys.jump ? JUMP_RELEASE_GRAVITY : GRAVITY;
  player.vy += gravity * dt;
  if (player.vy > 300) player.vy = 300;

  player.x += player.vx * dt;
  resolveCollisions("x");
  if (secretRoomActive && player.x < secretRoom.x) {
    player.x = secretRoom.x;
    if (player.vx < 0) player.vx = 0;
  } else if (secretRoomActive && player.x > secretRoom.x + secretRoom.width - player.w) {
    player.x = secretRoom.x + secretRoom.width - player.w;
    if (player.vx > 0) player.vx = 0;
  } else if (!secretRoomActive && player.x < 0) {
    player.x = 0;
    if (player.vx < 0) player.vx = 0;
  }
  player.grounded = false;
  const previousY = player.y;
  const wasFalling = player.vy > 0;
  player.y += player.vy * dt;
  resolveCollisions("y");

  if (player.invulnerable > 0) player.invulnerable -= dt;

  const activeEnemies = getActiveEnemies();
  for (let i = 0; i < activeEnemies.length; i++) {
    const enemy = activeEnemies[i];
    if (enemy.dying) continue;
    enemy.x += enemy.dir * enemy.speed * dt;
    if (enemy.x <= enemy.min) {
      enemy.x = enemy.min;
      enemy.dir = 1;
    } else if (enemy.x >= enemy.max) {
      enemy.x = enemy.max;
      enemy.dir = -1;
    }

    if (activeLevelIndex === 1) {
      enemy.shootTimer -= dt;
      if (enemy.shootTimer <= 0 && Math.abs(player.x - enemy.x) < 190) {
        fireEnemyBullet(enemy);
        enemy.shootTimer = enemy.fireRate;
      }
    }

    const enemyBox = { x: enemy.x, y: enemy.y, w: 12, h: 12 };
    const landedOnEnemy = wasFalling &&
      previousY + player.h <= enemy.y &&
      player.y + player.h >= enemy.y &&
      player.x < enemy.x + enemyBox.w &&
      player.x + player.w > enemy.x;

    if (landedOnEnemy) {
      player.y = enemy.y - player.h;
      player.vy = -player.jump * 0.5;
      player.grounded = false;
      player.score += scoreValues.enemy;
      playSound("kill");
      enemy.dying = true;
      enemy.fallVelocity = 0;
    } else if (player.invulnerable <= 0 && rectsOverlap(player, enemyBox)) {
      loseLife();
      break;
    }
  }

  if (activeLevelIndex === 1 && updateEnemyBullets(dt)) return;
  collectItems();

  if (player.y > H + 30) loseLife();

  if (secretRoomActive && rectsOverlap(player, secretRoom.exit)) {
    exitSecretRoom();
  } else if (!secretRoomActive && rectsOverlap(player, level.goal)) {
    state = "won";
    winTimer = 0.8;
    playSound("win");
  }

  const cameraMin = secretRoomActive ? secretRoom.x : 0;
  const cameraMax = secretRoomActive
    ? secretRoom.x + secretRoom.width - W
    : level.goal.x - 140;
  const targetCameraX = Math.max(cameraMin, Math.min(cameraMax, player.x - 120));
  cameraX += (targetCameraX - cameraX) * Math.min(1, dt * 8);
}

function resolveCollisions(axis) {
  for (const platform of getActivePlatforms()) {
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

  if (secretRoomActive) return;
  for (const block of blocks) {
    if (!rectsOverlap(player, block)) continue;

    if (axis === "x") {
      if (player.vx > 0) player.x = block.x - player.w;
      if (player.vx < 0) player.x = block.x + block.w;
      player.vx = 0;
    } else if (player.vy > 0) {
      player.y = block.y - player.h;
      player.vy = 0;
      player.grounded = true;
    } else if (player.vy < 0) {
      player.y = block.y + block.h;
      player.vy = 0;
      if (block.type === "life" && !block.rewarded) {
        block.revealed = true;
        block.rewarded = true;
        player.lives++;
        saveActivePlayerProfile();
        playSound("coin");
      }
    }
  }
}

function startGame(playerCount = 1) {
  playersInMatch = playerCount;
  activePlayerIndex = 0;
  for (const profile of playerProfiles) {
    profile.lives = 3;
    profile.score = 0;
    profile.deaths = 0;
    profile.bankedBills = 0;
    profile.shieldCooldown = 0;
  }
  configureActiveLevel(0);
  loadPlayerProfile(activePlayerIndex);
  for (const coin of level.coins) coin.collected = false;
  for (const bill of secretRoom.bills) bill.collected = false;
  resetEnemies();
  for (const block of blocks) {
    block.revealed = block.type !== "life";
    block.rewarded = false;
  }
  player.secretBills = 0;
  elapsed = 0;
  nyAirplaneElapsed = 0;
  levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
  secretRoomActive = false;
  secretRoomCompleted = false;
  secretCodeBuffer = "";
  secretReturn = null;
  cameraX = 0;
  clearPlayerInput();
  resetPlayer();
  state = "playing";
  playLevelMusic(true);
}

function beginLevel(index) {
  configureActiveLevel(index);
  for (const coin of level.coins) coin.collected = false;
  for (const bill of secretRoom.bills) bill.collected = false;
  resetEnemies();
  player.secretBills = 0;
  player.shieldCooldown = 0;
  player.shieldFlash = 0;
  for (const profile of playerProfiles) profile.shieldCooldown = 0;
  secretRoomActive = false;
  secretRoomCompleted = false;
  secretCodeBuffer = "";
  secretReturn = null;
  elapsed = 0;
  nyAirplaneElapsed = 0;
  levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
  cameraX = 0;
  clearPlayerInput();
  resetPlayer();
  state = "playing";
  playLevelMusic(true);
}

function continueAfterVictory() {
  if (activeLevelIndex + 1 < levelDefinitions.length) {
    saveActivePlayerProfile();
    beginLevel(activeLevelIndex + 1);
  } else {
    returnToMainMenu();
  }
}

function clearPlayerInput() {
  pressedCodes.clear();
  keys.left = false;
  keys.right = false;
  keys.jump = false;
  keys.jumpPressed = false;
  keys.enter = false;
  keys.touchLeft = false;
  keys.touchRight = false;
  keys.touchJump = false;
}

function pauseGame() {
  if (state !== "playing") return;
  clearPlayerInput();
  if (!secretRoomActive) levelMusic.pause();
  state = "paused";
  setMenuPage("pause");
}

function resumeGame() {
  if (state !== "paused") return;
  clearPlayerInput();
  state = "playing";
  if (!secretRoomActive) playLevelMusic();
  setMenuPage("pause");
}

function returnToMainMenu() {
  clearPlayerInput();
  configureActiveLevel(0);
  state = "title";
  secretRoomActive = false;
  secretReturn = null;
  cameraX = 0;
  playMenuMusic();
  setMenuPage("main");
}

function exitGame() {
  const nativeApp = window.Neutralino && window.Neutralino.app;
  if (nativeApp && typeof nativeApp.exit === "function") {
    Promise.resolve(nativeApp.exit()).catch((error) => {
      console.error("No se pudo cerrar el juego.", error);
    });
    return;
  }

  window.close();
  if (!window.closed) setMenuPage("exit");
}
