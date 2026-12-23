"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GameState = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
});

const game = {
  state: GameState.MENU,
  width: canvas.width,
  height: canvas.height,
  lastTime: 0,
  elapsedTime: 0,
  keys: new Set(),

  setState(newState) {
    if (!Object.values(GameState).includes(newState)) {
      throw new Error(`Invalid game state: ${newState}`);
    }
    this.state = newState;
  },

  reset() {
    this.elapsedTime = 0;
  },

  update(dt) {
    switch (this.state) {
      case GameState.MENU:
        break;
      case GameState.PLAYING:
        this.elapsedTime += dt;
        break;
      case GameState.PAUSED:
        break;
      case GameState.GAME_OVER:
        break;
    }
  },

  render() {
    ctx.clearRect(0, 0, this.width, this.height);

    switch (this.state) {
      case GameState.MENU:
        this.renderOverlay("HTML5 Canvas Game", "Press Enter or Space to Start");
        break;
      case GameState.PLAYING:
        this.renderPlaying();
        break;
      case GameState.PAUSED:
        this.renderPlaying();
        this.renderOverlay("Paused", "Press P or Escape to Resume");
        break;
      case GameState.GAME_OVER:
        this.renderOverlay("Game Over", "Press R to Restart");
        break;
    }
  },

  renderPlaying() {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`State: ${this.state}`, 20, 20);
    ctx.fillText(`Time: ${this.elapsedTime.toFixed(1)}s`, 20, 44);
    ctx.fillText("Press P / Esc to Pause", 20, 68);
  },

  renderOverlay(title, subtitle) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 36px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, this.width / 2, this.height / 2 - 20);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText(subtitle, this.width / 2, this.height / 2 + 24);
  },
};

function handleKeyDown(event) {
  game.keys.add(event.code);

  if (game.state === GameState.MENU && (event.code === "Enter" || event.code === "Space")) {
    game.reset();
    game.setState(GameState.PLAYING);
  } else if (game.state === GameState.PLAYING && (event.code === "KeyP" || event.code === "Escape")) {
    game.setState(GameState.PAUSED);
  } else if (game.state === GameState.PAUSED && (event.code === "KeyP" || event.code === "Escape")) {
    game.setState(GameState.PLAYING);
  } else if (game.state === GameState.GAME_OVER && event.code === "KeyR") {
    game.reset();
    game.setState(GameState.PLAYING);
  }
}

function handleKeyUp(event) {
  game.keys.delete(event.code);
}

function gameLoop(timestamp) {
  if (!game.lastTime) {
    game.lastTime = timestamp;
  }

  // Clamp delta time to 100ms to prevent large jumps when switching tabs
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  game.update(dt);
  game.render();

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);

requestAnimationFrame(gameLoop);
