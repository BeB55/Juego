"use strict";

function loadAudio(src, loop = false, errorMessage = `No se pudo cargar ${src}`) {
  const audio = new Audio(src);
  audio.loop = loop;
  audio.preload = "auto";
  audio.addEventListener("error", () => {
    console.error(errorMessage);
  });
  return audio;
}

let audioContext = null;
let audioUnsupported = false;
const menuMusic = loadAudio("assets/audio/music/MAP-pixel-progression-1x.mp3", true);
const levelMusic = loadAudio("assets/audio/music/Level-1-1.mp3", true);
const jumpSound = loadAudio("assets/audio/effects/Salto.mp3");
jumpSound.load();

const soundEffects = {
  coin: loadAudio("assets/audio/effects/coin.mp3", false, 'No se pudo cargar el efecto de sonido "coin".'),
  hurt: loadAudio("assets/audio/effects/F-vida.mp3", false, 'No se pudo cargar el efecto de sonido "hurt".'),
  gameover: loadAudio("assets/audio/effects/Derrota.mp3", false, 'No se pudo cargar el efecto de sonido "gameover".'),
  win: loadAudio("assets/audio/effects/Victoria.mp3", false, 'No se pudo cargar el efecto de sonido "win".'),
  kill: loadAudio("assets/audio/effects/Kill.mp3", false, 'No se pudo cargar el efecto de sonido "kill".'),
};

let menuPage = "main";
let menuReturnPage = "main";
const mainMenu = document.getElementById("main-menu");
const menuPanel = document.querySelector ? document.querySelector(".menu-panel") : null;
const aboutButton = document.getElementById("about-button");
const pauseSummary = document.getElementById("pause-summary");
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
  if (menuPanel) menuPanel.classList.toggle("is-wide", page === "settings");
  syncMenuVisibility();
  focusActiveMenuControl();
}

function getVisibleMenuControls() {
  const activeSection = Array.from(menuPages).find((section) => !section.hidden);
  if (!activeSection) return [];
  const controls = Array.from(activeSection.querySelectorAll("button:not([hidden]), input[type='range']:not([hidden])"));
  if (aboutButton && !aboutButton.hidden) controls.push(aboutButton);
  return controls;
}

function focusActiveMenuControl() {
  if (state !== "title" && state !== "paused") return;
  const activeSection = Array.from(menuPages).find((section) => !section.hidden);
  if (!activeSection) return;
  const target = activeSection.querySelector(".menu-button.primary") ||
    activeSection.querySelector("button, input");
  if (target && typeof target.focus === "function") {
    target.focus();
  }
}

function syncMenuVisibility() {
  mainMenu.hidden = state !== "title" && state !== "paused";
  pauseButton.hidden = state !== "playing";
  if (aboutButton) aboutButton.hidden = !(state === "title" && menuPage === "main");
  if (pauseSummary && state === "paused") {
    const levelLabel = activeLevelIndex === 1 ? "NIVEL 2 · NYC" : "NIVEL 1";
    pauseSummary.textContent = `${levelLabel} · ${player.lives} VIDAS · ${String(player.score).padStart(7, "0")} PTS`;
  }
  for (const menuSection of menuPages) {
    menuSection.hidden = menuSection.dataset.menuPage !== menuPage;
  }
}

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

updateSettingsUI();
