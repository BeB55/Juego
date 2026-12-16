"use strict";

const isNeutralinoApp = Boolean(window.Neutralino && window.NL_TOKEN && window.NL_PORT);
if (isNeutralinoApp) window.Neutralino.init();

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const SCALE = 3;
ctx.scale(SCALE, SCALE);

const W = canvas.width / SCALE;
const H = canvas.height / SCALE;
const keys = { touchLeft: false, touchRight: false, touchJump: false };
const colors = {
  skyTop: "#c77b50",
  skyBottom: "#e6c996",
  ink: "#20233a",
  dirt: "#80634b",
};
const platformTexture = new Image();
platformTexture.addEventListener("error", () => {
  console.error("No se pudo cargar assets/platform-texture.png");
});
platformTexture.src = "assets/platform-texture.png";
const playerSprite = new Image();
playerSprite.addEventListener("error", () => {
  console.error("No se pudo cargar assets/Martincito.png");
});
playerSprite.src = "assets/Martincito.png";
function loadPixiAnimation(framePaths, animationSpeed) {
  return Promise.all(framePaths.map((src) => new Promise((resolve, reject) => {
    const frame = new Image();
    frame.addEventListener("load", () => resolve(PIXI.Texture.from(frame)), { once: true });
    frame.addEventListener("error", () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });
    frame.src = src;
  }))).then((textures) => createPixiAnimation(textures, animationSpeed));
}

function createPixiAnimation(textures, animationSpeed) {
  const animation = new PIXI.AnimatedSprite({
    textures,
    animationSpeed,
    loop: true,
    autoUpdate: true,
  });
  animation.gotoAndStop(0);
  return animation;
}

function loadPixiSpriteSheet(src, frameCount, frameWidth, frameHeight) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => {
      try {
        const sheet = PIXI.Texture.from(image);
        const frames = Array.from({ length: frameCount }, (_, index) =>
          new PIXI.Texture({
            source: sheet.source,
            frame: new PIXI.Rectangle(index * frameWidth, 0, frameWidth, frameHeight),
          }));
        resolve(frames);
      } catch (error) {
        reject(error);
      }
    }, { once: true });
    image.addEventListener("error", () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });
    image.src = src;
  });
}

function syncPixiAnimation(animation, active) {
  if (!animation) return;
  if (active && !animation.playing) {
    animation.play();
  } else if (!active && (animation.playing || animation.currentFrame !== 0)) {
    animation.gotoAndStop(0);
  }
}

function drawPixiTexture(texture, x, y, width, height) {
  const frame = texture.frame;
  ctx.drawImage(
    texture.source.resource,
    frame.x, frame.y, frame.width, frame.height,
    x, y, width, height,
  );
}

let floraAnimations = null;
loadPixiSpriteSheet("assets/plantas_animadas.png", 9, 16, 16).then((frames) => {
  floraAnimations = {
    flowers: [
      createPixiAnimation(frames.slice(0, 2), 0.045),
      createPixiAnimation(frames.slice(2, 4), 0.045),
      createPixiAnimation(frames.slice(4, 6), 0.045),
    ],
    bushes: frames.slice(6, 9),
  };
}).catch((error) => {
  console.error("No se pudieron cargar los nuevos sprites de flores y arbustos.", error);
});

let playerWalkAnimation = null;
loadPixiAnimation([
  "assets/Martincito_caminar1.png",
  "assets/Martincito_caminar2.png",
], 0.12).then((animation) => {
  playerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del jugador.", error);
});
let secretPlayerWalkAnimation = null;
loadPixiAnimation([
  "assets/Martincito ssj1_caminar1.png",
  "assets/Martincito ssj1_caminar2.png",
], 0.12).then((animation) => {
  secretPlayerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar de SSJ1.", error);
});
const enemySprite = new Image();
enemySprite.addEventListener("error", () => {
  console.error("No se pudo cargar assets/JUDIO.png");
});
enemySprite.src = "assets/JUDIO.png";
let enemyWalkAnimation = null;
loadPixiAnimation([
  "assets/JUDIO_caminar1.png",
  "assets/JUDIO_caminar2.png",
], 0.12).then((animation) => {
  enemyWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del enemigo.", error);
});
const secretPlayerSprite = new Image();
secretPlayerSprite.addEventListener("error", () => {
  console.error("No se pudo cargar assets/Martincito ssj1.png");
});
secretPlayerSprite.src = "assets/Martincito ssj1.png";
const secretPlayerOverlay = new Image();
secretPlayerOverlay.addEventListener("error", () => {
  console.error("No se pudo cargar assets/shalom-overlay.png");
});
secretPlayerOverlay.src = "assets/shalom-overlay.png";
const coinTexture = new Image();
coinTexture.addEventListener("error", () => {
  console.error("No se pudo cargar assets/Moneda.png");
});
coinTexture.src = "assets/Moneda.png";
const scoreValues = { coin: 100, bill: 250, enemy: 150, lifeLoss: 200 };
const LEVEL_TIME_LIMIT_SECONDS = 300;
const JUMP_HOLD_DURATION = 0.1;
const JUMP_HOLD_FORCE = 580;

const level = {
  spawn: { x: 18, y: 128 },
  goal: { x: 1710, y: 126, w: 20, h: 34 },
  coins: [
    { x: 78, y: 116 },
    { x: 145, y: 108 },
    { x: 255, y: 116 },
    { x: 355, y: 108 },
    { x: 470, y: 116 },
    { x: 575, y: 108 },
    { x: 660, y: 112 },
    { x: 763, y: 94 },
    { x: 863, y: 112 },
    { x: 960, y: 130 },
    { x: 1065, y: 110 },
    { x: 1165, y: 116 },
    { x: 1268, y: 114 },
    { x: 1352, y: 96 },
    { x: 1439, y: 96 },
    { x: 1526, y: 96 },
    { x: 1613, y: 96 },
    { x: 1700, y: 130 },
  ],
  platforms: [
    { x: 0, y: 160, w: 180, h: 20 },
    { x: 205, y: 160, w: 180, h: 20 },
    { x: 420, y: 160, w: 180, h: 20 },
    { x: 635, y: 142, w: 70, h: 20 },
    { x: 735, y: 124, w: 65, h: 20 },
    { x: 830, y: 142, w: 70, h: 20 },
    { x: 930, y: 160, w: 85, h: 20 },
    { x: 1035, y: 140, w: 70, h: 20 },
    { x: 1130, y: 160, w: 75, h: 20 },
    { x: 1255, y: 142, w: 30, h: 8 },
    { x: 1338, y: 128, w: 30, h: 8 },
    { x: 1425, y: 136, w: 30, h: 8 },
    { x: 1512, y: 118, w: 30, h: 8 },
    { x: 1599, y: 132, w: 30, h: 8 },
    { x: 1686, y: 160, w: 100, h: 20 },
  ],
  enemies: [
    { x: 280, y: 148, min: 230, max: 370, dir: 1, speed: 14 },
    { x: 660, y: 130, min: 640, max: 685, dir: -1, speed: 14 },
    { x: 965, y: 148, min: 940, max: 995, dir: 1, speed: 16 },
    { x: 1520, y: 106, min: 1513, max: 1530, dir: 1, speed: 10 },
    { x: 1725, y: 148, min: 1705, max: 1760, dir: -1, speed: 20 },
  ],
};

