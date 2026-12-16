"use strict";

const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const resourcesDirectory = path.join(projectRoot, "resources");
const resourceFiles = ["index.html", "styles.css", "game.js", "pixi.min.js", "manifest.json", "sw.js", "neutralino.js"];

fs.mkdirSync(resourcesDirectory, { recursive: true });

for (const file of resourceFiles) {
  const source = path.join(projectRoot, file);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing game resource: ${file}`);
  }
  fs.copyFileSync(source, path.join(resourcesDirectory, file));
}

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

const assetsDirectory = path.join(projectRoot, "assets");
if (!fs.existsSync(assetsDirectory)) {
  throw new Error("Missing game assets directory: assets");
}
copyDirectory(assetsDirectory, path.join(resourcesDirectory, "assets"));
