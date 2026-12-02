// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, paused
// and game over.
//
// ?seed=N fixes the run's pattern. ?shot=cover|night|title|over (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
var STEP = 1 / 60;
var MAX_FRAME = 0.25;

var params = new URLSearchParams(window.location.search);
var shot = params.get("shot");
var seedParam = Number.parseInt(params.get("seed") || "", 10);
var seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

var canvas = document.getElementById("game");
var status = document.getElementById("status");
var cfg = LUMEN_CONFIG;
var world = createWorld(createRandom(seed), cfg);
var renderer = createRenderer(canvas);
var hud = createHud(cfg);
var input = createInput(canvas);
var audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(cfg.BEST_KEY) || "0", 10) || 0;
  } catch (e) {
    return 0;
  }
}
function saveBest(value) {
  try { window.localStorage.setItem(cfg.BEST_KEY, String(value)); } catch (e) { /* private windows: best lasts this visit only */ }
}

function runShot(name) {
  var staged = stageShot(name, world, cfg);
  renderer.applyMood(staged.mood);
  var state = world.state;
  state.best = Math.max(state.best, readBest());
  if (staged.screen === SCREEN_TITLE) hud.showTitle(state.best);
  else if (staged.screen === SCREEN_OVER) hud.showGameOver(state);
  else hud.hideCenter();
  hud.update(state, staged.screen, 0);
  // Let the HUD banner show even though update() consumes it once: re-arm it.
  if (name === "cover") { state.banner = "NEAR MISS  +100"; state.bannerSmall = "RISK PAYS — COMBO x4"; hud.update(state, staged.screen, 0); }
  var painted = 0;
  function paint() {
    renderer.draw(state, staged.screen, 1200);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  var screen = SCREEN_TITLE;
  var best = readBest();
  world.reset(best);
  var accumulator = 0;
  var last = performance.now();

  function announce(message) { status.textContent = message; }

  function startGame() {
    audio.unlock();
    world.reset(best);
    screen = SCREEN_PLAY;
    hud.hideCenter();
    announce("Playing. " + cfg.LIVES + " lives. Wave 1, Dusk Channel.");
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    audio.gameOver();
    hud.showGameOver(world.state);
    announce("Game over. Final score " + world.state.score + ". Best " + best + ".");
  }

  function handleActions() {
    var actions = input.takeActions();
    if (actions & 4) { var m = audio.toggleMute(); announce(m ? "Sound off." : "Sound on."); }
    if (actions & 1 && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & 2 && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      hud.showPaused(world.state.score, world.state.wave);
      announce("Paused.");
    } else if (actions & (2 | 1) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      hud.hideCenter();
      announce("Playing.");
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) return;
    var events = world.step(STEP, input.direction(), input.mouseTarget());
    if (events & 1) { audio.pickup(world.state.combo); renderer.burst(world.state.skiffX, -1, 0xffe066, 10); }
    if (events & 2) { audio.nearMiss(); renderer.burst(world.state.skiffX, -2, 0xffb02e, 14); }
    if (events & 4) { audio.hit(); hud.flashRed(); renderer.burst(world.state.skiffX, 0, 0xff5d7a, 22); }
    if (events & 16) audio.waveClear();
    if (events & 8) endGame();
    else if (events & 4) announce(world.state.lives === 1 ? "Hit. 1 life left." : "Hit. " + world.state.lives + " lives left.");
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    hud.update(world.state, screen, Math.min((now - last) / 1000, MAX_FRAME));
    renderer.draw(world.state, screen, now);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      hud.showPaused(world.state.score, world.state.wave);
      announce("Paused.");
    }
  });

  hud.showTitle(best);
  announce("Lumen Tide. Press Space or click to start.");
  requestAnimationFrame(frame);
}

try {
  if (shot) runShot(shot);
  else runGame();
} catch (err) {
  window.__bootError = String(err && err.message || err);
  status.textContent = "Error: " + window.__bootError;
}
