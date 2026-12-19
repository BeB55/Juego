"use strict";

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000 || 0, 0.033);
  lastTime = time;
  if (state !== "paused" && !devConsoleOpen) backgroundTime += dt;
  if (!devConsoleOpen) update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const code = event.code;
  if (devConsoleEnabled && code === "F2") {
    event.preventDefault();
    if (!event.repeat) setDevConsoleOpen(!devConsoleOpen);
    return;
  }
  if (devConsoleOpen) {
    if (code === "Escape") {
      event.preventDefault();
      setDevConsoleOpen(false);
    } else if (event.target !== devConsoleInput) {
      event.preventDefault();
    }
    return;
  }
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
  if (state === "title" || state === "paused") {
    if (code === "ArrowUp" || code === "ArrowDown") {
      const controls = getVisibleMenuControls();
      if (controls.length > 0) {
        event.preventDefault();
        const currentIndex = controls.indexOf(document.activeElement);
        const step = code === "ArrowDown" ? 1 : -1;
        const nextIndex = currentIndex === -1
          ? 0
          : (currentIndex + step + controls.length) % controls.length;
        controls[nextIndex].focus();
        enableAudio();
        playTone(520, 620, 0.04, 0.018);
      }
      return;
    }
    if (mainMenu.contains(event.target)) {
      return;
    }
  }
  const startsGame = (
    state === "gameover" ||
    (state === "won" && winTimer <= 0)
  ) && (code === "Enter" || matchesControl("jump", code));
  if (startsGame) {
    event.preventDefault();
    enableAudio();
    if (state === "won") continueAfterVictory();
    else startGame(playersInMatch);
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
  } else if (action === "restart") {
    enableAudio();
    beginLevel(activeLevelIndex);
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
