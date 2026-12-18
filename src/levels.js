"use strict";

const levelOne = {
  spawn: { x: 18, y: 128 },
  goal: { x: 1759.33, y: 126, w: 20, h: 34 },
  coins: [
    { x: 104.667, y: 100.667 },
    { x: 145, y: 101.333 },
    { x: 233.667, y: 152 },
    { x: 353, y: 152 },
    { x: 479, y: 104 },
    { x: 544.333, y: 103.667 },
    { x: 660, y: 112 },
    { x: 763, y: 94 },
    { x: 863, y: 112 },
    { x: 960, y: 130 },
    { x: 1065, y: 110 },
    { x: 1165, y: 124 },
    { x: 1268, y: 119 },
    { x: 1352, y: 104.667 },
    { x: 1439, y: 98, visible: false },
    { x: 1526, y: 97 },
    { x: 1615, y: 103 },
    { x: 1700, y: 152 },
  ],
  platforms: [
    { x: 73.3333, y: 112, w: 97.6667, h: 14 },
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
    { x: 1513, y: 118, w: 30, h: 8 },
    { x: 1602, y: 132, w: 30, h: 8 },
    { x: 1696.67, y: 160, w: 94.6667, h: 20 },
  ],
  enemies: [
    { x: 280, y: 148, min: 230, max: 370, dir: 1, speed: 14 },
    { x: 660, y: 130, min: 640, max: 685, dir: -1, speed: 14 },
    { x: 965, y: 148, min: 940, max: 995, dir: 1, speed: 16 },
    { x: 1521, y: 106, min: 1513, max: 1530, dir: 1, speed: 10 },
    { x: 1725, y: 148, min: 1705, max: 1760, dir: -1, speed: 20 },
  ],
};