const bushes = [
  { x: 112, y: 160, variant: 0 },
  { x: 307, y: 160, variant: 1 },
  { x: 523, y: 160, variant: 2 },
  { x: 682, y: 142, variant: 0 },
  { x: 778, y: 124, variant: 1 },
  { x: 875, y: 142, variant: 2 },
  { x: 988, y: 160, variant: 0 },
  { x: 1080, y: 140, variant: 1 },
  { x: 1178, y: 160, variant: 0 },
];

const menuPlatforms = [
  { x: 0, y: 160, w: 320, h: 20 },
  { x: 28, y: 126, w: 62, h: 10 },
  { x: 222, y: 116, w: 72, h: 10 },
  { x: 119, y: 143, w: 42, h: 8 },
];
const menuFlowers = [
  { x: 22, y: 160, variant: 0 },
  { x: 98, y: 160, variant: 1 },
  { x: 202, y: 160, variant: 2 },
  { x: 300, y: 160, variant: 0 },
];

const secretRoom = {
  x: 900,
  width: 320,
  platforms: [
    { x: 900, y: 160, w: 320, h: 20 },
    { x: 944, y: 128, w: 44, h: 8 },
    { x: 1032, y: 108, w: 44, h: 8 },
    { x: 1120, y: 128, w: 44, h: 8 },
  ],
  bills: [
    { x: 966, y: 113 },
    { x: 1054, y: 93 },
    { x: 1142, y: 113 },
  ],
  exit: { x: 1190, y: 126, w: 20, h: 34 },
};

const initialEnemies = level.enemies.map((enemy) => ({ ...enemy }));
const flowerColors = ["#f4d35e", "#f28c8c", "#e8d7ff"];
const flowers = [];

for (const platform of level.platforms) {
  if (platform.w < 70) continue;
  const count = Math.max(1, Math.floor(platform.w / 85));
  for (let i = 0; i < count; i++) {
    const margin = 6;
    const offset = (i + Math.random()) / count;
    flowers.push({
      x: platform.x + margin + offset * (platform.w - margin * 2),
      y: platform.y,
      variant: Math.floor(Math.random() * 3),
    });
  }
}

const player = {
  x: level.spawn.x,
  y: level.spawn.y,
  w: 12,
  h: 16,
  vx: 0,
  vy: 0,
  speed: 72,
  jump: 176,
  grounded: false,
  coyote: 0,
  jumpHoldTime: 0,
  facing: 1,
  invulnerable: 0,
  secretBills: 0,
  bankedBills: 0,
  score: 0,
  deaths: 0,
  lives: 3,
};

const playerProfiles = [
  { lives: 3, score: 0, deaths: 0, bankedBills: 0 },
  { lives: 3, score: 0, deaths: 0, bankedBills: 0 },
];
const profileStatKeys = ["lives", "score", "deaths", "bankedBills"];
let playersInMatch = 1;
let activePlayerIndex = 0;

function saveActivePlayerProfile() {
  const profile = playerProfiles[activePlayerIndex];
  for (const stat of profileStatKeys) {
    profile[stat] = player[stat];
  }
}

function loadPlayerProfile(index) {
  const profile = playerProfiles[index];
  for (const stat of profileStatKeys) {
    player[stat] = profile[stat];
  }
}

function findNextPlayerWithLives() {
  for (let offset = 1; offset <= playersInMatch; offset++) {
    const index = (activePlayerIndex + offset) % playersInMatch;
    if (playerProfiles[index].lives > 0) return index;
  }
  return -1;
}

let cameraX = 0;
let state = "title";
let winTimer = 0;
let elapsed = 0;
let levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
let backgroundTime = 0;
let lastTime = 0;
let secretRoomActive = false;
let secretRoomCompleted = false;
let secretCodeBuffer = "";
let secretReturn = null;
const secretCode = "netanyahu";
let audioContext = null;
let audioUnsupported = false;
const menuMusic = new Audio("assets/audio/music/MAP-pixel-progression-1x.mp3");
menuMusic.loop = true;
menuMusic.preload = "auto";
menuMusic.addEventListener("error", () => {
  console.error("No se pudo cargar assets/audio/music/MAP-pixel-progression-1x.mp3");
});
const levelMusic = new Audio("assets/audio/music/Level-1-1.mp3");
levelMusic.loop = true;
levelMusic.preload = "auto";
levelMusic.addEventListener("error", () => {
  console.error("No se pudo cargar assets/audio/music/Level-1-1.mp3");
});
const jumpSound = new Audio("assets/audio/effects/Salto.mp3");
jumpSound.preload = "auto";
jumpSound.addEventListener("error", () => {
  console.error("No se pudo cargar assets/audio/effects/Salto.mp3");
});
jumpSound.load();
const soundEffects = {
  coin: new Audio("assets/audio/effects/coin.mp3"),
  hurt: new Audio("assets/audio/effects/F-vida.mp3"),
  gameover: new Audio("assets/audio/effects/Derrota.mp3"),
  win: new Audio("assets/audio/effects/Victoria.mp3"),
  kill: new Audio("assets/audio/effects/Kill.mp3"),
};
for (const [name, sound] of Object.entries(soundEffects)) {
  sound.preload = "auto";
  sound.addEventListener("error", () => {
    console.error(`No se pudo cargar el efecto de sonido "${name}".`);
  });
}
let menuPage = "main";
let menuReturnPage = "main";
const mainMenu = document.getElementById("main-menu");
const pauseButton = document.getElementById("pause-button");
const fullscreenButton = document.getElementById("fullscreen-toggle");
const fullscreenHint = document.getElementById("fullscreen-hint");
const menuPages = document.querySelectorAll("[data-menu-page]");
const controlsHint = document.getElementById("controls-hint");
const bindingButtons = document.querySelectorAll("[data-bind-action]");
const pressedCodes = new Set();
let bindingCaptureAction = null;
let nativeFullscreen = false;
let audioGains = null;
let settingsStorageWarningShown = false;
const settingsStorageKey = "pixel-realms-settings";
const legacySettingsStorageKey = "pixel-quest-settings";
const settingsVersion = 3;
const audioOutputScale = 0.5;
const defaultSettings = {
  volumes: { master: 100, effects: 100, music: 40 },
  controls: { left: "KeyA", right: "KeyD", jump: "Space" },
};
const controlFallbacks = {
  left: ["ArrowLeft"],
  right: ["ArrowRight"],
  jump: ["KeyW", "ArrowUp"],
};
const settings = loadSettings();
const volumeControls = {
  master: document.getElementById("volume-master"),
  effects: document.getElementById("volume-effects"),
  music: document.getElementById("volume-music"),
};
const volumeOutputs = {
  master: document.getElementById("volume-master-value"),
  effects: document.getElementById("volume-effects-value"),
  music: document.getElementById("volume-music-value"),
};

