// Procedural WebAudio: pickup blip, near-miss whoosh, hit thud, wave fanfare.
// No audio assets, no network. Starts only after the first user input.
function createAudio() {
  var ctx = null;
  var muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function blip(freq, dur, type, vol) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  return {
    unlock: ensure,
    toggleMute: function () { muted = !muted; return muted; },
    pickup: function (combo) { blip(520 + combo * 60, 0.12, "sine", 0.14); },
    nearMiss: function () { blip(880, 0.18, "triangle", 0.12); blip(1320, 0.1, "sine", 0.08); },
    hit: function () { blip(90, 0.35, "sawtooth", 0.22); },
    waveClear: function () { blip(523, 0.14, "sine", 0.14); blip(659, 0.14, "sine", 0.14); blip(784, 0.22, "sine", 0.16); },
    gameOver: function () { blip(392, 0.25, "triangle", 0.14); blip(311, 0.3, "triangle", 0.14); blip(233, 0.5, "triangle", 0.14); }
  };
}
