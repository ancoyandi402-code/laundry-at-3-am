/* game-flow.js — the puzzle itself: what each click does, in story order.
   The chain is: look, read the note, fish the sock out, pod the pink,
   coin the change machine, pull the shirt out before the cycle ends.
   Every step is one click; every wrong order gets a line, not a dead end. */

/* Click a hotspot with empty hands: look, read, or pull. */
function clickHotspotEmptyHanded(hotspotId) {
  if (hotspotId === 'machine3') {
    clickMachineEmptyHanded();
    return;
  }
  if (hotspotId === 'sockbox') {
    clickSockBox();
    return;
  }
  if (hotspotId === 'change') {
    sayLine('changeMachineIdle');
  }
}

/* Click Machine #3 with empty hands: the step depends on the story so far. */
function clickMachineEmptyHanded() {
  if (laundry.doorOpen) {
    pullShirtOut();
    return;
  }
  if (laundry.sockInMachine && laundry.knowsAboutSock) {
    pullSockOut();
    return;
  }
  if (laundry.sockInMachine) {
    sayLine('lookMachine');
    return;
  }
  if (!laundry.podInMachine) {
    say(machineLookLine());
    return;
  }
  sayLine('doorLocked');
}

/* Click the lost-sock box: the attendant's note, then the sock it collects. */
function clickSockBox() {
  if (!laundry.knowsAboutSock) {
    laundry.knowsAboutSock = true;
    sayLine('sockBoxFirst');
    return;
  }
  if (laundry.sockInMachine) {
    sayLine('sockBoxAgain');
    return;
  }
  say('The red sock sits in the box. Someone will miss it — but your shirt is safe.');
}

/* Pull the red sock out of Machine #3 and into the lost-sock box. */
function pullSockOut() {
  laundry.sockInMachine = false;
  laundry.knowsAboutSock = true;
  const sock = document.getElementById('sock-in-machine');
  if (sock !== null) sock.style.display = 'none';
  const boxSock = document.getElementById('sock-in-box');
  if (boxSock !== null) boxSock.style.display = 'block';
  sayLine('sockOut');
  renderHud();
}

/* Use the detergent pod on Machine #3. Refused while the sock is still in. */
function usePodOnMachine() {
  if (laundry.podInMachine) {
    sayLine('podAgain');
    return;
  }
  if (laundry.sockInMachine) {
    sayLine('podTooEarly');
    return;
  }
  laundry.podInMachine = true;
  laundry.selectedItem = null;
  renderInventory();
  updateCursorMode();
  const pod = document.getElementById('pod-in-machine');
  if (pod !== null) pod.style.display = 'block';
  sayLine('podIn');
  renderHud();
}

/* Use the coin on the change machine: 30 more seconds, and the door opens. */
function useCoinOnChangeMachine() {
  if (laundry.coinSpent) {
    sayLine('coinAgain');
    return;
  }
  laundry.coinSpent = true;
  laundry.doorOpen = true;
  laundry.timeLeft += BONUS_SECONDS;
  laundry.selectedItem = null;
  renderInventory();
  updateCursorMode();
  const door = document.getElementById('machine-door');
  if (door !== null) door.classList.add('open');
  sayLine('coinIn');
  renderHud();
}

/* Pull the white shirt out of Machine #3: win when it is still white. */
function pullShirtOut() {
  if (!laundry.doorOpen) return;
  laundry.shirtOut = true;
  const shirt = document.getElementById('shirt-in-machine');
  if (shirt !== null) shirt.style.display = 'none';
  if (laundry.pink <= PINK_WIN_MAX) {
    endGame(true, 'shirtSaved');
  } else {
    endGame(false, 'shirtStained');
  }
}

/* End the game: stop the clock, show the win or lose screen. */
function endGame(won, lineKey) {
  laundry.gameOver = true;
  laundry.won = won;
  stopCycle();
  clearSelection();
  sayLine(lineKey);
  const overlay = document.getElementById('end-overlay');
  const title = document.getElementById('end-title');
  const detail = document.getElementById('end-detail');
  if (overlay !== null) overlay.style.display = 'flex';
  /* On a win the rescued shirt lies out on the floor in front of Machine #3. */
  const shirtOut = document.getElementById('shirt-out');
  if (shirtOut !== null) shirtOut.style.display = won ? 'block' : 'none';
  if (title !== null) {
    title.textContent = won ? DIALOGUE_LINES.winTitle : DIALOGUE_LINES.loseTitle;
    title.classList.toggle('win', won);
    title.classList.toggle('lose', !won);
  }
  if (detail !== null) {
    detail.textContent = won
      ? 'Still white. ' + formatClock(laundry.timeLeft) + ' to spare. 3 AM, and the laundry is done.'
      : DIALOGUE_LINES[lineKey];
  }
  renderHud();
}

/* Start over: fresh state, hidden overlays, the clock running again. */
function restartGame() {
  resetLaundry(false);
  const overlay = document.getElementById('end-overlay');
  if (overlay !== null) overlay.style.display = 'none';
  const sock = document.getElementById('sock-in-machine');
  if (sock !== null) sock.style.display = 'block';
  const boxSock = document.getElementById('sock-in-box');
  if (boxSock !== null) boxSock.style.display = 'none';
  const pod = document.getElementById('pod-in-machine');
  if (pod !== null) pod.style.display = 'none';
  const shirt = document.getElementById('shirt-in-machine');
  if (shirt !== null) shirt.style.display = 'block';
  const shirtOut = document.getElementById('shirt-out');
  if (shirtOut !== null) shirtOut.style.display = 'none';
  const door = document.getElementById('machine-door');
  if (door !== null) door.classList.remove('open');
  clearSelection();
  sayLine('opening');
  renderHud();
  startCycle();
}
