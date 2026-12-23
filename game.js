"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GameState = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
});

const MenuScreen = Object.freeze({
  MAIN: "MAIN",
  INSTRUCTIONS: "INSTRUCTIONS",
  SETTINGS: "SETTINGS",
  CREDITS: "CREDITS",
});

// ============================================================================
// Subterranean Fungal Environment (Caves, Mushrooms, Lighting, Particles)
// ============================================================================
class FungalBackground {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.spores = [];
    this.hyphae = [];
    this.stalactites = [];
    this.stalagmites = [];
    this.mushrooms = [];
    this.vines = [];

    this.initCaveStructures();
    this.initMushrooms();
    this.initVines();
    this.initSpores(70);
    this.initHyphae(14);
  }

  initCaveStructures() {
    // Ceiling stalactites
    this.stalactites = [];
    for (let x = 20; x < this.width; x += 55 + Math.random() * 45) {
      this.stalactites.push({
        x,
        width: 18 + Math.random() * 28,
        height: 35 + Math.random() * 75,
      });
    }

    // Floor stalagmites / rock mounds
    this.stalagmites = [];
    for (let x = 10; x < this.width; x += 65 + Math.random() * 55) {
      this.stalagmites.push({
        x,
        width: 30 + Math.random() * 50,
        height: 25 + Math.random() * 55,
      });
    }
  }

  initMushrooms() {
    this.mushrooms = [
      { x: 95, y: this.height - 28, scale: 1.15, hue: 172, phase: 0.2, tilt: -0.08 },
      { x: 145, y: this.height - 22, scale: 0.65, hue: 185, phase: 1.4, tilt: 0.1 },
      { x: 245, y: this.height - 18, scale: 0.5, hue: 42, phase: 2.1, tilt: -0.05 },
      { x: 585, y: this.height - 24, scale: 0.75, hue: 168, phase: 0.9, tilt: -0.1 },
      { x: 675, y: this.height - 30, scale: 1.25, hue: 176, phase: 2.8, tilt: 0.06 },
      { x: 735, y: this.height - 20, scale: 0.55, hue: 45, phase: 1.7, tilt: 0.12 },
    ];
  }

  initVines() {
    this.vines = [];
    for (let i = 0; i < 9; i++) {
      this.vines.push({
        x: 55 + i * 88 + (Math.random() - 0.5) * 30,
        length: 55 + Math.random() * 85,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.3 ? 170 : 44,
      });
    }
  }

  initSpores(count) {
    this.spores = [];
    for (let i = 0; i < count; i++) {
      this.spores.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 18,
        radius: 1.1 + Math.random() * 2.7,
        alpha: 0.2 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.35 ? 165 + Math.random() * 25 : 42 + Math.random() * 15,
      });
    }
  }

  initHyphae(count) {
    this.hyphae = [];
    for (let i = 0; i < count; i++) {
      const startX = (i / (count - 1)) * this.width + (Math.random() - 0.5) * 60;
      const points = [{ x: startX, y: this.height + 10 }];
      let cx = startX;
      let cy = this.height + 10;
      const segments = 7 + Math.floor(Math.random() * 5);
      for (let s = 0; s < segments; s++) {
        cx += (Math.random() - 0.5) * 70;
        cy -= 45 + Math.random() * 45;
        points.push({ x: cx, y: cy });
      }
      this.hyphae.push({
        points,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.7,
        width: 1 + Math.random() * 1.5,
      });
    }
  }

  update(dt, density = 1) {
    this.time += dt;
    const activeCount = Math.floor(this.spores.length * density);
    for (let i = 0; i < activeCount; i++) {
      const s = this.spores[i];
      s.x += s.vx * dt + Math.sin(this.time * 1.2 + s.phase) * 6 * dt;
      s.y += s.vy * dt;
      if (s.y < -10) {
        s.y = this.height + 10;
        s.x = Math.random() * this.width;
      }
      if (s.x < -10) s.x = this.width + 10;
      if (s.x > this.width + 10) s.x = -10;
    }
  }

  render(ctx, density = 1) {
    // 1. Deep subterranean gradient
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.35,
      40,
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.75
    );
    bgGrad.addColorStop(0, "#102a2e");
    bgGrad.addColorStop(0.55, "#0b1721");
    bgGrad.addColorStop(1, "#060b12");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Atmospheric mist & volumetric light shafts
    this.renderAtmosphericLighting(ctx);

    // 3. Subtle sextant/compass arcs in background
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.32);
    ctx.strokeStyle = "rgba(94, 234, 212, 0.06)";
    ctx.lineWidth = 1;
    for (const r of [140, 210, 290]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Pulsing hyphal tendrils
    ctx.save();
    for (const h of this.hyphae) {
      const pulse = 0.08 + 0.07 * Math.sin(this.time * h.speed + h.phase);
      ctx.strokeStyle = `rgba(45, 212, 191, ${pulse})`;
      ctx.lineWidth = h.width;
      ctx.beginPath();
      ctx.moveTo(h.points[0].x, h.points[0].y);
      for (let i = 1; i < h.points.length; i++) {
        const sway = Math.sin(this.time * h.speed + i * 0.6 + h.phase) * 4;
        ctx.lineTo(h.points[i].x + sway, h.points[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 5. Cave structures (stalactites, stalagmites, floor)
    this.renderCaveStructures(ctx);

    // 6. Glowing fungal decorations (hanging spore-vines)
    this.renderVines(ctx);

    // 7. Mushroom formations
    for (const m of this.mushrooms) {
      this.renderMushroom(ctx, m);
    }

    // 8. Animated floating particles (spores)
    const activeCount = Math.floor(this.spores.length * density);
    ctx.save();
    for (let i = 0; i < activeCount; i++) {
      const s = this.spores[i];
      const twinkle = 0.55 + 0.45 * Math.sin(this.time * 2.2 + s.phase);
      const a = s.alpha * twinkle;

      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 4);
      glow.addColorStop(0, `hsla(${s.hue}, 85%, 70%, ${a})`);
      glow.addColorStop(1, `hsla(${s.hue}, 85%, 50%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `hsla(${s.hue}, 95%, 85%, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderAtmosphericLighting(ctx) {
    ctx.save();
    // Soft diagonal light shafts from upper cavern fissures
    const shafts = [
      { x: 160, w: 120, alpha: 0.045 },
      { x: 420, w: 180, alpha: 0.035 },
      { x: 650, w: 110, alpha: 0.04 },
    ];
    for (const s of shafts) {
      const grad = ctx.createLinearGradient(s.x, 0, s.x + 80, this.height * 0.85);
      grad.addColorStop(0, `rgba(94, 234, 212, ${s.alpha})`);
      grad.addColorStop(1, "rgba(94, 234, 212, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(s.x, 0);
      ctx.lineTo(s.x + s.w, 0);
      ctx.lineTo(s.x + s.w + 130, this.height);
      ctx.lineTo(s.x + 50, this.height);
      ctx.closePath();
      ctx.fill();
    }

    // Low-lying bioluminescent mist near cavern floor
    const mist = ctx.createLinearGradient(0, this.height - 130, 0, this.height);
    mist.addColorStop(0, "rgba(16, 185, 129, 0)");
    mist.addColorStop(1, "rgba(20, 184, 166, 0.12)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, this.height - 130, this.width, 130);
    ctx.restore();
  }

  renderCaveStructures(ctx) {
    ctx.save();
    ctx.fillStyle = "#070d14";

    // Ceiling rock & stalactites
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.width, 0);
    ctx.lineTo(this.width, 18);
    for (let i = this.stalactites.length - 1; i >= 0; i--) {
      const st = this.stalactites[i];
      ctx.lineTo(st.x + st.width * 0.5, 14);
      ctx.lineTo(st.x, 14 + st.height);
      ctx.lineTo(st.x - st.width * 0.5, 14);
    }
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();

    // Floor rock & stalagmites
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, this.height - 22);
    for (const sm of this.stalagmites) {
      ctx.lineTo(sm.x - sm.width * 0.5, this.height - 18);
      ctx.lineTo(sm.x, this.height - 18 - sm.height);
      ctx.lineTo(sm.x + sm.width * 0.5, this.height - 18);
    }
    ctx.lineTo(this.width, this.height - 22);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  renderVines(ctx) {
    ctx.save();
    for (const v of this.vines) {
      const sway = Math.sin(this.time * 1.1 + v.phase) * 6;
      ctx.strokeStyle = "rgba(45, 212, 191, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(v.x, 12);
      ctx.quadraticCurveTo(v.x + sway * 0.5, 12 + v.length * 0.5, v.x + sway, 12 + v.length);
      ctx.stroke();

      // Glowing bulb at vine tip
      const pulse = 0.6 + 0.4 * Math.sin(this.time * 2.5 + v.phase);
      ctx.fillStyle = `hsla(${v.hue}, 90%, 72%, ${pulse})`;
      ctx.beginPath();
      ctx.arc(v.x + sway, 12 + v.length, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderMushroom(ctx, m) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.scale(m.scale, m.scale);
    ctx.rotate(m.tilt);

    const pulse = 0.75 + 0.25 * Math.sin(this.time * 1.8 + m.phase);

    // Stem
    ctx.strokeStyle = "#1e3a3a";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -24, 0, -48);
    ctx.stroke();

    // Cap glow
    const capGlow = ctx.createRadialGradient(0, -52, 4, 0, -52, 48);
    capGlow.addColorStop(0, `hsla(${m.hue}, 90%, 65%, ${0.35 * pulse})`);
    capGlow.addColorStop(1, `hsla(${m.hue}, 90%, 50%, 0)`);
    ctx.fillStyle = capGlow;
    ctx.beginPath();
    ctx.arc(0, -52, 48, 0, Math.PI * 2);
    ctx.fill();

    // Mushroom cap
    ctx.fillStyle = `hsla(${m.hue}, 75%, 42%, 0.92)`;
    ctx.beginPath();
    ctx.ellipse(0, -48, 28, 14, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing spots on cap
    ctx.fillStyle = `hsla(${m.hue}, 95%, 80%, ${0.85 * pulse})`;
    for (const [sx, sy, sr] of [
      [-12, -53, 2.4],
      [2, -57, 3.0],
      [14, -52, 2.0],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// ============================================================================
// Game & Menu State Management
// ============================================================================
const fungalBg = new FungalBackground(canvas.width, canvas.height);

const game = {
  state: GameState.MENU,
  menuScreen: MenuScreen.MAIN,
  targetMenuScreen: null,
  transitionAlpha: 1,
  transitionDir: 0, // -1 = fading out, 1 = fading in, 0 = idle
  transitionCallback: null,

  width: canvas.width,
  height: canvas.height,
  lastTime: 0,
  elapsedTime: 0,
  keys: new Set(),

  selectedIndex: 0,
  hoveredIndex: -1,
  menuButtons: [],

  settings: {
    soundEnabled: true,
    sporeDensity: 1.0, // 0.5 = Low, 1.0 = High
    screenShake: true,
  },

  mainMenuItems: [
    { label: "Play", action: () => game.transitionToState(GameState.PLAYING, () => game.reset()) },
    { label: "Instructions", action: () => game.transitionToMenu(MenuScreen.INSTRUCTIONS) },
    { label: "Settings", action: () => game.transitionToMenu(MenuScreen.SETTINGS) },
    { label: "Credits", action: () => game.transitionToMenu(MenuScreen.CREDITS) },
  ],

  setState(newState) {
    if (!Object.values(GameState).includes(newState)) {
      throw new Error(`Invalid game state: ${newState}`);
    }
    this.state = newState;
  },

  transitionToMenu(screen) {
    if (this.transitionDir !== 0 || this.menuScreen === screen) return;
    this.transitionDir = -1;
    this.transitionCallback = () => {
      this.menuScreen = screen;
      this.selectedIndex = 0;
      this.hoveredIndex = -1;
    };
  },

  transitionToState(newState, onSwitch) {
    if (this.transitionDir !== 0) return;
    this.transitionDir = -1;
    this.transitionCallback = () => {
      if (onSwitch) onSwitch();
      this.setState(newState);
    };
  },

  reset() {
    this.elapsedTime = 0;
  },

  update(dt) {
    fungalBg.update(dt, this.settings.sporeDensity);

    // Smooth menu/state fade transition
    if (this.transitionDir !== 0) {
      const speed = 4.5;
      this.transitionAlpha += this.transitionDir * speed * dt;
      if (this.transitionDir === -1 && this.transitionAlpha <= 0) {
        this.transitionAlpha = 0;
        if (this.transitionCallback) {
          this.transitionCallback();
          this.transitionCallback = null;
        }
        this.transitionDir = 1;
      } else if (this.transitionDir === 1 && this.transitionAlpha >= 1) {
        this.transitionAlpha = 1;
        this.transitionDir = 0;
      }
    }

    if (this.state === GameState.PLAYING) {
      this.elapsedTime += dt;
    }
  },

  render() {
    ctx.clearRect(0, 0, this.width, this.height);
    fungalBg.render(ctx, this.settings.sporeDensity);

    ctx.save();
    ctx.globalAlpha = this.transitionAlpha;

    switch (this.state) {
      case GameState.MENU:
        this.renderMenu();
        break;
      case GameState.PLAYING:
        this.renderPlaying();
        break;
      case GameState.PAUSED:
        this.renderPlaying();
        this.renderOverlay("Paused", "Press P or Escape to Resume • M for Menu");
        break;
      case GameState.GAME_OVER:
        this.renderOverlay("Game Over", "Press R to Restart • M for Menu");
        break;
    }

    ctx.restore();
  },

  renderMenu() {
    this.menuButtons = [];

    if (this.menuScreen === MenuScreen.MAIN) {
      this.renderMainMenu();
    } else if (this.menuScreen === MenuScreen.INSTRUCTIONS) {
      this.renderPanel(
        "INSTRUCTIONS",
        [
          "Navigate the subterranean fungal labyrinth using your sextant.",
          "• WASD / Arrow Keys — Move & steer",
          "• Space — Pulse bioluminescent scan",
          "• P / Escape — Pause expedition",
          "Follow the spore currents and chart all mycelial nodes.",
        ],
        "Press Esc or click Back to return"
      );
    } else if (this.menuScreen === MenuScreen.SETTINGS) {
      this.renderSettingsPanel();
    } else if (this.menuScreen === MenuScreen.CREDITS) {
      this.renderPanel(
        "CREDITS",
        [
          "MYCELIUM SEXTANT",
          "Design & Programming — Sample2 Studio",
          "Atmospheric Engine — HTML5 Canvas 2D",
          "Special Thanks — To all subterranean explorers",
        ],
        "Press Esc or click Back to return"
      );
    }
  },

  renderMainMenu() {
    const cx = this.width / 2;

    // Title
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "rgba(45, 212, 191, 0.55)";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#e2f8f5";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("MYCELIUM SEXTANT", cx, 138);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("CHART THE BIOLUMINESCENT DEPTHS", cx, 178);
    ctx.restore();

    // Menu Buttons
    const btnWidth = 260;
    const btnHeight = 48;
    const startY = 248;
    const gap = 16;

    this.mainMenuItems.forEach((item, index) => {
      const x = cx - btnWidth / 2;
      const y = startY + index * (btnHeight + gap);
      const isSelected = index === this.selectedIndex || index === this.hoveredIndex;

      this.menuButtons.push({ x, y, width: btnWidth, height: btnHeight, index, action: item.action });

      ctx.save();
      ctx.fillStyle = isSelected ? "rgba(20, 184, 166, 0.22)" : "rgba(15, 23, 42, 0.65)";
      ctx.strokeStyle = isSelected ? "#5eead4" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = isSelected ? 2 : 1;

      this.roundRect(ctx, x, y, btnWidth, btnHeight, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelected ? "#f0fdfa" : "#cbd5e1";
      ctx.font = isSelected ? "600 19px system-ui, sans-serif" : "500 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.label, cx, y + btnHeight / 2);
      ctx.restore();
    });

    // Footer hint
    ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
    ctx.font = "13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Use ↑/↓ & Enter, or click to select", cx, this.height - 32);
  },

  renderPanel(title, lines, footer) {
    const cx = this.width / 2;
    const panelW = 560;
    const panelH = 340;
    const px = cx - panelW / 2;
    const py = 110;

    ctx.save();
    ctx.fillStyle = "rgba(10, 18, 30, 0.82)";
    ctx.strokeStyle = "rgba(94, 234, 212, 0.35)";
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, px, py, panelW, panelH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5eead4";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(title, cx, py + 48);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "16px system-ui, sans-serif";
    lines.forEach((line, i) => {
      ctx.fillText(line, cx, py + 108 + i * 36);
    });

    this.renderBackButton(cx, py + panelH - 42);

    ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(footer, cx, this.height - 32);
    ctx.restore();
  },

  renderSettingsPanel() {
    const cx = this.width / 2;
    const panelW = 520;
    const panelH = 340;
    const px = cx - panelW / 2;
    const py = 110;

    ctx.save();
    ctx.fillStyle = "rgba(10, 18, 30, 0.82)";
    ctx.strokeStyle = "rgba(94, 234, 212, 0.35)";
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, px, py, panelW, panelH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5eead4";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SETTINGS", cx, py + 48);

    const options = [
      {
        label: `Audio: ${this.settings.soundEnabled ? "ON" : "OFF"}`,
        action: () => {
          this.settings.soundEnabled = !this.settings.soundEnabled;
        },
      },
      {
        label: `Spore Density: ${this.settings.sporeDensity === 1 ? "HIGH" : "LOW"}`,
        action: () => {
          this.settings.sporeDensity = this.settings.sporeDensity === 1 ? 0.5 : 1.0;
        },
      },
      {
        label: `Screen Shake: ${this.settings.screenShake ? "ON" : "OFF"}`,
        action: () => {
          this.settings.screenShake = !this.settings.screenShake;
        },
      },
    ];

    options.forEach((opt, i) => {
      const bw = 280;
      const bh = 42;
      const bx = cx - bw / 2;
      const by = py + 92 + i * 56;
      const isHovered = this.hoveredIndex === i;

      this.menuButtons.push({ x: bx, y: by, width: bw, height: bh, index: i, action: opt.action });

      ctx.fillStyle = isHovered ? "rgba(20, 184, 166, 0.22)" : "rgba(15, 23, 42, 0.7)";
      ctx.strokeStyle = isHovered ? "#5eead4" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 16px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(opt.label, cx, by + bh / 2);
    });

    this.renderBackButton(cx, py + panelH - 42);
    ctx.restore();
  },

  renderBackButton(cx, cy) {
    const bw = 140;
    const bh = 38;
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const idx = this.menuButtons.length;
    const isHovered = this.hoveredIndex === idx;

    this.menuButtons.push({
      x: bx,
      y: by,
      width: bw,
      height: bh,
      index: idx,
      action: () => this.transitionToMenu(MenuScreen.MAIN),
    });

    ctx.fillStyle = isHovered ? "rgba(20, 184, 166, 0.25)" : "rgba(30, 41, 59, 0.85)";
    ctx.strokeStyle = isHovered ? "#5eead4" : "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "500 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Back", cx, cy);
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
    ctx.fillStyle = "rgba(6, 11, 18, 0.72)";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, this.width / 2, this.height / 2 - 20);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText(subtitle, this.width / 2, this.height / 2 + 24);
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
};

// ============================================================================
// Input Handling (Keyboard + Mouse)
// ============================================================================
function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("mousemove", (event) => {
  if (game.state !== GameState.MENU) {
    canvas.style.cursor = "default";
    return;
  }
  const { x, y } = getCanvasCoords(event);
  let found = -1;
  for (const btn of game.menuButtons) {
    if (x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height) {
      found = btn.index;
      break;
    }
  }
  game.hoveredIndex = found;
  canvas.style.cursor = found !== -1 ? "pointer" : "default";
});

canvas.addEventListener("click", (event) => {
  if (game.state !== GameState.MENU || game.transitionDir !== 0) return;
  const { x, y } = getCanvasCoords(event);
  for (const btn of game.menuButtons) {
    if (x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height) {
      btn.action();
      break;
    }
  }
});

function handleKeyDown(event) {
  game.keys.add(event.code);

  if (game.state === GameState.MENU) {
    if (game.menuScreen === MenuScreen.MAIN) {
      if (event.code === "ArrowUp" || event.code === "KeyW") {
        game.selectedIndex =
          (game.selectedIndex - 1 + game.mainMenuItems.length) % game.mainMenuItems.length;
      } else if (event.code === "ArrowDown" || event.code === "KeyS") {
        game.selectedIndex = (game.selectedIndex + 1) % game.mainMenuItems.length;
      } else if (event.code === "Enter" || event.code === "Space") {
        game.mainMenuItems[game.selectedIndex].action();
      }
    } else if (event.code === "Escape" || event.code === "Backspace") {
      game.transitionToMenu(MenuScreen.MAIN);
    }
  } else if (game.state === GameState.PLAYING && (event.code === "KeyP" || event.code === "Escape")) {
    game.setState(GameState.PAUSED);
  } else if (game.state === GameState.PAUSED) {
    if (event.code === "KeyP" || event.code === "Escape") {
      game.setState(GameState.PLAYING);
    } else if (event.code === "KeyM") {
      game.transitionToState(GameState.MENU, () => {
        game.menuScreen = MenuScreen.MAIN;
      });
    }
  } else if (game.state === GameState.GAME_OVER) {
    if (event.code === "KeyR") {
      game.reset();
      game.setState(GameState.PLAYING);
    } else if (event.code === "KeyM") {
      game.transitionToState(GameState.MENU, () => {
        game.menuScreen = MenuScreen.MAIN;
      });
    }
  }
}

function handleKeyUp(event) {
  game.keys.delete(event.code);
}

function gameLoop(timestamp) {
  if (!game.lastTime) {
    game.lastTime = timestamp;
  }

  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  game.update(dt);
  game.render();

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);

requestAnimationFrame(gameLoop);
