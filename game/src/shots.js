// Staged deterministic shots: fixed seed, wave, score, lives, combo and entity
// placement — believable mid-run states with consistent numbers across the sheet.
// ?shot=cover|night|title|over (&seed=N). Sets window.__shotReady after 2 frames.
function stageShot(name, world, cfg) {
  var rng = createRandom(20261202);
  var s = world.state;
  var i, lane;
  if (name === "cover") {
    s.score = 4820; s.best = 9820; s.lives = 3; s.wave = 3; s.combo = 4;
    s.riskBanked = 375; s.orbsCollected = 41; s.nearMisses = 5; s.hits = 0;
    s.skiffX = -1.5; s.skiffVX = 2.2; s.waveProgress = 0.62; s.speed = 30.4;
    s.threatText = "MINE FIELD — NEXT GAP 12m"; s.threatGap = 12;
    s.banner = "NEAR MISS  +100"; s.bannerSmall = "RISK PAYS — COMBO x4";
    s.orbs = [];
    for (i = 0; i < 5; i++) s.orbs.push({ x: -1.5 + (i % 2) * 1.2, z: -14 - i * 6, taken: false });
    s.mines = [];
    var wall = [-7.5, -4.5, 4.5, 7.5];
    for (i = 0; i < wall.length; i++) s.mines.push({ x: wall[i], z: -20 - (i % 2) * 4, passed: false, near: false });
    s.mines.push({ x: 1.5, z: -40, passed: false, near: false });
    s.mines.push({ x: -4.5, z: -46, passed: false, near: false });
    s.mines.push({ x: 7.5, z: -52, passed: false, near: false });
    return { screen: SCREEN_PLAY, mood: "dusk" };
  }
  if (name === "night") {
    s.score = 9310; s.best = 9820; s.lives = 2; s.wave = 6; s.combo = 6;
    s.riskBanked = 950; s.orbsCollected = 78; s.nearMisses = 11; s.hits = 1;
    s.skiffX = 3.2; s.skiffVX = -1.4; s.waveProgress = 0.38; s.speed = 37;
    s.threatText = "MINE FIELD — NEXT GAP 6m"; s.threatGap = 6;
    s.banner = ""; s.bannerSmall = "";
    s.orbs = [];
    for (i = 0; i < 4; i++) s.orbs.push({ x: 4.5 - i * 0.8, z: -12 - i * 6, taken: false });
    s.mines = [];
    var lanes = cfg.LANES;
    for (i = 0; i < lanes.length; i++) {
      if (i === 4) continue;
      s.mines.push({ x: lanes[i], z: -19 - (i % 3) * 5, passed: false, near: false });
    }
    s.mines.push({ x: -1.5, z: -38, passed: false, near: false });
    s.mines.push({ x: 4.5, z: -44, passed: false, near: false });
    s.mines.push({ x: -7.5, z: -50, passed: false, near: false });
    s.mines.push({ x: 1.5, z: -56, passed: false, near: false });
    return { screen: SCREEN_PLAY, mood: "night" };
  }
  if (name === "over") {
    s.score = 12450; s.best = 9820; s.lives = 0; s.wave = 8; s.combo = 1;
    s.riskBanked = 1425; s.orbsCollected = 103; s.nearMisses = 19; s.hits = 3;
    s.skiffX = 0; s.skiffVX = 0; s.waveProgress = 0.81; s.speed = 0;
    s.threatText = "CHANNEL CLEAR — ORBS AHEAD"; s.threatGap = 12;
    s.banner = ""; s.bannerSmall = "";
    s.orbs = [{ x: -4.5, z: -30, taken: false }, { x: 1.5, z: -44, taken: false }];
    s.mines = [{ x: -1.5, z: -22, passed: false, near: false }, { x: 4.5, z: -38, passed: false, near: false }];
    s.over = true;
    return { screen: SCREEN_OVER, mood: "dusk" };
  }
  // title (default)
  s.score = 0; s.best = 9820; s.lives = 3; s.wave = 1; s.combo = 1;
  s.riskBanked = 0; s.orbsCollected = 0; s.nearMisses = 0; s.hits = 0;
  s.skiffX = 0; s.skiffVX = 0; s.waveProgress = 0; s.speed = 0;
  s.threatText = "CHANNEL CLEAR — ORBS AHEAD"; s.threatGap = 12;
  s.banner = ""; s.bannerSmall = "";
  s.orbs = [];
  for (i = 0; i < 4; i++) s.orbs.push({ x: -6 + i * 4, z: -20 - i * 8, taken: false });
  s.mines = [{ x: -7.5, z: -48, passed: false, near: false }, { x: 7.5, z: -56, passed: false, near: false }];
  return { screen: SCREEN_TITLE, mood: "dusk" };
}
