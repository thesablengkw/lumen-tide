// World: game state, spawning patterns, collisions, scoring that pays for risk.
// Patterns escalate in a readable way: walls with gaps, serpent lines, lure trails.
var EVENT_ORB = 1;
var EVENT_NEAR = 2;
var EVENT_HIT = 4;
var EVENT_OVER = 8;
var EVENT_WAVE = 16;

function createWorld(rng, cfg) {
  var state = freshState();
  var spawnTimer = 0.6;
  var waveTime = 0;

  function freshState() {
    return {
      score: 0, best: 0, lives: cfg.LIVES, wave: 1, combo: 1,
      riskBanked: 0, orbsCollected: 0, nearMisses: 0, hits: 0,
      skiffX: 0, skiffVX: 0, invuln: 0, shake: 0, over: false,
      speed: cfg.BASE_SPEED, waveProgress: 0, distance: 0,
      orbs: [], mines: [], banner: "", bannerSmall: "",
      threatGap: 12, threatText: "MINE FIELD — NEXT GAP 12m"
    };
  }

  function reset(best) {
    state = freshState();
    state.best = best || 0;
    spawnTimer = 0.6;
    waveTime = 0;
    return state;
  }

  function speedForWave(w) {
    return Math.min(cfg.BASE_SPEED + (w - 1) * cfg.SPEED_PER_WAVE, cfg.MAX_SPEED);
  }

  function spawnPattern() {
    var roll = rng();
    var z = cfg.SPAWN_Z;
    var lanes = cfg.LANES.slice();
    if (roll < 0.42) {
      // Wall with a gap: mines across most lanes, orbs thread the gap.
      var gap = Math.floor(rng() * lanes.length);
      var gap2 = (gap + 1 + Math.floor(rng() * 2)) % lanes.length;
      for (var i = 0; i < lanes.length; i++) {
        if (i === gap || i === gap2) continue;
        state.mines.push({ x: lanes[i], z: z - rng() * 4, passed: false, near: false });
      }
      for (var k = 0; k < 3; k++) state.orbs.push({ x: lanes[gap], z: z - 6 - k * 5, taken: false });
    } else if (roll < 0.72) {
      // Serpent line: mines stepping across lanes, orb trail on the safe side.
      var start = Math.floor(rng() * 3);
      var dir = rng() < 0.5 ? 1 : -1;
      for (var j = 0; j < 4; j++) {
        var li = Math.max(0, Math.min(lanes.length - 1, start + dir * j));
        state.mines.push({ x: lanes[li], z: z - j * 6, passed: false, near: false });
      }
      var safe = lanes[Math.max(0, Math.min(lanes.length - 1, start - dir * 2))];
      for (var m = 0; m < 3; m++) state.orbs.push({ x: safe, z: z - 4 - m * 5, taken: false });
    } else {
      // Lure trail: orbs curve past a lone mine — risk pays.
      var lx = lanes[Math.floor(rng() * lanes.length)];
      state.mines.push({ x: lx, z: z - 12, passed: false, near: false });
      var curve = lx > 0 ? -1 : 1;
      for (var n = 0; n < 4; n++) state.orbs.push({ x: lx + curve * (1.6 + n * 1.1), z: z - n * 5, taken: false });
    }
  }

  function step(dt, steer, mouseTarget) {
    if (state.over) return 0;
    var events = 0;
    state.speed = speedForWave(state.wave);
    // Steering: keyboard accel + mouse target lerp, same-frame response.
    var accel = steer * 34;
    state.skiffVX += accel * dt;
    state.skiffVX *= Math.pow(0.12, dt);
    state.skiffX += state.skiffVX * dt;
    if (mouseTarget !== null && steer === 0) {
      state.skiffX += (mouseTarget - state.skiffX) * Math.min(1, dt * 7);
      state.skiffVX = 0;
    }
    if (state.skiffX > cfg.LANE_HALF) { state.skiffX = cfg.LANE_HALF; state.skiffVX = 0; }
    if (state.skiffX < -cfg.LANE_HALF) { state.skiffX = -cfg.LANE_HALF; state.skiffVX = 0; }
    if (state.invuln > 0) state.invuln -= dt;
    if (state.shake > 0) state.shake -= dt;

    waveTime += dt;
    state.waveProgress = Math.min(1, waveTime / cfg.WAVE_LENGTH);
    state.distance += state.speed * dt;
    if (waveTime >= cfg.WAVE_LENGTH) {
      waveTime = 0;
      state.wave += 1;
      state.score += cfg.WAVE_CLEAR_SCORE;
      state.banner = "WAVE CLEAR  +" + cfg.WAVE_CLEAR_SCORE;
      state.bannerSmall = cfg.WAVE_NAMES[(state.wave - 1) % cfg.WAVE_NAMES.length] + " — SPEED UP";
      events |= EVENT_WAVE;
    }

    spawnTimer -= dt;
    var interval = Math.max(0.42, 1.05 - state.wave * 0.07);
    if (spawnTimer <= 0) { spawnPattern(); spawnTimer = interval; }

    var dz = state.speed * dt;
    var i, o, mn;
    // Orbs drift toward the camera; collect on contact.
    for (i = state.orbs.length - 1; i >= 0; i--) {
      o = state.orbs[i];
      o.z += dz;
      if (o.z > cfg.DESPAWN_Z) { state.orbs.splice(i, 1); continue; }
      if (!o.taken && Math.abs(o.z) < 1.9 && Math.abs(o.x - state.skiffX) < 1.9) {
        o.taken = true;
        state.orbs.splice(i, 1);
        state.orbsCollected += 1;
        var gain = cfg.ORB_SCORE * state.combo;
        state.score += gain;
        state.combo = Math.min(cfg.MAX_COMBO, state.combo + 1);
        events |= EVENT_ORB;
      }
    }
    // Mines: hit costs a hull and resets the combo; a close pass banks risk.
    var nearest = null;
    for (i = state.mines.length - 1; i >= 0; i--) {
      mn = state.mines[i];
      mn.z += dz;
      if (mn.z > cfg.DESPAWN_Z) { state.mines.splice(i, 1); continue; }
      if (mn.z < 0 && (nearest === null || mn.z > nearest)) nearest = mn.z;
      if (!mn.passed && mn.z > 2.2) {
        mn.passed = true;
        var dx = Math.abs(mn.x - state.skiffX);
        if (dx < 3.4 && dx > 1.6 && state.invuln <= 0) {
          state.nearMisses += 1;
          var bonus = cfg.NEAR_MISS_SCORE * state.combo;
          state.score += bonus;
          state.riskBanked += bonus;
          state.combo = Math.min(cfg.MAX_COMBO, state.combo + 1);
          state.banner = "NEAR MISS  +" + bonus;
          state.bannerSmall = "RISK PAYS — COMBO x" + state.combo;
          events |= EVENT_NEAR;
        }
      }
      if (Math.abs(mn.z) < 1.7 && Math.abs(mn.x - state.skiffX) < 1.6 && state.invuln <= 0) {
        state.mines.splice(i, 1);
        state.lives -= 1;
        state.hits += 1;
        state.combo = 1;
        state.invuln = 2;
        state.shake = 0.5;
        state.banner = state.lives > 0 ? "HULL HIT — " + state.lives + " LEFT" : "";
        state.bannerSmall = state.lives > 0 ? "MINE BUOY — WATCH THE GAP" : "";
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
        }
      }
    }
    if (nearest !== null) {
      var gapM = Math.max(2, Math.round((0 - nearest) * 0.6));
      state.threatGap = gapM;
      state.threatText = "MINE FIELD — NEXT GAP " + gapM + "m";
    } else {
      state.threatText = "CHANNEL CLEAR — ORBS AHEAD";
    }
    return events;
  }

  return { state: state, reset: reset, step: step, speedForWave: speedForWave };
}