function isValidVolume(value) {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

function isValidBinding(code) {
  return /^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Numpad[0-9]|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash)$/.test(code);
}

function loadSettings() {
  const defaults = {
    volumes: { ...defaultSettings.volumes },
    controls: { ...defaultSettings.controls },
  };
  try {
    const stored = window.localStorage.getItem(settingsStorageKey) ||
      window.localStorage.getItem(legacySettingsStorageKey);
    if (!stored) return defaults;
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return defaults;

    for (const name of Object.keys(defaults.volumes)) {
      const value = parsed.volumes && parsed.volumes[name];
      if (isValidVolume(value)) defaults.volumes[name] = value;
    }

    const storedVersion = parsed.version || 1;
    if (storedVersion < 2) {
      if (defaults.volumes.effects === 80) defaults.volumes.effects = 90;
      if (defaults.volumes.music === 70) defaults.volumes.music = 55;
    }
    if (storedVersion < 3) {
      if (defaults.volumes.master === 80) defaults.volumes.master = 100;
      if (defaults.volumes.effects === 90) defaults.volumes.effects = 100;
      if (defaults.volumes.music === 55) defaults.volumes.music = 40;
    }

    const assignedCodes = new Set();
    for (const action of Object.keys(defaults.controls)) {
      const code = parsed.controls && parsed.controls[action];
      const conflictsFallback = Object.keys(defaults.controls).some((otherAction) =>
        otherAction !== action && controlFallbacks[otherAction].includes(code));
      if (
        typeof code === "string" &&
        isValidBinding(code) &&
        code !== "Enter" &&
        code !== "Escape" &&
        !assignedCodes.has(code) &&
        !conflictsFallback
      ) {
        defaults.controls[action] = code;
        assignedCodes.add(code);
      }
    }

    const actions = Object.keys(defaults.controls);
    const hasConflictingControls = actions.some((action, index) =>
      actions.slice(index + 1).some((otherAction) =>
        defaults.controls[action] === defaults.controls[otherAction] ||
        controlFallbacks[otherAction].includes(defaults.controls[action]) ||
        controlFallbacks[action].includes(defaults.controls[otherAction])));
    if (hasConflictingControls) {
      defaults.controls = { ...defaultSettings.controls };
    }
  } catch (error) {
    console.error("No se pudieron cargar los ajustes guardados.", error);
  }
  return defaults;
}

function saveSettings() {
  try {
    window.localStorage.setItem(settingsStorageKey, JSON.stringify({ ...settings, version: settingsVersion }));
  } catch (error) {
    if (!settingsStorageWarningShown) {
      console.error("No se pudieron guardar los ajustes en este navegador.", error);
      settingsStorageWarningShown = true;
    }
  }
}

function updateFullscreenButton() {
  const isFullscreen = nativeFullscreen || Boolean(document.fullscreenElement);
  document.documentElement.classList.toggle("native-fullscreen", nativeFullscreen);
  fullscreenButton.textContent = isFullscreen ? "SALIR DE PANTALLA COMPLETA" : "PANTALLA COMPLETA";
  fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
}

function formatBinding(code) {
  if (code === "Space") return "ESPACIO";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code === "ArrowLeft") return "←";
  if (code === "ArrowRight") return "→";
  if (code === "ArrowUp") return "↑";
  if (code === "ArrowDown") return "↓";
  return code.toUpperCase();
}

function updateSettingsUI() {
  for (const name of Object.keys(volumeControls)) {
    volumeControls[name].value = String(settings.volumes[name]);
    volumeOutputs[name].value = `${settings.volumes[name]}%`;
  }
  for (const button of bindingButtons) {
    const action = button.dataset.bindAction;
    const fallbackLabel = controlFallbacks[action]
      .filter((code) => code !== settings.controls[action])
      .map(formatBinding)
      .join(" / ");
    button.textContent = fallbackLabel
      ? `${formatBinding(settings.controls[action])} (${fallbackLabel})`
      : formatBinding(settings.controls[action]);
  }
}

function beginBindingCapture(action) {
  bindingCaptureAction = action;
  const button = Array.from(bindingButtons).find((item) => item.dataset.bindAction === action);
  button.textContent = "PULSÁ UNA TECLA";
  controlsHint.textContent = "Pulsa Escape para cancelar.";
}

function captureBinding(code) {
  const action = bindingCaptureAction;
  bindingCaptureAction = null;
  if (code === "Escape") {
    updateSettingsUI();
    controlsHint.textContent = "Cambio cancelado.";
    return;
  }
  if (code === "Enter" || !isValidBinding(code)) {
    updateSettingsUI();
    controlsHint.textContent = "Esa tecla no se puede asignar.";
    return;
  }
  const conflict = Object.keys(settings.controls).find((otherAction) =>
    otherAction !== action &&
    (settings.controls[otherAction] === code || controlFallbacks[otherAction].includes(code)));
  if (conflict) {
    updateSettingsUI();
    controlsHint.textContent = "Esa tecla ya está asignada a otra acción.";
    return;
  }
  settings.controls[action] = code;
  saveSettings();
  updateSettingsUI();
  controlsHint.textContent = "Control actualizado.";
}

function matchesControl(action, code) {
  return settings.controls[action] === code || controlFallbacks[action].includes(code);
}

function updatePressedActions() {
  keys.left = keys.touchLeft || Array.from(pressedCodes).some((code) => matchesControl("left", code));
  keys.right = keys.touchRight || Array.from(pressedCodes).some((code) => matchesControl("right", code));
  keys.jump = keys.touchJump || Array.from(pressedCodes).some((code) => matchesControl("jump", code));
}

function setMenuPage(page) {
  bindingCaptureAction = null;
  menuPage = page;
  controlsHint.textContent = "También puedes usar las flechas, W y espacio. Escape pausa o reanuda.";
  for (const menuSection of menuPages) {
    menuSection.hidden = menuSection.dataset.menuPage !== menuPage;
  }
}

function syncMenuVisibility() {
  mainMenu.hidden = state !== "title" && state !== "paused";
  pauseButton.hidden = state !== "playing";
  for (const menuSection of menuPages) {
    menuSection.hidden = menuSection.dataset.menuPage !== menuPage;
  }
}

updateSettingsUI();

function enableAudio() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) {
    if (!audioUnsupported) {
      console.warn("Web Audio API no está disponible; los sonidos del juego están desactivados.");
      audioUnsupported = true;
    }
    return;
  }

  if (!audioContext) {
    audioContext = new AudioContextType();
    const master = audioContext.createGain();
    const effects = audioContext.createGain();
    effects.connect(master);
    master.connect(audioContext.destination);
    audioGains = { master, effects };
    applyAudioVolumes();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("No se pudo activar el audio del juego.", error);
    });
  }
}

