// Input: keyboard + mouse steering, confirm/pause actions. Controls answer in
// the same frame they are pressed — feel criterion, no input lag by design.
var ACTION_CONFIRM = 1;
var ACTION_PAUSE = 2;
var ACTION_MUTE = 4;

function createInput(canvas) {
  var keys = {};
  var mouseX = null;
  var actions = 0;
  var steer = 0;

  function onKeyDown(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
    if (e.code === "Space" || e.code === "Enter") { actions |= ACTION_CONFIRM; e.preventDefault(); }
    if (e.code === "KeyP" || e.code === "Escape") actions |= ACTION_PAUSE;
    if (e.code === "KeyM") actions |= ACTION_MUTE;
  }
  function onKeyUp(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
  }
  function onMouseMove(e) {
    var r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
  }
  function onMouseDown() { actions |= ACTION_CONFIRM; }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mousedown", onMouseDown);

  return {
    // -1 left, +1 right, 0 none. Mouse steers toward the pointer when held still.
    direction: function () {
      steer = 0;
      if (keys.left) steer -= 1;
      if (keys.right) steer += 1;
      return steer;
    },
    mouseTarget: function () {
      if (mouseX === null) return null;
      return mouseX * 9.5;
    },
    takeActions: function () {
      var a = actions;
      actions = 0;
      return a;
    }
  };
}
