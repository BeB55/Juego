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

const scoreValues = { coin: 100, bill: 250, enemy: 150, lifeLoss: 200 };
const LEVEL_TIME_LIMIT_SECONDS = 300;
const GRAVITY = 520;
const JUMP_RELEASE_GRAVITY = 1550;

const player = {
  x: 18,
  y: 128,
  w: 12,
  h: 16,
  vx: 0,
  vy: 0,
  speed: 84,
  jump: 240,
  grounded: false,
  coyote: 0,
  facing: 1,
  invulnerable: 0,
  shieldCooldown: 0,
  shieldFlash: 0,
  secretBills: 0,
  bankedBills: 0,
  score: 0,
  deaths: 0,
  lives: 3,
};

const playerProfiles = [
  { lives: 3, score: 0, deaths: 0, bankedBills: 0, shieldCooldown: 0 },
  { lives: 3, score: 0, deaths: 0, bankedBills: 0, shieldCooldown: 0 },
];
const playerNames = ["MARTINCITO", "VAGO"];
const profileStatKeys = ["lives", "score", "deaths", "bankedBills", "shieldCooldown"];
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
let nyAirplaneElapsed = 0;
let levelTimeRemaining = LEVEL_TIME_LIMIT_SECONDS;
let backgroundTime = 0;
let lastTime = 0;
let secretRoomActive = false;
let secretRoomCompleted = false;
let secretCodeBuffer = "";
let secretReturn = null;
const secretCodes = ["netanyahu", "pumpedupkids"];

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
    a.y < b.y + b.h && a.y + a.h > b.y;
}
