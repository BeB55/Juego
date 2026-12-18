"use strict";

const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const resourcesDirectory = path.join(projectRoot, "resources");
const resourceFiles = ["index.html", "styles.css", "pixi.min.js", "manifest.json", "sw.js", "neutralino.js"];
const resourceDirectories = ["src", "assets", "maps"];

fs.mkdirSync(resourcesDirectory, { recursive: true });
fs.rmSync(path.join(resourcesDirectory, "game.js"), { force: true });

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

for (const directory of resourceDirectories) {
  const source = path.join(projectRoot, directory);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing game directory: ${directory}`);
  }
  const destination = path.join(resourcesDirectory, directory);
  fs.rmSync(destination, { recursive: true, force: true });
  copyDirectory(source, destination);
}