function applyAudioVolumes() {
  const masterVolume = settings.volumes.master / 100;
  const musicVolume = masterVolume * (settings.volumes.music / 100) * audioOutputScale;
  menuMusic.volume = musicVolume;
  levelMusic.volume = musicVolume;
  const effectsVolume = masterVolume * (settings.volumes.effects / 100) * audioOutputScale;
  jumpSound.volume = effectsVolume;
  for (const sound of Object.values(soundEffects)) {
    sound.volume = effectsVolume;
  }
  if (!audioGains || !audioContext) {
    return;
  }
  const now = audioContext.currentTime;
  for (const name of Object.keys(audioGains)) {
    const outputScale = name === "master" ? audioOutputScale : 1;
    audioGains[name].gain.setTargetAtTime((settings.volumes[name] / 100) * outputScale, now, 0.02);
  }
}

function playMenuMusic() {
  levelMusic.pause();
  levelMusic.currentTime = 0;
  applyAudioVolumes();
  const playback = menuMusic.play();
  if (playback) {
    playback.catch((error) => {
      if (error.name !== "NotAllowedError") {
        console.error("No se pudo reproducir la música del menú.", error);
      }
    });
  }
}

function playLevelMusic(restart = false) {
  stopMenuMusic();
  if (restart) levelMusic.currentTime = 0;
  if (secretRoomActive || state === "paused") return;
  applyAudioVolumes();
  const playback = levelMusic.play();
  if (playback) {
    playback.catch((error) => {
      if (error.name !== "NotAllowedError") {
        console.error("No se pudo reproducir la música del nivel.", error);
      }
    });
  }
}

function stopMenuMusic() {
  menuMusic.pause();
  menuMusic.currentTime = 0;
}

function playTone(frequency, endFrequency, duration, volume, delay = 0, type = "sine", bus = "effects") {
  if (!audioContext || audioContext.state !== "running") return;

  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioGains[bus]);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playSound(name) {
  if (name === "jump") {
    jumpSound.currentTime = 0;
    const playback = jumpSound.play();
    if (playback) {
      playback.catch((error) => {
        if (error.name !== "NotAllowedError") {
          console.error("No se pudo reproducir el efecto de salto.", error);
        }
      });
    }
    return;
  }

  const audioEffect = soundEffects[name];
  if (audioEffect) {
    audioEffect.currentTime = 0;
    const playback = audioEffect.play();
    if (playback) {
      playback.catch((error) => {
        if (error.name !== "NotAllowedError") {
          console.error(`No se pudo reproducir el efecto de sonido "${name}".`, error);
        }
      });
    }
    return;
  }

  if (name === "hurt") {
    playTone(190, 75, 0.22, 0.035, 0, "sawtooth");
  } else if (name === "secret") {
    playTone(660, 660, 0.1, 0.025);
    playTone(880, 880, 0.16, 0.025, 0.09);
  }
}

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

function resetEnemies() {
  level.enemies.splice(
    0,
    level.enemies.length,
    ...initialEnemies.map((enemy) => ({ ...enemy })),
  );
}

function updateFallingEnemies(dt) {
  for (let i = level.enemies.length - 1; i >= 0; i--) {
    const enemy = level.enemies[i];
    if (!enemy.dying) continue;

    enemy.fallVelocity = Math.min(enemy.fallVelocity + 520 * dt, 300);
    enemy.y += enemy.fallVelocity * dt;
    if (enemy.y > H) level.enemies.splice(i, 1);
  }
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
    if (winTimer <= 0 && (keys.jump || keys.enter)) startGame(playersInMatch);
    return;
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
    player.jumpHoldTime = 0;
    playSound("jump");
  }
  keys.jumpPressed = false;

  if (keys.jump && player.vy < 0 && player.jumpHoldTime < JUMP_HOLD_DURATION) {
    const holdTime = Math.min(dt, JUMP_HOLD_DURATION - player.jumpHoldTime);
    player.vy -= JUMP_HOLD_FORCE * holdTime;
    player.jumpHoldTime += holdTime;
  }

  player.vy += 520 * dt;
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

  for (let i = 0; !secretRoomActive && i < level.enemies.length; i++) {
    const enemy = level.enemies[i];
    if (enemy.dying) continue;
    enemy.x += enemy.dir * enemy.speed * dt;
    if (enemy.x <= enemy.min) {
      enemy.x = enemy.min;
      enemy.dir = 1;
    } else if (enemy.x >= enemy.max) {
      enemy.x = enemy.max;
      enemy.dir = -1;
    }

    const enemyBox = { x: enemy.x, y: enemy.y, w: 12, h: 12 };
    const landedOnEnemy = wasFalling &&
      previousY + player.h <= enemy.y &&
      player.y + player.h >= enemy.y &&
      player.x < enemy.x + enemyBox.w &&
      player.x + player.w > enemy.x;

    if (landedOnEnemy) {
      player.y = enemy.y - player.h;
      player.vy = -player.jump * 0.55;
      player.grounded = false;
      player.jumpHoldTime = JUMP_HOLD_DURATION;
      player.score += scoreValues.enemy;
      playSound("kill");
      enemy.dying = true;
      enemy.fallVelocity = 0;
    } else if (player.invulnerable <= 0 && rectsOverlap(player, enemyBox)) {
      loseLife();
      break;
    }
  }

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
}

function startGame(playerCount = 1) {
  playersInMatch = playerCount;
  activePlayerIndex = 0;
  for (const profile of playerProfiles) {
    profile.lives = 3;
    profile.score = 0;
    profile.deaths = 0;
    profile.bankedBills = 0;
  }
  loadPlayerProfile(activePlayerIndex);
  for (const coin of level.coins) coin.collected = false;
  for (const bill of secretRoom.bills) bill.collected = false;
  resetEnemies();
  player.secretBills = 0;
  elapsed = 0;
  levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
  secretRoomActive = false;
  secretRoomCompleted = false;
  secretCodeBuffer = "";
  secretReturn = null;
  cameraX = 0;
  resetPlayer();
  state = "playing";
  playLevelMusic(true);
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

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, colors.skyTop);
  gradient.addColorStop(1, colors.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#f5dd9a";
  ctx.fillRect(246 - cameraX * 0.05, 24, 18, 18);
  ctx.fillRect(252 - cameraX * 0.05, 21, 6, 24);
  ctx.fillRect(243 - cameraX * 0.05, 30, 24, 6);

  ctx.fillStyle = "#f2dfc0";
  drawCloud(cloudScreenX(44, 2.5), 34);
  drawCloud(cloudScreenX(145, 3.2), 22);
  drawCloud(cloudScreenX(286, 1.8), 46);

  drawCityBackground();
}

function drawCityBackground() {
  drawCityLayer(
    0.1,
    137,
    [15, 24, 18, 29, 21, 17, 26, 13],
    "#bd936b",
    "#dcc39a",
  );
  drawCityLayer(
    0.22,
    151,
    [24, 35, 28, 41, 20, 32, 45, 26, 37],
    "#8d6c51",
    "#b79470",
  );
  drawDomeSilhouette(520 - cameraX * 0.33, 150);
}

