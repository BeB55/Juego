"use strict";

const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const resourcesDirectory = path.join(projectRoot, "resources");
const resourceFiles = ["index.html", "styles.css", "game.js", "manifest.json", "sw.js"];

fs.mkdirSync(resourcesDirectory, { recursive: true });

for (const file of resourceFiles) {
  const source = path.join(projectRoot, file);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing game resource: ${file}`);
  }
  fs.copyFileSync(source, path.join(resourcesDirectory, file));
}
