"use strict";

function loadImage(src) {
  const image = new Image();
  image.addEventListener("error", () => {
    console.error(`No se pudo cargar ${src}`);
  });
  image.src = src;
  return image;
}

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

const platformTexture = loadImage("assets/textures/platform-texture.png");
const newYorkPlatformTexture = loadImage("assets/textures/platform-texture-ny.png");
const schoolPlatformTexture = loadImage("assets/textures/platform-texture-school.png");
const newYorkBackground = loadImage("assets/backgrounds/nyc-background.png");
const coinTexture = loadImage("assets/textures/Moneda.png");

const playerSprite = loadImage("assets/sprites/players/Martincito.png");
const vagoSprite = loadImage("assets/sprites/players/Oticnitram.png");
const secretPlayerSprite = loadImage("assets/sprites/players/Martincito ssj1.png");
const secretPlayerOverlay = loadImage("assets/sprites/players/shalom-overlay.png");
const enemySprite = loadImage("assets/sprites/enemies/JUDIO.png");

let floraAnimations = null;
loadPixiSpriteSheet("assets/textures/plantas_animadas.png", 9, 16, 16).then((frames) => {
  floraAnimations = {
    flowers: [
      createPixiAnimation(frames.slice(0, 2), 0.045),
      createPixiAnimation(frames.slice(2, 4), 0.045),
      createPixiAnimation(frames.slice(4, 6), 0.045),
    ],
    bushes: frames.slice(6, 9),
  };
}).catch((error) => {
  console.error("No se pudieron cargar los sprites de flores y arbustos.", error);
});

let playerWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Martincito_caminar1.png",
  "assets/sprites/players/Martincito_caminar2.png",
], 0.12).then((animation) => {
  playerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del jugador.", error);
});

let vagoWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Oticnitram_caminar1.png",
  "assets/sprites/players/Oticnitram_caminar2.png",
], 0.12).then((animation) => {
  vagoWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar de Oticnitram.", error);
});

let secretPlayerWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Martincito ssj1_caminar1.png",
  "assets/sprites/players/Martincito ssj1_caminar2.png",
], 0.12).then((animation) => {
  secretPlayerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar de SSJ1.", error);
});

let enemyWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/enemies/JUDIO_caminar1.png",
  "assets/sprites/enemies/JUDIO_caminar2.png",
], 0.12).then((animation) => {
  enemyWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del enemigo.", error);
});
