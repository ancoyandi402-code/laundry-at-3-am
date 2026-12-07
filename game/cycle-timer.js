/* cycle-timer.js — the clock on the wall and the pink in the drum.
   One tick every 250 ms moves time and pink; the HUD follows. */

/* How often the timer ticks, in milliseconds. */
const TICK_MS = 250;

/* The tick timer's handle, so the game can stop it. */
let cycleInterval = null;

/* Format seconds as M:SS for the timer chip. */
function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total - minutes * 60;
  return minutes + ':' + (rest < 10 ? '0' + rest : rest);
}

/* Paint the timer chip, the pink fill in Machine #3 and the cycle bar. */
function renderHud() {
  const timer = document.getElementById('timer-text');
  if (timer !== null) timer.textContent = 'CYCLE ' + formatClock(laundry.timeLeft);
  const fill = document.getElementById('pink-fill');
  if (fill !== null) {
    const windowTop = 165;
    const windowHeight = 90;
    const height = (laundry.pink / 100) * windowHeight;
    fill.setAttribute('y', String(windowTop + windowHeight - height));
    fill.setAttribute('height', String(height));
  }
  /* The pink drives the scene, not just the fill: the drum glows, the shirt
     tints pink with the water, and the pink pools on the wet floor. */
  const glow = document.getElementById('pink-glow');
  if (glow !== null) {
    const g = Math.min(0.85, Math.max(0, (laundry.pink - 10) / 40) * 0.85);
    glow.setAttribute('opacity', String(g));
  }
  const tint = document.getElementById('shirt-tint');
  if (tint !== null) {
    tint.setAttribute('opacity', String((laundry.pink / 100) * 0.7));
  }
  const reflection = document.getElementById('pink-reflection');
  if (reflection !== null) {
    reflection.setAttribute('opacity', String(Math.min(0.6, (laundry.pink / 100) * 1.2)));
  }
  const bar = document.getElementById('cycle-bar-fill');
  if (bar !== null) {
    bar.style.width = Math.max(0, (laundry.timeLeft / CYCLE_SECONDS) * 100) + '%';
  }
  const pinkLabel = document.getElementById('pink-label');
  if (pinkLabel !== null) {
    pinkLabel.textContent = 'PINK ' + Math.round(laundry.pink) + '%';
  }
}

/* One tick: time falls, pink moves, and the game can end here. */
function tickCycle() {
  if (laundry.frozen || laundry.gameOver) return;
  const step = TICK_MS / 1000;
  laundry.timeLeft -= step;
  if (laundry.sockInMachine && !laundry.podInMachine) {
    laundry.pink += PINK_RISE_PER_SECOND * step;
  } else if (laundry.podInMachine && laundry.pink > 0) {
    laundry.pink -= PINK_FALL_PER_SECOND * step;
  }
  if (laundry.pink < 0) laundry.pink = 0;
  if (laundry.pink > 100) laundry.pink = 100;
  renderHud();
  if (laundry.pink >= 100) {
    endGame(false, 'pinkRuined');
    return;
  }
  if (laundry.timeLeft <= 0) {
    laundry.timeLeft = 0;
    renderHud();
    endGame(false, 'tooSlow');
  }
}

/* Start the clock. Called once by init; restartGame() starts it again. */
function startCycle() {
  stopCycle();
  cycleInterval = setInterval(tickCycle, TICK_MS);
}

/* Stop the clock. */
function stopCycle() {
  if (cycleInterval !== null) {
    clearInterval(cycleInterval);
    cycleInterval = null;
  }
}
