"use strict";

function drawSky() {
  if (activeLevelIndex === 1) {
    if (secretRoomActive) drawSchoolBackground();
    else drawNewYorkBackground();
    return;
  }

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

function drawNewYorkBackground() {
  if (newYorkBackground.complete && newYorkBackground.naturalWidth > 0) {
    const backgroundX = -cameraX;
    ctx.drawImage(newYorkBackground, backgroundX, 0);
    const backgroundEnd = backgroundX + newYorkBackground.naturalWidth;
    if (backgroundEnd < W) {
      ctx.drawImage(
        newYorkBackground,
        newYorkBackground.naturalWidth - 1, 0, 1, H,
        backgroundEnd, 0, W - backgroundEnd, H,
      );
    }
    drawNewYorkAirplane();
    drawNewYorkClouds();
    return;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#081426");
  gradient.addColorStop(0.68, "#17263c");
  gradient.addColorStop(1, "#29384a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  for (let index = 0; index < 28; index++) {
    const starX = ((index * 53 - cameraX * 0.025) % (W + 12) + W + 12) % (W + 12);
    const starY = 7 + (index * 29) % 66;
    ctx.fillStyle = index % 4 === 0 ? "#fff0bd" : "#c7d7e8";
    ctx.fillRect(Math.floor(starX), starY, index % 7 === 0 ? 2 : 1, 1);
  }

  const moonX = Math.round(252 - cameraX * 0.02);
  ctx.fillStyle = "#eadfac";
  ctx.fillRect(moonX + 2, 17, 8, 8);
  ctx.fillRect(moonX, 19, 12, 4);
  ctx.fillStyle = "#101d32";
  ctx.fillRect(moonX + 5, 15, 8, 10);
  ctx.fillRect(moonX + 8, 18, 5, 5);

  drawNewYorkAirplane();
  drawNewYorkClouds();

  drawNYBuildingLayer(0.09, 147, [39, 57, 48, 69, 43, 62, 51], "#35465a", "#e2c879");
  drawNYBuildingLayer(0.2, 160, [61, 82, 55, 95, 73, 67, 88, 59], "#1d2d42", "#f0d47a");
  drawEmpireStateBuilding(208 - cameraX * 0.28, 152);
  drawStatueOfLiberty(132 - cameraX * 0.1, 154);
}

function drawNewYorkClouds() {
  ctx.fillStyle = "#435874";
  drawCloud(cloudScreenX(52, 2.2), 24);
  drawCloud(cloudScreenX(184, 2.9), 38);
  drawCloud(cloudScreenX(292, 1.7), 19);
}

function drawNewYorkAirplane() {
  const planeWidth = 27;
  const x = Math.floor(nyAirplaneElapsed * 22 - planeWidth - 10);
  const y = 29;
  if (x + planeWidth < 0 || x > W) return;

  // Tail fin and far wing
  ctx.fillStyle = "#8fa2b8";
  ctx.fillRect(x, y, 3, 2);
  ctx.fillRect(x + 1, y + 2, 4, 2);
  ctx.fillRect(x + 12, y + 2, 4, 2);
  ctx.fillRect(x + 11, y + 3, 3, 1);

  // Main fuselage
  ctx.fillStyle = "#c8d6e5";
  ctx.fillRect(x, y + 5, 2, 2);
  ctx.fillRect(x + 2, y + 4, 21, 4);
  ctx.fillRect(x + 23, y + 5, 3, 2);
  ctx.fillRect(x + 26, y + 6, 1, 1);

  // Underbelly shadow and near wing
  ctx.fillStyle = "#7a8da3";
  ctx.fillRect(x + 3, y + 7, 19, 1);
  ctx.fillStyle = "#a3b4c8";
  ctx.fillRect(x + 10, y + 7, 7, 2);
  ctx.fillRect(x + 8, y + 9, 5, 2);

  // Cockpit and lit cabin windows
  ctx.fillStyle = "#9ee8ff";
  ctx.fillRect(x + 21, y + 5, 2, 1);
  ctx.fillStyle = "#f4d35e";
  for (let windowX = x + 7; windowX <= x + 19; windowX += 3) {
    ctx.fillRect(windowX, y + 5, 1, 1);
  }

  // Blinking navigation lights
  if (Math.floor(backgroundTime * 3) % 2 === 0) {
    ctx.fillStyle = "#ff5c5c";
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
}

function drawNYBuildingLayer(parallax, baseY, heights, color, windowColor) {
  const spacing = 37;
  const offset = cameraX * parallax;
  const firstBuilding = Math.floor(offset / spacing) - 1;
  const visibleBuildings = Math.ceil(W / spacing) + 2;
  for (let i = firstBuilding; i <= firstBuilding + visibleBuildings; i++) {
    const variant = (i % heights.length + heights.length) % heights.length;
    const x = Math.floor(i * spacing - offset);
    const width = 25 + variant % 9;
    const top = baseY - heights[variant];
    ctx.fillStyle = color;
    ctx.fillRect(x, top, width, H - top);
    ctx.fillRect(x + 2, top - 2, width - 4, 2);
    if (variant % 3 === 1) {
      ctx.fillRect(x + Math.floor(width / 2) - 2, top - 6, 4, 4);
    }

    ctx.fillStyle = windowColor;
    for (let windowY = top + 7; windowY < baseY - 5; windowY += 9) {
      for (let windowX = x + 5; windowX < x + width - 3; windowX += 8) {
        ctx.fillRect(windowX, windowY, 2, 3);
      }
    }
  }
}

function drawEmpireStateBuilding(worldX, baseY) {
  const x = Math.round(worldX);
  ctx.fillStyle = "#24364c";
  ctx.fillRect(x + 13, baseY - 100, 2, 16);
  ctx.fillRect(x + 11, baseY - 84, 6, 8);
  ctx.fillRect(x + 8, baseY - 76, 12, 8);
  ctx.fillRect(x + 6, baseY - 68, 16, 8);
  ctx.fillRect(x + 3, baseY - 60, 22, 60);
  ctx.fillRect(x, baseY - 8, 28, 8);
  ctx.fillStyle = "#f0d47a";
  for (let row = 0; row < 7; row++) {
    const rowY = baseY - 54 + row * 7;
    ctx.fillRect(x + 7, rowY, 2, 3);
    ctx.fillRect(x + 14, rowY, 2, 3);
    ctx.fillRect(x + 21, rowY, 2, 3);
  }
}

function drawStatueOfLiberty(screenX, baseY) {
  const x = Math.round(screenX);
  const pixelSize = 3;
  const minX = -8;
  const minY = -88;
  const columns = 28;
  const rows = 44;
  const silhouette = [
    [-4, -16, 48, 16], [-8, -8, 56, 8], [-4, -20, 48, 4], [0, -24, 40, 4],
    [10, -28, 24, 4], [8, -32, 28, 4], [10, -36, 24, 4],
    [12, -40, 20, 4], [14, -44, 16, 4], [16, -48, 12, 8],
    [16, -64, 12, 12], [14, -68, 16, 4],
    [12, -72, 2, 4], [16, -76, 2, 8], [20, -80, 2, 12],
    [24, -80, 2, 12], [28, -76, 2, 8], [32, -72, 2, 4],
    [14, -54, 4, 6], [10, -58, 6, 6], [8, -64, 4, 8],
    [6, -72, 4, 8], [4, -78, 4, 6], [2, -82, 4, 6],
    [2, -84, 2, 6], [0, -86, 2, 2], [2, -88, 2, 4],
    [4, -86, 2, 2], [0, -84, 6, 2],
    [26, -54, 6, 6], [30, -50, 8, 4], [34, -48, 6, 4],
    [38, -48, 6, 14],
  ];

  const pixels = Array.from({ length: rows }, () => new Uint8Array(columns));
  for (const [offsetX, offsetY, width, height] of silhouette) {
    const firstColumn = (offsetX - minX) / 2;
    const firstRow = (offsetY - minY) / 2;
    for (let row = firstRow; row < firstRow + height / 2; row++) {
      for (let column = firstColumn; column < firstColumn + width / 2; column++) {
        pixels[row][column] = 1;
      }
    }
  }

  const isOutlinePixel = (row, column) =>
    row === 0 || row === rows - 1 || column === 0 || column === columns - 1 ||
    !pixels[row - 1][column] || !pixels[row + 1][column] ||
    !pixels[row][column - 1] || !pixels[row][column + 1];

  for (let row = 0; row < rows; row++) {
    let column = 0;
    while (column < columns) {
      if (!pixels[row][column]) {
        column++;
        continue;
      }
      const start = column;
      const isOutline = isOutlinePixel(row, column);
      column++;
      while (column < columns && pixels[row][column]) {
        const nextIsOutline = isOutlinePixel(row, column);
        if (nextIsOutline !== isOutline) break;
        column++;
      }
      ctx.fillStyle = isOutline ? "#35465a" : "#1d2d42";
      ctx.fillRect(
        x + (minX / 2 + start) * pixelSize,
        baseY + (minY / 2 + row) * pixelSize,
        (column - start) * pixelSize,
        pixelSize,
      );
    }
  }
}

function drawSchoolBackground() {
  ctx.fillStyle = "#c5b88f";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#e3d3ad";
  ctx.fillRect(0, 0, W, 18);
  ctx.fillStyle = "#9c876b";
  ctx.fillRect(0, 18, W, 2);

  ctx.fillStyle = "#6b93a4";
  ctx.fillRect(14, 30, 52, 48);
  ctx.fillRect(16, 32, 48, 44);
  ctx.fillStyle = "#e4d8b8";
  ctx.fillRect(38, 31, 3, 46);
  ctx.fillRect(15, 52, 50, 3);
  ctx.fillStyle = "#56717c";
  ctx.fillRect(18, 35, 18, 14);
  ctx.fillRect(43, 35, 18, 14);

  ctx.fillStyle = "#423f49";
  ctx.fillRect(92, 33, 138, 50);
  ctx.fillStyle = "#31584f";
  ctx.fillRect(96, 37, 130, 42);
  ctx.fillStyle = "#e8dfbd";
  ctx.fillRect(103, 45, 37, 2);
  ctx.fillRect(103, 54, 59, 2);
  ctx.fillRect(103, 63, 45, 2);
  ctx.fillStyle = "#8c7460";
  ctx.fillRect(265, 26, 38, 82);
  ctx.fillStyle = "#59483f";
  ctx.fillRect(270, 31, 28, 77);
  ctx.fillStyle = "#d2bf91";
  ctx.fillRect(0, 148, W, 12);
  ctx.fillStyle = "#9c876b";
  ctx.fillRect(0, 148, W, 2);
}

function drawSchoolClassroomProps() {
  const desks = [
    { x: 926, y: 132, w: 42 },
    { x: 992, y: 116, w: 44 },
    { x: 1062, y: 132, w: 44 },
    { x: 1132, y: 116, w: 50 },
  ];
  for (const desk of desks) {
    const x = Math.round(desk.x - cameraX);
    ctx.fillStyle = "#634637";
    ctx.fillRect(x + 5, desk.y + 8, 3, 12);
    ctx.fillRect(x + desk.w - 8, desk.y + 8, 3, 12);
    ctx.fillStyle = "#e3be79";
    ctx.fillRect(x, desk.y + 5, desk.w, 3);
    ctx.fillStyle = "#f3d89a";
    ctx.fillRect(x + 2, desk.y + 5, desk.w - 4, 1);
  }
  const flagX = 247;
  const flagY = 91;
  ctx.fillStyle = "#e7dfc8";
  ctx.fillRect(flagX, flagY, 2, 24);
  ctx.fillStyle = "#f1ece0";
  ctx.fillRect(flagX + 2, flagY + 1, 21, 12);
  ctx.fillStyle = "#ba4d50";
  for (let stripe = 0; stripe < 6; stripe++) {
    ctx.fillRect(flagX + 2, flagY + 1 + stripe * 2, 21, 1);
  }
  ctx.fillStyle = "#49648b";
  ctx.fillRect(flagX + 2, flagY + 1, 8, 6);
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
  const texture = activeLevelIndex === 1
    ? secretRoomActive ? schoolPlatformTexture : newYorkPlatformTexture
    : platformTexture;
  if (!texture.complete || texture.naturalWidth === 0) {
    ctx.fillStyle = activeLevelIndex === 1 ? "#56616d" : colors.dirt;
    ctx.fillRect(x, p.y, p.w, p.h);
    return;
  }

  let offsetY = 0;
  while (offsetY < p.h) {
    const sourceY = offsetY === 0 ? 0 : Math.min(4, texture.naturalHeight - 1);
    const tileHeight = Math.min(p.h - offsetY, texture.naturalHeight - sourceY);
    for (let offsetX = 0; offsetX < p.w; offsetX += texture.naturalWidth) {
      const tileWidth = Math.min(texture.naturalWidth, p.w - offsetX);
      ctx.drawImage(
        texture,
        0, sourceY, tileWidth, tileHeight,
        x + offsetX, p.y + offsetY, tileWidth, tileHeight,
      );
    }
    offsetY += tileHeight;
  }
}

function drawBlock(block) {
  if (!block.revealed) return;
  const x = Math.round(block.x - cameraX);
  const y = Math.round(block.y);
  const w = block.w;
  const h = block.h;
  const isLifeBlock = block.type === "life";

  ctx.fillStyle = "#20233a";
  ctx.fillRect(x, y, w, h);

  if (isLifeBlock) {
    ctx.fillStyle = "#3a7347";
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = "#9be06c";
    ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillRect(x + 1, y + 1, 1, h - 2);
    ctx.fillStyle = "#224532";
    ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    ctx.fillRect(x + w - 2, y + 1, 1, h - 2);

    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x + 2, y + 2, 1, 1);
    ctx.fillRect(x + w - 3, y + 2, 1, 1);
    ctx.fillRect(x + 2, y + h - 3, 1, 1);
    ctx.fillRect(x + w - 3, y + h - 3, 1, 1);

    const hx = x + Math.floor((w - 7) / 2);
    const hy = y + Math.floor((h - 6) / 2);
    ctx.fillStyle = "#224532";
    ctx.fillRect(hx + 2, hy + 1, 2, 1);
    ctx.fillRect(hx + 5, hy + 1, 2, 1);
    ctx.fillRect(hx + 1, hy + 2, 7, 2);
    ctx.fillRect(hx + 2, hy + 4, 5, 1);
    ctx.fillRect(hx + 3, hy + 5, 3, 1);
    ctx.fillRect(hx + 4, hy + 6, 1, 1);

    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(hx + 1, hy, 2, 1);
    ctx.fillRect(hx + 4, hy, 2, 1);
    ctx.fillRect(hx, hy + 1, 7, 2);
    ctx.fillRect(hx + 1, hy + 3, 5, 1);
    ctx.fillRect(hx + 2, hy + 4, 3, 1);
    ctx.fillRect(hx + 3, hy + 5, 1, 1);

    ctx.fillStyle = "#fff3b0";
    ctx.fillRect(hx + 1, hy + 1, 1, 1);
    return;
  }

  ctx.fillStyle = "#b86a3a";
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = "#e8a864";
  ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillStyle = "#783d27";
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  ctx.fillRect(x + w - 2, y + 1, 1, h - 2);

  const midY = y + Math.floor(h / 2) - 1;
  ctx.fillStyle = "#d98c4e";
  ctx.fillRect(x + 2, midY + 1, w - 4, 1);
  ctx.fillRect(x + Math.floor(w / 2), y + 2, 1, midY - (y + 2));
  ctx.fillRect(x + 4, midY + 2, 1, h - 3 - (midY + 1 - y));
  ctx.fillRect(x + w - 3, midY + 2, 1, h - 3 - (midY + 1 - y));

  ctx.fillStyle = "#5e2f20";
  ctx.fillRect(x + 1, midY, w - 2, 1);
  ctx.fillRect(x + Math.floor(w / 2) - 1, y + 2, 1, midY - (y + 2));
  ctx.fillRect(x + 3, midY + 1, 1, h - 2 - (midY + 1 - y));
  ctx.fillRect(x + w - 4, midY + 1, 1, h - 2 - (midY + 1 - y));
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

function drawCityProp(prop) {
  const x = Math.round(prop.x - cameraX);
  const y = prop.y;
  if (x < -24 || x > W + 24) return;

  if (prop.type === "streetlight") {
    ctx.fillStyle = "rgba(244, 211, 94, 0.16)";
    ctx.fillRect(x + 3, y - 32, 6, 5);
    ctx.fillStyle = "rgba(244, 211, 94, 0.08)";
    ctx.fillRect(x + 2, y - 27, 8, 12);
    ctx.fillRect(x, y - 15, 12, 15);
    ctx.fillStyle = "#1f2b3a";
    ctx.fillRect(x - 1, y - 3, 4, 3);
    ctx.fillStyle = "#2c3b4d";
    ctx.fillRect(x, y - 34, 2, 34);
    ctx.fillRect(x + 1, y - 35, 5, 2);
    ctx.fillRect(x + 5, y - 34, 2, 2);
    ctx.fillStyle = "#4c6178";
    ctx.fillRect(x + 4, y - 32, 4, 2);
    ctx.fillStyle = "#fff0a8";
    ctx.fillRect(x + 5, y - 31, 2, 2);
    return;
  }

  if (prop.type === "trashcan") {
    ctx.fillStyle = "#3e574a";
    ctx.fillRect(x, y - 8, 8, 8);
    ctx.fillStyle = "#2b3f35";
    ctx.fillRect(x + 2, y - 7, 1, 6);
    ctx.fillRect(x + 5, y - 7, 1, 6);
    ctx.fillStyle = "#597565";
    ctx.fillRect(x - 1, y - 9, 10, 2);
    ctx.fillRect(x + 2, y - 10, 4, 1);
    return;
  }

  if (prop.type === "trashbag") {
    ctx.fillStyle = "#1d2433";
    ctx.fillRect(x, y - 4, 7, 4);
    ctx.fillRect(x + 1, y - 5, 5, 1);
    ctx.fillStyle = "#2f3b52";
    ctx.fillRect(x + 3, y - 6, 2, 1);
    ctx.fillStyle = "#37445c";
    ctx.fillRect(x + 2, y - 3, 2, 1);
    return;
  }

  if (prop.type === "hydrant") {
    ctx.fillStyle = "#9c3b3b";
    ctx.fillRect(x + 1, y - 7, 4, 7);
    ctx.fillRect(x, y - 2, 6, 2);
    ctx.fillStyle = "#782b2b";
    ctx.fillRect(x, y - 6, 1, 2);
    ctx.fillRect(x + 5, y - 6, 1, 2);
    ctx.fillStyle = "#c7544c";
    ctx.fillRect(x + 1, y - 8, 4, 1);
    ctx.fillRect(x + 2, y - 9, 2, 1);
    ctx.fillRect(x + 2, y - 6, 1, 4);
    return;
  }

  if (prop.type === "acunit") {
    ctx.fillStyle = "#47586b";
    ctx.fillRect(x, y - 7, 11, 7);
    ctx.fillStyle = "#6b7f94";
    ctx.fillRect(x, y - 7, 11, 1);
    ctx.fillStyle = "#2e3b4a";
    ctx.fillRect(x + 10, y - 6, 1, 6);
    ctx.fillStyle = "#253140";
    ctx.fillRect(x + 2, y - 5, 4, 4);
    ctx.fillRect(x + 7, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 3, 2, 1);
    ctx.fillStyle = "#5c7085";
    ctx.fillRect(x + 3, y - 4, 2, 2);
    return;
  }

  if (prop.type === "litter") {
    if (prop.variant === 0) {
      ctx.fillStyle = "#98a7b8";
      ctx.fillRect(x, y - 2, 2, 2);
      ctx.fillStyle = "#6d7d91";
      ctx.fillRect(x + 1, y - 1, 1, 1);
      ctx.fillStyle = "#597565";
      ctx.fillRect(x + 5, y - 1, 2, 1);
    } else if (prop.variant === 1) {
      ctx.fillStyle = "#7f93a8";
      ctx.fillRect(x, y - 2, 3, 2);
      ctx.fillStyle = "#b4c4d4";
      ctx.fillRect(x + 1, y - 2, 1, 1);
      ctx.fillStyle = "#8c6d5c";
      ctx.fillRect(x + 6, y - 1, 2, 1);
    } else {
      ctx.fillStyle = "#a39882";
      ctx.fillRect(x, y - 1, 4, 1);
      ctx.fillStyle = "#7d7463";
      ctx.fillRect(x + 1, y - 2, 2, 1);
      ctx.fillStyle = "#5e7a69";
      ctx.fillRect(x + 7, y - 1, 1, 1);
    }
  }
}

function drawCoin(coin) {
  if (coin.collected || coin.visible === false) return;
  const x = Math.round(coin.x - cameraX);
  const y = Math.round(coin.y + Math.sin(elapsed * 5 + coin.x) * 2);
  if (activeLevelIndex === 1) drawMetroToken(x, y);
  else drawCoinShape(x, y);
}

function drawMetroToken(x, y) {
  ctx.fillStyle = "#34495b";
  ctx.fillRect(x - 5, y - 5, 10, 10);
  ctx.fillStyle = "#91afbd";
  ctx.fillRect(x - 4, y - 5, 8, 2);
  ctx.fillRect(x - 5, y - 3, 10, 6);
  ctx.fillRect(x - 4, y + 3, 8, 2);
  ctx.fillStyle = "#f4d36a";
  ctx.fillRect(x - 2, y - 3, 4, 6);
  ctx.fillRect(x - 3, y - 1, 6, 2);
  ctx.fillStyle = "#fff1bd";
  ctx.fillRect(x - 1, y - 2, 2, 4);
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

function drawBlackDrop(drop) {
  if (drop.collected) return;
  const x = Math.round(drop.x - cameraX);
  const y = Math.round(drop.y + Math.sin(elapsed * 4 + drop.x) * 1.5);
  ctx.fillStyle = "#090d14";
  ctx.fillRect(x - 1, y - 4, 2, 1);
  ctx.fillRect(x - 2, y - 3, 4, 2);
  ctx.fillRect(x - 4, y - 1, 8, 3);
  ctx.fillRect(x - 3, y + 2, 6, 2);
  ctx.fillStyle = "#252c35";
  ctx.fillRect(x - 2, y - 1, 4, 3);
  ctx.fillStyle = "#8d9aa6";
  ctx.fillRect(x - 2, y - 2, 1, 1);
}

function drawEnemy(enemy) {
  if (activeLevelIndex === 1) {
    drawArmedEnemy(enemy);
    return;
  }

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

function drawArmedEnemy(enemy) {
  const x = Math.round(enemy.x - cameraX);
  const y = Math.round(enemy.y - 2 + (enemy.dying ? 0 : Math.sin(backgroundTime * 8 + enemy.min) * 0.5));
  const isLightOutfit = enemy.variant === "white";
  const jacket = isLightOutfit ? "#e4e6df" : "#282d39";
  const trim = isLightOutfit ? "#9ba8b0" : "#68717d";
  ctx.save();
  if (enemy.dying) {
    ctx.translate(x + 6, y + 7);
    ctx.rotate(Math.PI);
    ctx.translate(-x - 6, -y - 7);
  } else if (enemy.dir < 0) {
    ctx.translate(x + 6, y + 7);
    ctx.scale(-1, 1);
    ctx.translate(-x - 6, -y - 7);
  }
  ctx.fillStyle = "#322b30";
  ctx.fillRect(x + 3, y, 6, 3);
  ctx.fillStyle = "#d2a27e";
  ctx.fillRect(x + 4, y + 2, 5, 4);
  ctx.fillStyle = jacket;
  ctx.fillRect(x + 2, y + 6, 8, 6);
  ctx.fillStyle = trim;
  ctx.fillRect(x + 5, y + 6, 2, 5);
  ctx.fillRect(x + 1, y + 7, 2, 4);
  ctx.fillRect(x + 9, y + 7, 2, 4);
  ctx.fillStyle = "#313944";
  ctx.fillRect(x + 3, y + 12, 3, 2);
  ctx.fillRect(x + 8, y + 12, 3, 2);
  ctx.fillStyle = "#343d48";
  ctx.fillRect(x + 9, y + 7, 4, 2);
  ctx.fillRect(x + 12, y + 6, 2, 1);
  ctx.fillStyle = "#aab5bf";
  ctx.fillRect(x + 12, y + 7, 2, 1);
  ctx.restore();
}

function drawEnemyBullets() {
  for (const bullet of enemyBullets) {
    const x = Math.round(bullet.x - cameraX);
    const y = Math.round(bullet.y);
    ctx.fillStyle = "#f3d16b";
    ctx.fillRect(x, y, bullet.w, bullet.h);
    ctx.fillStyle = "#fff2bd";
    ctx.fillRect(x + 1, y, Math.max(1, bullet.w - 2), 1);
  }
}

function drawSecretCollectionMessage() {
  if (player.secretBills !== secretRoom.bills.length) return;
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 9px Arial, Helvetica, sans-serif";
  drawOutlinedText(
    activeLevelIndex === 1
      ? "Make America Great Again! (taking possession of everything)"
      : "¡Tranquilo! esas riquezas se te fueron prometidas hace 3.000 años",
    W / 2,
    70,
  );
}

function drawPlayer() {
  const walking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) return;
  const x = Math.round(player.x - cameraX);
  const bobSpeed = 3.5;
  const bobAmplitude = walking ? 0 : 0.75;
  const y = Math.round(player.y + Math.sin(backgroundTime * bobSpeed) * bobAmplitude);
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const walkAnimation = secretTransformation
    ? secretPlayerWalkAnimation
    : activePlayerIndex === 0 ? playerWalkAnimation : vagoWalkAnimation;
  const walkFrame = walking && walkAnimation;
  const activeTexture = walkFrame ? walkAnimation.texture : null;
  const activeSprite = secretTransformation
    ? secretPlayerSprite
    : activePlayerIndex === 1 ? vagoSprite : playerSprite;
  const activeSpriteReady = Boolean(activeTexture) ||
    (activeSprite.complete && activeSprite.naturalWidth > 0);
  if (activeSpriteReady) {
    ctx.save();
    if (player.facing < 0) {
      ctx.translate(x + player.w, y);
      ctx.scale(-1, 1);
      if (activeTexture) drawPixiTexture(activeTexture, 0, 0, player.w, player.h);
      else ctx.drawImage(activeSprite, 0, 0, player.w, player.h);
      if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, 3, 6, 6, 7);
      }
    } else {
      if (activeTexture) drawPixiTexture(activeTexture, x, y, player.w, player.h);
      else ctx.drawImage(activeSprite, x, y, player.w, player.h);
      if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, x + 3, y + 6, 6, 7);
      }
    }
    ctx.restore();
    if (secretRoomActive && activeLevelIndex === 1) drawSchoolBackpack(x, y);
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
  if (secretRoomActive && activeLevelIndex === 1) drawSchoolBackpack(x, y);
}

function drawSchoolBackpack(x, y) {
  const backpackX = player.facing > 0 ? x - 2 : x + 10;
  ctx.fillStyle = "#26384d";
  ctx.fillRect(backpackX, y + 6, 4, 7);
  ctx.fillStyle = "#c34f3d";
  ctx.fillRect(backpackX + 1, y + 7, 2, 4);
  ctx.fillStyle = "#e9c967";
  ctx.fillRect(backpackX + 1, y + 11, 2, 1);
}

function drawPlayerShield() {
  if (activeLevelIndex !== 1 || (player.shieldCooldown > 0 && player.shieldFlash <= 0)) return;
  const x = Math.round(player.x - cameraX + player.w / 2);
  const y = Math.round(player.y + player.h / 2);
  ctx.save();
  ctx.globalAlpha = player.shieldFlash > 0 ? 0.9 : 0.42;
  ctx.strokeStyle = player.shieldFlash > 0 ? "#fff2bd" : "#6ce7ef";
  ctx.lineWidth = player.shieldFlash > 0 ? 2 : 1;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGoal(goal = level.goal) {
  if (activeLevelIndex === 1) {
    drawSubwayPortal(goal);
    return;
  }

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

function drawSubwayPortal(goal) {
  const x = Math.round(goal.x - cameraX);
  const y = goal.y;
  ctx.fillStyle = "#202d3b";
  ctx.fillRect(x - 4, y - 2, 28, 38);
  ctx.fillStyle = "#438da1";
  ctx.fillRect(x - 2, y, 24, 34);
  ctx.fillStyle = "#e5dca9";
  ctx.fillRect(x, y + 4, 20, 2);
  ctx.fillStyle = "#2f5c79";
  ctx.fillRect(x + 2, y + 8, 16, 24);
  ctx.fillStyle = "#131f2e";
  ctx.fillRect(x + 4, y + 10, 12, 22);
  ctx.fillStyle = "#63d9d0";
  ctx.fillRect(x + 6, y + 12, 8, 18);
  ctx.fillStyle = "#b9f1e8";
  ctx.fillRect(x + 7, y + 13, 1, 15);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 5, y + 1, 10, 1);
  ctx.fillRect(x + 7, y - 1, 6, 2);
  ctx.fillStyle = "#e8f3ec";
  ctx.fillRect(x + 8, y + 5, 4, 1);
}

function secretCollectibleLabel() {
  return activeLevelIndex === 1 ? "GOTAS" : "BILLETES";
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
    ctx.fillText(
      `${secretCollectibleLabel()} ${player.bankedBills}/${secretRoom.bills.length}`,
      154,
      18,
    );
  }
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const lifeIconSprite = secretTransformation
    ? secretPlayerSprite
    : activePlayerIndex === 1 ? vagoSprite : playerSprite;
  if (lifeIconSprite.complete && lifeIconSprite.naturalWidth > 0) {
    ctx.drawImage(lifeIconSprite, 46, 2, player.w, player.h);
    if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
      ctx.drawImage(secretPlayerOverlay, 49, 8, 6, 7);
    }
  }
  ctx.fillText(`x ${player.lives}`, 61, 18);
  if (activeLevelIndex === 1) {
    ctx.fillStyle = "#b9f1e8";
    ctx.font = "7px Arial, Helvetica, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      player.shieldCooldown > 0 ? `ESCUDO ${Math.ceil(player.shieldCooldown)}s` : "ESCUDO LISTO",
      W - 6,
      28,
    );
    ctx.textAlign = "left";
    ctx.fillText("NIVEL 2 · NYC", 4, 28);
  }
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
      playersInMatch > 1
        ? `¡GANA ${playerNames[activePlayerIndex]}!`
        : activeLevelIndex === 0 ? "¡NIVEL 1 COMPLETADO!" : "¡NUEVA YORK COMPLETADO!",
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
        `${secretCollectibleLabel()} ${player.bankedBills}/${secretRoom.bills.length}`,
        W / 2,
        resultLineY + 28,
      );
    }
    ctx.fillStyle = "#f1eccd";
    const restartLineY = Math.max(154, resultLineY + (secretRoomCompleted ? 44 : 30));
    ctx.fillText(
      activeLevelIndex === 0
        ? "ESPACIO PARA IR AL NIVEL 2"
        : "ESPACIO PARA VOLVER AL MENÚ",
      W / 2,
      restartLineY,
    );
  } else if (state === "gameover") {
    ctx.fillText(playersInMatch > 1 ? "FIN DE PARTIDA" : "GAME OVER", W / 2, 76);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px Arial, Helvetica, sans-serif";
    if (playersInMatch > 1) {
      for (let index = 0; index < playersInMatch; index++) {
        const profile = playerProfiles[index];
        ctx.fillText(
          `${playerNames[index]}: ${profile.score} PTS · ${profile.bankedBills} ${secretCollectibleLabel()}`,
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
  drawBush({ x: 46, y: 160, variant: 0 });
  drawBush({ x: 266, y: 160, variant: 2 });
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
  const coinBobA = Math.round(Math.sin(backgroundTime * 4) * 2);
  const coinBobB = Math.round(Math.sin(backgroundTime * 4 + 1.8) * 2);
  drawCoinShape(62, 114 + coinBobA);
  drawCoinShape(258, 104 + coinBobB);
  if (playerSprite.complete && playerSprite.naturalWidth > 0) {
    const heroY = Math.round(144 + Math.sin(backgroundTime * 3.5) * 0.75);
    ctx.drawImage(playerSprite, 74, heroY, player.w, player.h);
  }
  ctx.fillStyle = "#11152950";
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  const playerWalking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const enemiesWalking = state === "playing" &&
    getActiveEnemies().some((enemy) => !enemy.dying);
  syncPixiAnimation(
    playerWalkAnimation,
    playerWalking && !secretTransformation && activePlayerIndex === 0,
  );
  syncPixiAnimation(
    vagoWalkAnimation,
    playerWalking && !secretTransformation && activePlayerIndex === 1,
  );
  syncPixiAnimation(secretPlayerWalkAnimation, playerWalking && secretTransformation);
  syncPixiAnimation(enemyWalkAnimation, enemiesWalking && activeLevelIndex === 0);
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
    if (activeLevelIndex === 1) drawSchoolClassroomProps();
    for (const bill of secretRoom.bills) {
      if (activeLevelIndex === 1) drawBlackDrop(bill);
      else drawBillStack(bill);
    }
    for (const enemy of getActiveEnemies()) drawEnemy(enemy);
    drawEnemyBullets();
    drawGoal(secretRoom.exit);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1eccd";
    ctx.font = "bold 12px Arial, Helvetica, sans-serif";
    drawOutlinedText(activeLevelIndex === 1 ? "an ordinary school day" : "Welcome to Tel Aviv", W / 2, 34);
    ctx.font = "8px Arial, Helvetica, sans-serif";
    ctx.font = "bold 9px Arial, Helvetica, sans-serif";
    drawOutlinedText(" ", W / 2, 47);
    drawSecretCollectionMessage();
    ctx.textAlign = "left";
  } else {
    for (const block of blocks) drawBlock(block);
    drawFlowers();
    for (const bush of bushes) drawBush(bush);
    for (const prop of cityProps) drawCityProp(prop);
    for (const coin of level.coins) drawCoin(coin);
    drawGoal();
    for (const enemy of getActiveEnemies()) drawEnemy(enemy);
    drawEnemyBullets();
  }
  drawPlayer();
  drawPlayerShield();
  drawHud();
  if (state === "won" || state === "gameover") drawOverlay();
}