function drawCityLayer(parallax, baseY, buildingHeights, color, windowColor) {
  const spacing = 42;
  const offset = cameraX * parallax;
  const firstBuilding = Math.floor(offset / spacing) - 1;
  const visibleBuildings = Math.ceil(W / spacing) + 2;
  ctx.fillStyle = color;
  ctx.fillRect(0, baseY, W, H - baseY);

  for (let i = firstBuilding; i <= firstBuilding + visibleBuildings; i++) {
    const variant = (i % buildingHeights.length + buildingHeights.length) % buildingHeights.length;
    const x = Math.floor(i * spacing - offset);
    const width = 32 + variant % 7;
    const top = baseY - buildingHeights[variant];
    ctx.fillStyle = color;
    ctx.fillRect(x, top, width, H - top);
    ctx.fillRect(x + 5, top - 3, width - 10, 3);
    if (variant % 3 === 1) {
      ctx.fillRect(x + Math.floor(width / 2) - 3, top - 7, 6, 4);
    }

    ctx.fillStyle = windowColor;
    for (let windowY = top + 7; windowY < baseY - 5; windowY += 10) {
      for (let windowX = x + 7; windowX < x + width - 4; windowX += 10) {
        ctx.fillRect(windowX, windowY, 2, 3);
      }
    }
  }
}

function drawDomeSilhouette(worldX, baseY) {
  const x = Math.round(worldX);
  ctx.fillStyle = "#76513d";
  ctx.fillRect(x + 67, baseY - 103, 2, 11);
  ctx.fillRect(x + 65, baseY - 107, 6, 4);
  ctx.fillRect(x + 66, baseY - 111, 4, 4);
  ctx.fillRect(x + 62, baseY - 92, 12, 4);
  ctx.fillRect(x + 56, baseY - 88, 24, 4);
  ctx.fillRect(x + 48, baseY - 84, 40, 5);
  ctx.fillRect(x + 40, baseY - 79, 56, 5);
  ctx.fillRect(x + 32, baseY - 74, 72, 6);
  ctx.fillRect(x + 24, baseY - 68, 88, 6);
  ctx.fillRect(x + 18, baseY - 62, 100, 7);
  ctx.fillRect(x + 14, baseY - 55, 108, 8);
  ctx.fillRect(x + 12, baseY - 47, 112, 8);
  ctx.fillRect(x + 12, baseY - 39, 112, 6);
  ctx.fillRect(x + 24, baseY - 34, 88, 3);
  ctx.fillRect(x + 27, baseY - 31, 82, 14);
  ctx.fillRect(x + 18, baseY - 18, 100, 5);
  ctx.fillRect(x + 8, baseY - 13, 120, H - baseY + 13);
}

function cloudScreenX(base, speed) {
  const span = W + 60;
  const position = base - cameraX * 0.12 - backgroundTime * speed;
  return ((position + 20) % span + span) % span - 20;
}

function drawCloud(x, y) {
  ctx.fillRect(Math.floor(x), y, 26, 5);
  ctx.fillRect(Math.floor(x + 5), y - 4, 12, 4);
  ctx.fillRect(Math.floor(x + 20), y - 2, 14, 6);
}

function drawPlatform(p) {
  const x = Math.round(p.x - cameraX);
  if (!platformTexture.complete || platformTexture.naturalWidth === 0) {
    ctx.fillStyle = colors.dirt;
    ctx.fillRect(x, p.y, p.w, p.h);
    return;
  }

  let offsetY = 0;
  while (offsetY < p.h) {
    const sourceY = offsetY === 0 ? 0 : Math.min(4, platformTexture.naturalHeight - 1);
    const tileHeight = Math.min(p.h - offsetY, platformTexture.naturalHeight - sourceY);
    for (let offsetX = 0; offsetX < p.w; offsetX += platformTexture.naturalWidth) {
      const tileWidth = Math.min(platformTexture.naturalWidth, p.w - offsetX);
      ctx.drawImage(
        platformTexture,
        0, sourceY, tileWidth, tileHeight,
        x + offsetX, p.y + offsetY, tileWidth, tileHeight,
      );
    }
    offsetY += tileHeight;
  }
}

function drawFlowers() {
  for (const flower of flowers) {
    const x = Math.round(flower.x - cameraX);
    const y = flower.y;
    const animation = floraAnimations && floraAnimations.flowers[flower.variant];
    if (animation) {
      drawPixiTexture(animation.texture, x - 8, y - 16, 16, 16);
      continue;
    }
    ctx.fillStyle = "#3d814e";
    ctx.fillRect(x, y - 5, 1, 5);
    ctx.fillRect(x - 1, y - 3, 2, 1);
    ctx.fillStyle = flowerColors[flower.variant];
    ctx.fillRect(x - 2, y - 8, 2, 2);
    ctx.fillRect(x + 1, y - 8, 2, 2);
    ctx.fillRect(x - 1, y - 10, 2, 2);
    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x, y - 7, 1, 1);
  }
}

function drawBush(bush) {
  const x = Math.round(bush.x - cameraX);
  const y = bush.y;
  const texture = floraAnimations && floraAnimations.bushes[bush.variant];
  if (texture) {
    drawPixiTexture(texture, x - 2, y - 16, 16, 16);
    return;
  }
  ctx.fillStyle = "#28543d";
  ctx.fillRect(x, y - 4, 12, 4);

  if (bush.variant === 0) {
    ctx.fillRect(x + 2, y - 7, 8, 4);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 1, y - 4, 9, 2);
    ctx.fillRect(x + 4, y - 6, 4, 2);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 2, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 6, 2, 1);
  } else if (bush.variant === 1) {
    ctx.fillRect(x + 2, y - 8, 8, 5);
    ctx.fillRect(x + 4, y - 10, 4, 3);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 1, y - 4, 10, 2);
    ctx.fillRect(x + 3, y - 7, 6, 3);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 3, y - 7, 2, 2);
    ctx.fillRect(x + 6, y - 9, 2, 2);
  } else {
    ctx.fillRect(x + 1, y - 6, 10, 6);
    ctx.fillRect(x + 4, y - 9, 5, 5);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 2, y - 5, 9, 2);
    ctx.fillRect(x + 5, y - 8, 4, 3);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 3, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 8, 2, 1);
  }
}

function drawCoin(coin) {
  if (coin.collected) return;
  const x = Math.round(coin.x - cameraX);
  const y = Math.round(coin.y + Math.sin(elapsed * 5 + coin.x) * 2);
  drawCoinShape(x, y);
}

function drawCoinShape(x, y) {
  if (coinTexture.complete && coinTexture.naturalWidth > 0) {
    ctx.drawImage(coinTexture, x - 5, y - 6, 10, 12);
  } else {
    ctx.fillStyle = "#8c4f1b";
    ctx.fillRect(x - 2, y - 6, 4, 1);
    ctx.fillRect(x - 4, y - 5, 8, 2);
    ctx.fillRect(x - 5, y - 3, 10, 6);
    ctx.fillRect(x - 4, y + 3, 8, 2);
    ctx.fillRect(x - 2, y + 5, 4, 1);
    ctx.fillStyle = "#d98923";
    ctx.fillRect(x - 3, y - 4, 6, 8);
    ctx.fillRect(x - 4, y - 2, 8, 4);
    ctx.fillStyle = "#ffdc65";
    ctx.fillRect(x - 2, y - 4, 2, 2);
    ctx.fillRect(x - 3, y - 1, 1, 3);
    ctx.fillStyle = "#a65c1b";
    ctx.fillRect(x, y - 2, 2, 1);
    ctx.fillRect(x - 1, y - 1, 1, 3);
    ctx.fillRect(x, y + 2, 2, 1);
  }
}