const bushesOne = [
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

const blocksOne = [
  { x: 55.6667, y: 60.6667, w: 12, h: 12, type: "life", revealed: false, rewarded: false },
  { x: 473.333, y: 116.333, w: 12, h: 12, type: "normal", revealed: true, rewarded: false },
  { x: 538, y: 116.333, w: 12, h: 12, type: "normal", revealed: true, rewarded: false },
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

const secretRoomOne = {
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

const levelTwo = {
  spawn: { x: 18, y: 128 },
  goal: { x: 1756, y: 126, w: 20, h: 34 },
  coins: [
    { x: 74, y: 124 },
    { x: 136, y: 110 },
    { x: 234, y: 118 },
    { x: 334, y: 94 },
    { x: 447, y: 108 },
    { x: 560, y: 90 },
    { x: 675, y: 82 },
    { x: 790, y: 110 },
    { x: 918, y: 132 },
    { x: 1032, y: 112 },
    { x: 1148, y: 92 },
    { x: 1250, y: 112 },
    { x: 1360, y: 100 },
    { x: 1465, y: 82 },
    { x: 1570, y: 104 },
    { x: 1660, y: 118 },
    { x: 1740, y: 132 },
  ],
  platforms: [
    { x: 0, y: 160, w: 160, h: 20 },
    { x: 188, y: 142, w: 92, h: 18 },
    { x: 306, y: 122, w: 76, h: 18 },
    { x: 404, y: 146, w: 98, h: 18 },
    { x: 524, y: 130, w: 88, h: 18 },
    { x: 628, y: 108, w: 86, h: 18 },
    { x: 730, y: 136, w: 104, h: 18 },
    { x: 856, y: 158, w: 94, h: 22 },
    { x: 970, y: 138, w: 94, h: 18 },
    { x: 1084, y: 118, w: 90, h: 18 },
    { x: 1194, y: 145, w: 92, h: 18 },
    { x: 1304, y: 125, w: 86, h: 18 },
    { x: 1410, y: 148, w: 94, h: 18 },
    { x: 1524, y: 123, w: 85, h: 18 },
    { x: 1628, y: 142, w: 85, h: 18 },
    { x: 1730, y: 160, w: 80, h: 20 },
  ],
  enemies: [
    { x: 226, y: 130, min: 198, max: 258, dir: 1, speed: 11, variant: "white", shootTimer: 1.1, fireRate: 1.8 },
    { x: 432, y: 134, min: 410, max: 470, dir: -1, speed: 10, variant: "black", shootTimer: 1.7, fireRate: 2.1 },
    { x: 650, y: 96, min: 636, max: 690, dir: 1, speed: 9, variant: "white", shootTimer: 1.3, fireRate: 2 },
    { x: 884, y: 146, min: 866, max: 928, dir: -1, speed: 12, variant: "black", shootTimer: 1.9, fireRate: 2.2 },
    { x: 1100, y: 106, min: 1090, max: 1152, dir: 1, speed: 10, variant: "white", shootTimer: 1.5, fireRate: 1.9 },
    { x: 1430, y: 136, min: 1416, max: 1480, dir: -1, speed: 11, variant: "black", shootTimer: 1.2, fireRate: 2 },
    { x: 1640, y: 130, min: 1634, max: 1690, dir: 1, speed: 12, variant: "white", shootTimer: 1.6, fireRate: 2.1 },
  ],
};

const secretRoomTwo = {
  x: 900,
  width: 320,
  platforms: [
    { x: 900, y: 160, w: 320, h: 20 },
    { x: 924, y: 132, w: 46, h: 8 },
    { x: 990, y: 116, w: 48, h: 8 },
    { x: 1060, y: 132, w: 48, h: 8 },
    { x: 1130, y: 116, w: 54, h: 8 },
  ],
  bills: [
    { x: 947, y: 116 },
    { x: 1014, y: 100 },
    { x: 1157, y: 100 },
  ],
  exit: { x: 1190, y: 126, w: 20, h: 34 },
  enemies: [
    { x: 975, y: 148, min: 940, max: 1030, dir: 1, speed: 8, variant: "white", shootTimer: 1.4, fireRate: 2.2 },
    { x: 1110, y: 148, min: 1080, max: 1170, dir: -1, speed: 7, variant: "black", shootTimer: 1.8, fireRate: 2.4 },
  ],
};

const propsTwo = [
  // Avenida inicial
  { x: 52, y: 160, type: "streetlight" },
  { x: 68, y: 160, type: "litter", variant: 0 },
  { x: 98, y: 160, type: "trashcan" },
  { x: 107, y: 160, type: "trashbag" },
  { x: 126, y: 160, type: "litter", variant: 2 },
  { x: 146, y: 160, type: "hydrant" },

  // Azoteas 1 - 6
  { x: 202, y: 142, type: "acunit" },
  { x: 262, y: 142, type: "litter", variant: 1 },
  { x: 320, y: 122, type: "litter", variant: 0 },
  { x: 358, y: 122, type: "trashcan" },
  { x: 424, y: 146, type: "litter", variant: 2 },
  { x: 482, y: 146, type: "acunit" },
  { x: 540, y: 130, type: "litter", variant: 1 },
  { x: 586, y: 130, type: "trashcan" },
  { x: 595, y: 130, type: "trashbag" },
  { x: 694, y: 108, type: "acunit" },
  { x: 746, y: 136, type: "trashcan" },
  { x: 804, y: 136, type: "litter", variant: 0 },

  // Vereda intermedia
  { x: 866, y: 158, type: "hydrant" },
  { x: 882, y: 158, type: "litter", variant: 2 },
  { x: 904, y: 158, type: "streetlight" },
  { x: 936, y: 158, type: "trashcan" },

  // Azoteas 7 - 13
  { x: 984, y: 138, type: "acunit" },
  { x: 1036, y: 138, type: "litter", variant: 1 },
  { x: 1154, y: 118, type: "trashbag" },
  { x: 1210, y: 145, type: "trashcan" },
  { x: 1260, y: 145, type: "litter", variant: 0 },
  { x: 1322, y: 125, type: "litter", variant: 2 },
  { x: 1364, y: 125, type: "acunit" },
  { x: 1430, y: 148, type: "litter", variant: 1 },
  { x: 1484, y: 148, type: "trashcan" },
  { x: 1493, y: 148, type: "trashbag" },
  { x: 1538, y: 123, type: "acunit" },
  { x: 1584, y: 123, type: "litter", variant: 0 },
  { x: 1648, y: 142, type: "litter", variant: 2 },
  { x: 1696, y: 142, type: "trashbag" },

  // Avenida final
  { x: 1738, y: 160, type: "streetlight" },
  { x: 1788, y: 160, type: "trashcan" },
  { x: 1798, y: 160, type: "litter", variant: 1 },
];

const flowerColors = ["#f4d35e", "#f28c8c", "#e8d7ff"];
const levelDefinitions = [
  { map: levelOne, secretRoom: secretRoomOne, bushes: bushesOne, blocks: blocksOne, props: [] },
  { map: levelTwo, secretRoom: secretRoomTwo, bushes: [], blocks: [], props: propsTwo },
];

let activeLevelIndex = 0;
let level = levelOne;
let secretRoom = secretRoomOne;
let bushes = bushesOne;
let blocks = blocksOne;
let cityProps = [];
let initialEnemies = [];
let initialSecretEnemies = [];
let flowers = [];
const enemyBullets = [];

function createFlowers(platforms) {
  const generated = [];
  for (const platform of platforms) {
    if (platform.w < 70) continue;
    const count = Math.max(1, Math.floor(platform.w / 85));
    for (let i = 0; i < count; i++) {
      const margin = 6;
      const offset = (i + Math.random()) / count;
      generated.push({
        x: platform.x + margin + offset * (platform.w - margin * 2),
        y: platform.y,
        variant: Math.floor(Math.random() * 3),
      });
    }
  }
  return generated;
}

function configureActiveLevel(index) {
  activeLevelIndex = index;
  const definition = levelDefinitions[index];
  level = {
    ...definition.map,
    coins: definition.map.coins.map((coin) => ({ ...coin, collected: false })),
    enemies: definition.map.enemies.map((enemy) => ({ ...enemy, dying: false })),
  };
  secretRoom = {
    ...definition.secretRoom,
    bills: definition.secretRoom.bills.map((bill) => ({ ...bill, collected: false })),
    enemies: (definition.secretRoom.enemies || []).map((enemy) => ({ ...enemy, dying: false })),
  };
  bushes = definition.bushes;
  cityProps = definition.props || [];
  blocks = definition.blocks.map((block) => ({
    ...block,
    revealed: block.type !== "life",
    rewarded: false,
  }));
  initialEnemies = level.enemies.map((enemy) => ({ ...enemy }));
  initialSecretEnemies = secretRoom.enemies.map((enemy) => ({ ...enemy }));
  flowers = index === 0 ? createFlowers(level.platforms) : [];
  enemyBullets.length = 0;
}

configureActiveLevel(0);
