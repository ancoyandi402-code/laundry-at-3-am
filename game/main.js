/* main.js — the game's front door: reads the scene state from the URL,
   wires the buttons and the hotspots, and starts the cycle.
   ?shot=opening | sock | pod | win freezes a real game state for screenshots:
   the timer never ticks in those states, so every render is identical. */

/* Apply one frozen screenshot state on top of a fresh game. */
function applyShotState(shot) {
  if (shot === 'opening') {
    laundry.frozen = true;
    laundry.pink = 12;
    sayLine('opening');
    return;
  }
  if (shot === 'sock') {
    laundry.frozen = true;
    laundry.sockInMachine = false;
    laundry.knowsAboutSock = true;
    laundry.pink = 45;
    laundry.selectedItem = 'pod';
    document.getElementById('sock-in-machine').style.display = 'none';
    document.getElementById('sock-in-box').style.display = 'block';
    say('Sock out! Now the pod can save the shirt.');
    return;
  }
  if (shot === 'pod') {
    laundry.frozen = true;
    laundry.sockInMachine = false;
    laundry.knowsAboutSock = true;
    laundry.podInMachine = true;
    laundry.coinSpent = false;
    laundry.pink = 28;
    laundry.selectedItem = 'coin';
    document.getElementById('sock-in-machine').style.display = 'none';
    document.getElementById('sock-in-box').style.display = 'block';
    document.getElementById('pod-in-machine').style.display = 'block';
    sayLine('podIn');
    return;
  }
  if (shot === 'win') {
    laundry.frozen = true;
    laundry.sockInMachine = false;
    laundry.knowsAboutSock = true;
    laundry.podInMachine = true;
    laundry.coinSpent = true;
    laundry.doorOpen = true;
    laundry.shirtOut = true;
    laundry.pink = 8;
    laundry.timeLeft = 42;
    document.getElementById('sock-in-machine').style.display = 'none';
    document.getElementById('sock-in-box').style.display = 'block';
    document.getElementById('pod-in-machine').style.display = 'block';
    document.getElementById('shirt-in-machine').style.display = 'none';
    document.getElementById('machine-door').classList.add('open');
    endGame(true, 'shirtSaved');
  }
}

/* Wire the inventory slots, the restart button and the hotspots. */
function bindControls() {
  const coin = document.getElementById('item-coin');
  if (coin !== null) coin.addEventListener('click', function () { selectItem('coin'); });
  const pod = document.getElementById('item-pod');
  if (pod !== null) pod.addEventListener('click', function () { selectItem('pod'); });
  const restart = document.getElementById('restart-button');
  if (restart !== null) restart.addEventListener('click', restartGame);
  bindHotspots();
}

/* Start the game: fresh state, controls wired, the cycle running — unless a
   screenshot state froze it. */
function initLaundry() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  resetLaundry(shot !== null);
  bindControls();
  renderInventory();
  renderHud();
  if (shot !== null) {
    applyShotState(shot);
    renderInventory();
    renderHud();
    return;
  }
  sayLine('opening');
  startCycle();
}

document.addEventListener('DOMContentLoaded', initLaundry);