function drawBillStack(bill) {
  if (bill.collected) return;
  const x = Math.round(bill.x - cameraX);
  const y = Math.round(bill.y + Math.sin(elapsed * 4 + bill.x) * 1.5);
  ctx.fillStyle = "#24583d";
  ctx.fillRect(x - 5, y - 3, 10, 7);
  ctx.fillStyle = "#4b9d68";
  ctx.fillRect(x - 4, y - 4, 9, 6);
  ctx.fillStyle = "#cde6a0";
  ctx.fillRect(x - 2, y - 2, 5, 2);
  ctx.fillStyle = "#dfc66e";
  ctx.fillRect(x - 5, y + 2, 10, 1);
}

function drawEnemy(enemy) {
  const x = Math.round(enemy.x - cameraX);
  const walking = state === "playing" && !secretRoomActive && !enemy.dying;
  const walkFrame = walking && enemyWalkAnimation;
  const bob = enemy.dying || walkFrame
    ? 0
    : Math.round(Math.sin(backgroundTime * 9 + enemy.min) * 1);
  const y = Math.round(enemy.y - 2 + bob);
  const activeTexture = walkFrame ? enemyWalkAnimation.texture : null;
  const activeSpriteReady = Boolean(activeTexture) ||
    (enemySprite.complete && enemySprite.naturalWidth > 0);
  ctx.save();
  if (enemy.dying) {
    ctx.translate(x + 6, y + 7);
    ctx.rotate(Math.PI);
    ctx.translate(-x - 6, -y - 7);
  } else if (activeSpriteReady && enemy.dir < 0) {
    ctx.translate(x + 6, y + 7);
    ctx.scale(-1, 1);
    ctx.translate(-x - 6, -y - 7);
  }
  if (activeSpriteReady) {
    if (activeTexture) drawPixiTexture(activeTexture, x, y, 12, 14);
    else ctx.drawImage(enemySprite, x, y, 12, 14);
  } else {
    ctx.fillStyle = "#3a2b42";
    ctx.fillRect(x + 1, y + 3, 10, 9);
    ctx.fillStyle = "#9b4a69";
    ctx.fillRect(x + 3, y, 6, 10);
    ctx.fillStyle = "#f1eccd";
    ctx.fillRect(x + (enemy.dir > 0 ? 7 : 3), y + 2, 3, 3);
    ctx.fillStyle = "#20233a";
    ctx.fillRect(x + (enemy.dir > 0 ? 8 : 3), y + 3, 1, 2);
    ctx.fillRect(x + 2, y + 12, 3, 2);
    ctx.fillRect(x + 8, y + 12, 3, 2);
  }
  ctx.restore();
}

function drawSecretCollectionMessage() {
  if (player.secretBills !== secretRoom.bills.length) return;
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 9px Arial, Helvetica, sans-serif";
  drawOutlinedText("¡Tranquilo! esas riquezas se te fueron prometidas hace 3.000 años", W / 2, 70);
}

function drawPlayer() {
  const walking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) return;
  const x = Math.round(player.x - cameraX);
  const bobSpeed = 3.5;
  const bobAmplitude = walking ? 0 : 0.75;
  const y = Math.round(player.y + Math.sin(backgroundTime * bobSpeed) * bobAmplitude);
  const walkAnimation = secretRoomActive ? secretPlayerWalkAnimation : playerWalkAnimation;
  const walkFrame = walking && walkAnimation;
  const activeTexture = walkFrame ? walkAnimation.texture : null;
  const activeSprite = secretRoomActive ? secretPlayerSprite : playerSprite;
  const activeSpriteReady = Boolean(activeTexture) ||
    (activeSprite.complete && activeSprite.naturalWidth > 0);
  if (activeSpriteReady) {
    ctx.save();
    if (player.facing < 0) {
      ctx.translate(x + player.w, y);
      ctx.scale(-1, 1);
      if (activeTexture) drawPixiTexture(activeTexture, 0, 0, player.w, player.h);
      else ctx.drawImage(activeSprite, 0, 0, player.w, player.h);
      if (secretRoomActive && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, 3, 6, 6, 7);
      }
    } else {
      if (activeTexture) drawPixiTexture(activeTexture, x, y, player.w, player.h);
      else ctx.drawImage(activeSprite, x, y, player.w, player.h);
      if (secretRoomActive && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, x + 3, y + 6, 6, 7);
      }
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 2, y + 2, 8, 12);
  ctx.fillStyle = "#e6a66f";
  ctx.fillRect(x + 3, y + 3, 6, 5);
  ctx.fillStyle = "#6e7eb7";
  ctx.fillRect(x + 2, y + 8, 8, 6);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x, y + 8, 3, 4);
  ctx.fillRect(x + 9, y + 8, 3, 4);
  ctx.fillStyle = "#6e7eb7";
  ctx.fillRect(x + 1, y + 8, 2, 2);
  ctx.fillRect(x + 9, y + 8, 2, 2);
  ctx.fillStyle = "#e6a66f";
  ctx.fillRect(x, y + 10, 2, 2);
  ctx.fillRect(x + 10, y + 10, 2, 2);
  ctx.fillStyle = "#d64f67";
  ctx.fillRect(x + (player.facing > 0 ? 7 : 3), y + 4, 2, 2);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 1, y + 14, 4, 2);
  ctx.fillRect(x + 7, y + 14, 4, 2);
  ctx.fillStyle = "#f1eccd";
  ctx.fillRect(x + 2, y, 8, 3);
  ctx.fillRect(x + (player.facing > 0 ? 8 : 1), y + 2, 3, 3);
}

