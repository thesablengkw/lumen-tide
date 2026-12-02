// LUMEN TIDE — constants: lanes, speeds, waves, scoring, colours, HUD text.
// One rule in ten seconds: steer, collect orbs, dodge mines. Risk pays.
var LUMEN_CONFIG = {
  BEST_KEY: "lumen-tide-best",
  LANES: [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5],
  LANE_HALF: 9.5,
  SKIFF_Z: 0,
  SPAWN_Z: -95,
  DESPAWN_Z: 10,
  BASE_SPEED: 26,
  SPEED_PER_WAVE: 2.2,
  MAX_SPEED: 52,
  LIVES: 3,
  ORB_SCORE: 10,
  NEAR_MISS_SCORE: 25,
  WAVE_CLEAR_SCORE: 500,
  MAX_COMBO: 8,
  WAVE_LENGTH: 26,
  WAVE_NAMES: ["DUSK CHANNEL", "TIDE MARKET", "LANTERN ROOST", "STORM SURGE", "NEON REEF", "MERIDIAN DEEP", "KALAPARA STRAIT", "BLACKWATER RUN"],
  HARBOUR_SIGNS: ["MERIDIAN HOTEL", "KELAPA PIER", "TIDE MARKET", "LANTERN ROOST", "SALTWIND DOCK", "CORAL INN", "HARBOUR LIGHT", "FISHER'S ROW"],
  SKIFF_NAME: "MSV Lumen",
  COLOURS: {
    skyDuskTop: 0x2b1e63, skyDuskHorizon: 0xff9a3c, seaDusk: 0x14324e,
    skyNightTop: 0x050914, skyNightHorizon: 0x1d2f57, seaNight: 0x081426,
    orb: 0xffe066, orbCore: 0xfff6b0, mine: 0x2a2f3a, mineSpike: 0x8a93a6,
    skiffHull: 0x1f6f8b, skiffTrim: 0xffb02e, skiffCanopy: 0x9fd8ff
  }
};
