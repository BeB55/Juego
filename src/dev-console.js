"use strict";

const devConsole = document.getElementById("dev-console");
const devConsoleOutput = document.getElementById("dev-console-output");
const devConsoleForm = document.getElementById("dev-console-form");
const devConsoleInput = document.getElementById("dev-console-input");
const devConsoleEnabled = isNeutralinoApp &&
  Array.isArray(window.NL_ARGS) &&
  window.NL_ARGS.includes("--dev-console");
let devConsoleOpen = false;
let devConsoleResumeAudio = "";

function writeDevConsoleLine(message) {
  const line = document.createElement("div");
  line.textContent = message;
  devConsoleOutput.append(line);
  while (devConsoleOutput.childElementCount > 60) {
    devConsoleOutput.firstElementChild.remove();
  }
  devConsoleOutput.scrollTop = devConsoleOutput.scrollHeight;
}

function setDevConsoleOpen(open) {
  if (!devConsoleEnabled || open === devConsoleOpen) return;
  devConsoleOpen = open;
  if (open) {
    devConsoleResumeAudio = !levelMusic.paused
      ? "level"
      : !menuMusic.paused ? "menu" : "";
    if (state === "playing") clearPlayerInput();
    menuMusic.pause();
    levelMusic.pause();
    devConsole.hidden = false;
    if (devConsoleOutput.childElementCount === 0) {
      writeDevConsoleLine("Consola privada de desarrollo. Escribe help para ver los comandos.");
    }
    devConsoleInput.focus();
    return;
  }

  devConsole.hidden = true;
  if (devConsoleResumeAudio === "level" && state === "playing" && !secretRoomActive) {
    playLevelMusic();
  } else if (devConsoleResumeAudio === "menu" && state === "title") {
    playMenuMusic();
  }
  devConsoleResumeAudio = "";
}

function runDevConsoleCommand(input) {
  const [command, ...args] = input.trim().split(/\s+/);
  if (!command) return "";

  if (command === "help") {
    return [
      "help | levels | level <n> | status | tp <x> <y>",
      "lives <n> | score <n> | restart | clear | close",
    ].join("\n");
  }
  if (command === "levels") {
    return levelDefinitions
      .map((definition, index) => `${index + 1}: ${index === 1 ? "Nueva York" : "Nivel 1"}`)
      .join(" | ");
  }
  if (command === "level") {
    const levelNumber = Number(args[0]);
    if (args.length !== 1 || !Number.isInteger(levelNumber) ||
      levelNumber < 1 || levelNumber > levelDefinitions.length) {
      return `Nivel inválido. Elige entre 1 y ${levelDefinitions.length}.`;
    }
    beginLevel(levelNumber - 1);
    return `Cambiado a ${levelNumber === 1 ? "Nivel 1" : "Nueva York"}.`;
  }
  if (command === "status") {
    return `Nivel ${activeLevelIndex + 1} · ${state} · X ${Math.round(player.x)} Y ${Math.round(player.y)} · ${player.lives} vidas · ${player.score} puntos`;
  }
  if (command === "tp") {
    const x = Number(args[0]);
    const y = Number(args[1]);
    if (args.length !== 2 || !Number.isFinite(x) || !Number.isFinite(y)) {
      return "Uso: tp <x> <y>";
    }
    if (state !== "playing" && state !== "paused") {
      return "Inicia una partida antes de teletransportarte.";
    }
    const minX = secretRoomActive ? secretRoom.x : 0;
    const maxX = secretRoomActive
      ? secretRoom.x + secretRoom.width - player.w
      : level.goal.x + level.goal.w - player.w;
    player.x = Math.max(minX, Math.min(maxX, x));
    player.y = Math.max(-player.h, Math.min(H + 40, y));
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.coyote = 0;
    const cameraMin = secretRoomActive ? secretRoom.x : 0;
    const cameraMax = secretRoomActive
      ? secretRoom.x + secretRoom.width - W
      : level.goal.x - 140;
    cameraX = Math.max(cameraMin, Math.min(cameraMax, player.x - 120));
    return `Posición: X ${Math.round(player.x)} Y ${Math.round(player.y)}.`;
  }
  if (command === "lives" || command === "score") {
    const value = Number(args[0]);
    const maximum = command === "lives" ? 99 : 99999999;
    if (args.length !== 1 || !Number.isInteger(value) || value < 0 || value > maximum) {
      return command === "lives"
        ? "Uso: lives <0-99>"
        : "Uso: score <0-99999999>";
    }
    if (command === "lives") player.lives = value;
    else player.score = value;
    saveActivePlayerProfile();
    return command === "lives" ? `Vidas: ${value}.` : `Puntos: ${value}.`;
  }
  if (command === "restart") {
    beginLevel(activeLevelIndex);
    return `Nivel ${activeLevelIndex + 1} reiniciado.`;
  }
  if (command === "clear") {
    devConsoleOutput.replaceChildren();
    return "Historial borrado.";
  }
  if (command === "close") {
    setDevConsoleOpen(false);
    return "Consola cerrada.";
  }
  return `Comando desconocido: ${command}. Escribe help.`;
}

devConsoleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const command = devConsoleInput.value.trim();
  if (!command) return;

  writeDevConsoleLine(`> ${command}`);
  devConsoleInput.value = "";
  const result = runDevConsoleCommand(command);
  if (result) writeDevConsoleLine(result);
  if (devConsoleOpen && state === "playing" && !secretRoomActive) {
    devConsoleResumeAudio = "level";
    levelMusic.pause();
    menuMusic.pause();
  }
  if (devConsoleOpen) devConsoleInput.focus();
});