function drawGoal(goal = level.goal) {
  const x = Math.round(goal.x - cameraX);
  const y = goal.y;
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x - 4, y + 32, 28, 4);
  ctx.fillStyle = "#33254d";
  ctx.fillRect(x + 6, y - 1, 8, 3);
  ctx.fillRect(x + 3, y + 2, 14, 3);
  ctx.fillRect(x + 1, y + 5, 18, 3);
  ctx.fillRect(x - 1, y + 8, 22, 25);
  ctx.fillRect(x - 3, y + 31, 26, 3);

  ctx.fillStyle = "#6d4d8f";
  ctx.fillRect(x + 5, y + 2, 10, 3);
  ctx.fillRect(x + 2, y + 5, 16, 3);
  ctx.fillRect(x, y + 8, 4, 24);
  ctx.fillRect(x + 16, y + 8, 4, 24);
  ctx.fillStyle = "#b58ad4";
  ctx.fillRect(x + 1, y + 10, 1, 19);
  ctx.fillRect(x + 18, y + 10, 1, 19);
  ctx.fillStyle = "#9b77bb";
  ctx.fillRect(x + 4, y + 8, 12, 24);

  ctx.fillStyle = "#211a3d";
  ctx.fillRect(x + 5, y + 10, 10, 20);
  ctx.fillStyle = "#49306e";
  ctx.fillRect(x + 6, y + 11, 8, 18);
  ctx.fillStyle = "#6d4d8f";
  ctx.fillRect(x + 8, y + 12, 4, 16);
  ctx.fillStyle = "#b58ad4";
  ctx.fillRect(x + 9, y + 13, 2, 14);

  const shimmer = Math.floor(elapsed * 6) % 5;
  ctx.fillStyle = "#e8c9ff";
  ctx.fillRect(x + 6, y + 12 + shimmer, 1, 3);
  ctx.fillRect(x + 13, y + 25 - shimmer, 1, 3);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 8, y + 2, 4, 1);
  ctx.fillRect(x + 9, y + 1, 2, 3);
  ctx.fillRect(x + 9, y + 16, 2, 7);
  ctx.fillRect(x + 8, y + 18, 4, 2);
  ctx.fillStyle = "#fff4ad";
  ctx.fillRect(x + 9, y + 17, 1, 4);
  ctx.fillStyle = "#3f3158";
  ctx.fillRect(x + 2, y + 31, 16, 2);
}

function drawHud() {
  ctx.fillStyle = "#f4d35e";
  ctx.font = "bold 7px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.fillText(String(player.score).padStart(7, "0"), 42, 16);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f1eccd";
  ctx.font = "8px Arial, Helvetica, sans-serif";
  if (secretRoomCompleted || player.bankedBills > 0) {
    ctx.fillText(`BILLETES ${player.bankedBills}/${secretRoom.bills.length}`, 154, 18);
  }
  const lifeIconSprite = secretRoomActive ? secretPlayerSprite : playerSprite;
  if (lifeIconSprite.complete && lifeIconSprite.naturalWidth > 0) {
    ctx.drawImage(lifeIconSprite, 46, 2, player.w, player.h);
    if (secretRoomActive && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
      ctx.drawImage(secretPlayerOverlay, 49, 8, 6, 7);
    }
  }
  const livesLabel = playersInMatch > 1
    ? `J${activePlayerIndex + 1} x ${player.lives}`
    : `x ${player.lives}`;
  ctx.fillText(livesLabel, 61, 18);
  const totalSeconds = Math.ceil(levelTimeRemaining);
  ctx.textAlign = "right";
  ctx.fillText(String(totalSeconds), W - 25, 13);
  ctx.textAlign = "left";
  const clockX = W - 49;
  const clockY = 5;
  ctx.fillStyle = "#f1eccd";
  ctx.fillRect(clockX + 2, clockY, 4, 1);
  ctx.fillRect(clockX + 1, clockY + 1, 6, 1);
  ctx.fillRect(clockX, clockY + 2, 8, 4);
  ctx.fillRect(clockX + 1, clockY + 6, 6, 1);
  ctx.fillRect(clockX + 2, clockY + 7, 4, 1);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(clockX + 3, clockY + 2, 1, 3);
  ctx.fillRect(clockX + 3, clockY + 4, 3, 1);
}

function drawOverlay() {
  ctx.fillStyle = "#20233acc";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 20px Arial, Helvetica, sans-serif";

  if (state === "title") {
    ctx.fillText("PIXEL REALMS", W / 2, 72);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px Arial, Helvetica, sans-serif";
    ctx.fillText("RECOGE LAS MONEDAS Y LLEGA AL PORTAL", W / 2, 94);
    ctx.fillStyle = "#f1eccd";
    ctx.fillText("W/ESPACIO - SALTAR", W / 2, 112);
    ctx.fillText("MANTÉN PARA SALTAR MÁS ALTO", W / 2, 124);
    ctx.fillText("A/D o FLECHAS - MOVER", W / 2, 136);
    ctx.fillStyle = "#f4d35e";
    ctx.fillText("PRESIONA ESPACIO", W / 2, 150);
  } else if (state === "won") {
    ctx.fillText(
      playersInMatch > 1 ? `¡GANA JUGADOR ${activePlayerIndex + 1}!` : "¡NIVEL COMPLETADO!",
      W / 2,
      76,
    );
    ctx.fillStyle = "#63d9d0";
    ctx.font = "9px Arial, Helvetica, sans-serif";
    const resultLineY = 100;
    ctx.fillText(`MUERTES: ${player.deaths}`, W / 2, resultLineY);
    ctx.fillText(`PUNTOS: ${player.score}`, W / 2, resultLineY + 14);
    if (secretRoomCompleted || player.bankedBills > 0) {
      ctx.fillText(
        `BILLETES ${player.bankedBills}/${secretRoom.bills.length}`,
        W / 2,
        resultLineY + 28,
      );
    }
    ctx.fillStyle = "#f1eccd";
    const restartLineY = Math.max(154, resultLineY + (secretRoomCompleted ? 44 : 30));
    ctx.fillText("ESPACIO PARA JUGAR DE NUEVO", W / 2, restartLineY);
  } else if (state === "gameover") {
    ctx.fillText(playersInMatch > 1 ? "FIN DE PARTIDA" : "GAME OVER", W / 2, 76);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px Arial, Helvetica, sans-serif";
    if (playersInMatch > 1) {
      for (let index = 0; index < playersInMatch; index++) {
        const profile = playerProfiles[index];
        ctx.fillText(
          `J${index + 1}: ${profile.score} PTS · ${profile.bankedBills} BILLETES`,
          W / 2,
          106 + index * 14,
        );
      }
    } else {
      ctx.fillText("Tu alma ha sido vendida a Netanyahu, perdedor!", W / 2, 100);
      ctx.fillText(`PUNTOS: ${player.score}`, W / 2, 116);
    }
    ctx.fillStyle = "#f4d35e";
    ctx.fillText("PRESIONA ESPACIO PARA REINICIAR", W / 2, 140);
  }
  ctx.textAlign = "left";
}

