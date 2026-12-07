/* laundry-state.js — the one place the whole game state lives.
   Every other file reads and writes this object; nothing else keeps score.
   Classic script: loaded before the files that use it, sharing the page scope. */

/* The cycle starts at 75 seconds: long enough to think, short enough to hurry. */
const CYCLE_SECONDS = 75;
/* Pink spreads 2% a second while the red sock is still inside the drum. */
const PINK_RISE_PER_SECOND = 2;
/* The detergent pod pulls the pink back down 2% a second once it is in. */
const PINK_FALL_PER_SECOND = 2;
/* A shirt pulled out with pink above this comes out stained: a loss. */
const PINK_WIN_MAX = 30;
/* The change machine buys this many extra seconds on the cycle. */
const BONUS_SECONDS = 30;

/* Fresh state for a new game. restartGame() copies this object. */
const FRESH_STATE = {
  timeLeft: CYCLE_SECONDS,
  pink: 12,
  sockInMachine: true,
  knowsAboutSock: false,
  podInMachine: false,
  doorOpen: false,
  coinSpent: false,
  shirtOut: false,
  gameOver: false,
  won: false,
  selectedItem: null,
  frozen: false,
};

/* The live state. Frozen means the timer never ticks (screenshot states). */
const laundry = Object.assign({}, FRESH_STATE);

/* Put the state back to a fresh game, keeping the frozen flag as given. */
function resetLaundry(frozen) {
  Object.assign(laundry, FRESH_STATE);
  laundry.frozen = frozen === true;
}

/* True while the shirt can still be saved: time left, pink below ruin, shirt inside. */
function shirtStillSaveable() {
  return laundry.timeLeft > 0 && laundry.pink < 100 && !laundry.shirtOut && !laundry.gameOver;
}
