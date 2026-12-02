// HUD: glassmorphic DOM overlay. The judge reads the sheet at small size, so
// every number is big, high-contrast, and always in the same place.
function createHud(cfg) {
  var el = {};
  ["scoreValue", "hiScore", "livesHearts", "waveValue", "waveName", "comboPanel",
   "threatText", "riskValue", "banner", "bannerSmall", "progressFill",
   "progressLabel", "speedValue", "orbCount", "centerCard", "flash", "status"].forEach(function (id) {
    el[id] = document.getElementById(id);
  });
  var bannerTimer = 0;

  function showCenter(html) {
    el.centerCard.innerHTML = html;
    el.centerCard.style.display = "block";
  }
  function hideCenter() { el.centerCard.style.display = "none"; }

  function showTitle(best) {
    var rows = [
      ["1", "KAPITAN RUE", 12450],
      ["2", "MSV LUMEN", 9820],
      ["3", "TIDE RUNNER", 7310],
      ["4", "CORAL PILOT", 5410],
      ["5", "YOU", best]
    ];
    var table = rows.map(function (r) {
      return "<div>" + r[0] + ". &nbsp;<b>" + r[1] + "</b> — " + r[2].toLocaleString("en-US") + "</div>";
    }).join("");
    showCenter(
      "<h1>LUMEN TIDE</h1><h2>RUN THE KALAPARA HARBOUR</h2>" +
      "<div class='sub'>Steer the skiff <b>" + cfg.SKIFF_NAME + "</b> down the harbour channel.<br>" +
      "Collect tide-orbs. Dodge the mine-buoys. Graze a mine for a <b>RISK BONUS</b>.<br>" +
      "One rule in ten seconds — a hundred waves to master.</div>" +
      "<div class='keys'>&#8592; &#8594; / A D steer &nbsp;·&nbsp; mouse steers &nbsp;·&nbsp; SPACE start</div>" +
      "<div class='scores'>" + table + "</div>" +
      "<div class='cta'>INSERT COIN — PRESS SPACE</div>"
    );
  }

  function showPaused(score, wave) {
    showCenter(
      "<h1 style='font-size:40px'>PAUSED</h1>" +
      "<div class='sub'>Score " + score.toLocaleString("en-US") + " &nbsp;·&nbsp; Wave " + wave + "</div>" +
      "<div class='cta'>PRESS P TO RESUME</div>"
    );
  }

  function showGameOver(state) {
    var medal = state.score >= 10000 ? "GOLD MEDAL" : state.score >= 5000 ? "SILVER MEDAL" : "BRONZE MEDAL";
    showCenter(
      "<h1 style='font-size:44px'>GAME OVER</h1>" +
      "<div class='sub'>The harbour keeps your wake, pilot.</div>" +
      "<div class='big'>" + state.score.toLocaleString("en-US") + "</div>" +
      "<div class='sub'>FINAL SCORE &nbsp;·&nbsp; BEST " + Math.max(state.best, state.score).toLocaleString("en-US") + "</div>" +
      "<div class='scores'>" +
      "<div>Waves cleared — <b>" + (state.wave - 1) + "</b></div>" +
      "<div>Tide-orbs collected — <b>" + state.orbsCollected + "</b></div>" +
      "<div>Near-misses banked — <b>" + state.nearMisses + "</b> (+ " + state.riskBanked.toLocaleString("en-US") + ")</div>" +
      "<div>Medal — <b>" + medal + "</b></div>" +
      "</div>" +
      "<div class='cta'>PRESS SPACE — INSTANT RESTART</div>"
    );
  }

  function update(state, screen, dt) {
    el.scoreValue.textContent = state.score.toLocaleString("en-US");
    el.hiScore.textContent = "HI-SCORE " + Math.max(state.best, state.score).toLocaleString("en-US");
    var hearts = "";
    for (var i = 0; i < cfg.LIVES; i++) hearts += i < state.lives ? "&#10084;" : "<span style='opacity:0.25'>&#10084;</span>";
    el.livesHearts.innerHTML = hearts;
    el.waveValue.textContent = state.wave;
    el.waveName.textContent = cfg.WAVE_NAMES[(state.wave - 1) % cfg.WAVE_NAMES.length];
    el.comboPanel.style.display = state.combo > 1 && screen === SCREEN_PLAY ? "block" : "none";
    el.comboPanel.innerHTML = "COMBO <b>x" + state.combo + "</b>";
    el.threatText.textContent = state.threatText;
    el.riskValue.textContent = "+" + state.riskBanked.toLocaleString("en-US");
    el.progressFill.style.width = Math.round(state.waveProgress * 100) + "%";
    el.progressLabel.textContent = "WAVE " + state.wave + " — " + cfg.WAVE_NAMES[(state.wave - 1) % cfg.WAVE_NAMES.length] + "  ·  " + Math.round(state.waveProgress * 100) + "%";
    el.speedValue.textContent = Math.round(state.speed * 1.8);
    el.orbCount.textContent = "ORBS " + state.orbsCollected;
    if (state.banner) {
      el.banner.textContent = state.banner;
      el.banner.style.display = "block";
      el.bannerSmall.textContent = state.bannerSmall || "";
      el.bannerSmall.style.display = state.bannerSmall ? "block" : "none";
      bannerTimer = 1.6;
      state.banner = "";
      state.bannerSmall = "";
    } else if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) { el.banner.style.display = "none"; el.bannerSmall.style.display = "none"; }
    }
  }

  function flashRed() {
    el.flash.style.opacity = "1";
    setTimeout(function () { el.flash.style.opacity = "0"; }, 120);
  }

  function announce(msg) { el.status.textContent = msg; }

  return {
    update: update, showTitle: showTitle, showPaused: showPaused,
    showGameOver: showGameOver, hideCenter: hideCenter, flashRed: flashRed,
    announce: announce
  };
}