function drawOutlinedText(text, x, y) {
  ctx.strokeStyle = "#20233a";
  ctx.lineWidth = 1.5;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

function drawMenuBackground() {
  drawSky();
  for (const platform of menuPlatforms) drawPlatform(platform);
  for (const flower of menuFlowers) {
    const x = flower.x;
    const y = flower.y;
    const animation = floraAnimations && floraAnimations.flowers[flower.variant];
    if (animation) {
      drawPixiTexture(animation.texture, x - 8, y - 16, 16, 16);
      continue;
    }
    ctx.fillStyle = "#3d814e";
    ctx.fillRect(x, y - 5, 1, 5);
    ctx.fillStyle = flowerColors[flower.variant];
    ctx.fillRect(x - 2, y - 8, 2, 2);
    ctx.fillRect(x + 1, y - 8, 2, 2);
    ctx.fillRect(x - 1, y - 10, 2, 2);
    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x, y - 7, 1, 1);
  }
  ctx.fillStyle = "#63d9d0";
  ctx.fillRect(65, 103, 4, 7);
  ctx.fillRect(257, 91, 4, 7);
  ctx.fillStyle = "#dfffe8";
  ctx.fillRect(66, 104, 2, 2);
  ctx.fillRect(258, 92, 2, 2);
  ctx.fillStyle = "#11152970";
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  const playerWalking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  const enemiesWalking = state === "playing" && !secretRoomActive &&
    level.enemies.some((enemy) => !enemy.dying);
  syncPixiAnimation(playerWalkAnimation, playerWalking && !secretRoomActive);
  syncPixiAnimation(secretPlayerWalkAnimation, playerWalking && secretRoomActive);
  syncPixiAnimation(enemyWalkAnimation, enemiesWalking);
  if (floraAnimations) {
    for (const animation of floraAnimations.flowers) {
      syncPixiAnimation(animation, state !== "paused");
    }
  }

  if (state === "title") {
    drawMenuBackground();
    syncMenuVisibility();
    return;
  }
  syncMenuVisibility();

  drawSky();
  for (const platform of getActivePlatforms()) drawPlatform(platform);
  if (secretRoomActive) {
    for (const bill of secretRoom.bills) drawBillStack(bill);
    drawGoal(secretRoom.exit);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1eccd";
    ctx.font = "bold 12px Arial, Helvetica, sans-serif";
    drawOutlinedText("Welcome to Tel Aviv", W / 2, 34);
    ctx.font = "8px Arial, Helvetica, sans-serif";
    ctx.font = "bold 9px Arial, Helvetica, sans-serif";
    drawOutlinedText(" ", W / 2, 47);
    drawSecretCollectionMessage();
    ctx.textAlign = "left";
  } else {
    drawFlowers();
    for (const bush of bushes) drawBush(bush);
    for (const coin of level.coins) drawCoin(coin);
    drawGoal();
    for (const enemy of level.enemies) drawEnemy(enemy);
  }
  drawPlayer();
  drawHud();
  if (state === "won" || state === "gameover") drawOverlay();
}

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000 || 0, 0.033);
  lastTime = time;
  if (state !== "paused") backgroundTime += dt;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const code = event.code;
  const handled = [
    "ArrowLeft", "ArrowRight", "ArrowUp", "Space", "KeyA", "KeyD", "KeyW",
    "Enter", "Escape", ...Object.values(settings.controls),
  ];
  if (bindingCaptureAction) {
    event.preventDefault();
    if (!event.repeat) captureBinding(code);
    return;
  }
  if (event.repeat) return;
  if (code === "Escape" && state === "playing") {
    event.preventDefault();
    pauseGame();
    return;
  }
  if (code === "Escape" && state === "paused") {
    event.preventDefault();
    if (menuPage === "pause") resumeGame();
    else setMenuPage("pause");
    return;
  }
  if (code === "Escape" && state === "title") {
    event.preventDefault();
    setMenuPage("main");
    return;
  }
  if (state === "title" && mainMenu.contains(event.target)) {
    return;
  }
  const startsGame = (
    state === "gameover" ||
    (state === "won" && winTimer <= 0)
  ) && (code === "Enter" || matchesControl("jump", code));
  if (startsGame) {
    event.preventDefault();
    enableAudio();
    startGame(state === "title" ? 1 : playersInMatch);
    return;
  }
  if (state === "title" && menuMusic.paused) playMenuMusic();
  if (handled.includes(code)) event.preventDefault();
  const secretCodeInput = handleSecretCode(key);
  if (!secretCodeInput) {
    const jumpWasPressed = keys.jump;
    pressedCodes.add(code);
    updatePressedActions();
    if (!jumpWasPressed && keys.jump) keys.jumpPressed = true;
  }
  if (code === "Enter") keys.enter = true;
});

window.addEventListener("keyup", (event) => {
  pressedCodes.delete(event.code);
  updatePressedActions();
  if (event.code === "Enter") keys.enter = false;
});

mainMenu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-menu-action]");
  if (!button) return;

  const action = button.dataset.menuAction;
  if (
    state === "title" &&
    action !== "start-one-player" &&
    action !== "start-two-player" &&
    menuMusic.paused
  ) {
    playMenuMusic();
  }
  if (action === "start") {
    menuReturnPage = menuPage;
    setMenuPage("players");
  } else if (action === "start-one-player") {
    enableAudio();
    startGame(1);
  } else if (action === "start-two-player") {
    enableAudio();
    startGame(2);
  } else if (action === "resume") {
    resumeGame();
  } else if (action === "settings") {
    menuReturnPage = menuPage;
    setMenuPage("settings");
  } else if (action === "about") {
    menuReturnPage = menuPage;
    setMenuPage("about");
  } else if (action === "back") {
    setMenuPage(menuReturnPage);
  } else if (action === "main-menu") {
    returnToMainMenu();
  } else if (action === "exit") {
    exitGame();
  }
});

pauseButton.addEventListener("click", pauseGame);

fullscreenButton.addEventListener("click", async () => {
  fullscreenHint.textContent = "";
  try {
    if (isNeutralinoApp) {
      if (nativeFullscreen) {
        await window.Neutralino.window.exitFullScreen();
      } else {
        await window.Neutralino.window.setFullScreen();
      }
      nativeFullscreen = !nativeFullscreen;
      updateFullscreenButton();
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (typeof document.documentElement.requestFullscreen === "function") {
      await document.documentElement.requestFullscreen();
    } else {
      fullscreenHint.textContent = "La pantalla completa no está disponible en este ejecutable.";
    }
  } catch (error) {
    console.error("No se pudo cambiar el modo de pantalla.", error);
    fullscreenHint.textContent = "No se pudo cambiar el modo de pantalla.";
  }
});

document.addEventListener("fullscreenchange", updateFullscreenButton);

for (const name of Object.keys(volumeControls)) {
  volumeControls[name].addEventListener("input", () => {
    settings.volumes[name] = Number(volumeControls[name].value);
    volumeOutputs[name].value = `${settings.volumes[name]}%`;
    saveSettings();
    applyAudioVolumes();
  });
}

for (const button of bindingButtons) {
  button.addEventListener("click", () => {
    beginBindingCapture(button.dataset.bindAction);
  });
}

for (const button of document.querySelectorAll("[data-key]")) {
  const key = button.dataset.key;
  const press = (event) => {
    enableAudio();
    event.preventDefault();
    button.classList.add("active");
    const jumpWasPressed = keys.jump;
    if (key === "jump") {
      keys.touchJump = true;
    } else {
      keys[`touch${key[0].toUpperCase()}${key.slice(1)}`] = true;
    }
    updatePressedActions();
    if (key === "jump" && !jumpWasPressed) keys.jumpPressed = true;
  };
  const release = (event) => {
    event.preventDefault();
    button.classList.remove("active");
    if (key === "jump") keys.touchJump = false;
    else keys[`touch${key[0].toUpperCase()}${key.slice(1)}`] = false;
    updatePressedActions();
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
}

playMenuMusic();
requestAnimationFrame(loop);
