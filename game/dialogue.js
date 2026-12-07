/* dialogue.js — every line the game ever speaks, and the one function that
   puts a line in the dialogue box. The lines change with what the player has
   already done: the guy remembers, so the story remembers. */

const DIALOGUE_LINES = {
  opening: "Machine #3 ate my coin — and the red sock is turning everything pink!",
  lookMachine: "My white shirt is in there with a red sock. The water is going pink!",
  lookMachineAgain: "Still spinning. The shirt is in there, and the pink keeps rising.",
  sockBoxFirst: "A note from the night attendant: 'Red sock? Fish it OUT first — detergent can't beat a sock that's still in there.'",
  sockBoxAgain: "The note again: fish the sock out FIRST. Then the pod can work.",
  sockOut: "Sock out! It's in the lost-sock box now. The pink stopped spreading.",
  podTooEarly: "The pod fizzes out — the red sock is still in there! Fish it out first.",
  podIn: "The pod bursts — pink fading! Now the change machine, and the door.",
  podAgain: "The pod is already in there, working. The door is the problem now.",
  coinIn: "You feed your last coin in — 30 more seconds on the cycle. The door clicks open!",
  coinAgain: "The change machine is done with you. The door is open — grab the shirt!",
  doorLocked: "The door is locked while it runs. The change machine might help.",
  shirtSaved: "SHIRT SAVED! Still white — you beat the pink.",
  shirtStained: "The shirt came out pink. The pod needed more time.",
  tooSlow: "Too slow — the shirt soaked up the pink while you waited.",
  pinkRuined: "The water is all pink now. The shirt is ruined.",
  coinWrongPlace: "The coin doesn't fit Machine #3. It belongs in the change machine.",
  podWrongPlace: "The pod won't help the change machine. It goes in Machine #3.",
  changeMachineIdle: "The change machine hums. It takes coins, not wishes.",
  nothingSelected: "Click the coin or the pod first, then click where it goes.",
  winTitle: "SHIRT SAVED!",
  loseTitle: "SHIRT LOST",
};

/* The dialogue box element, found once the page is ready. */
let dialogueBox = null;

/* Show one line in the dialogue box, with the speaker's name. */
function say(text) {
  if (dialogueBox === null) dialogueBox = document.getElementById('dialogue-text');
  if (dialogueBox !== null) dialogueBox.textContent = text;
}

/* Show a line from the bank by its key. */
function sayLine(key) {
  say(DIALOGUE_LINES[key] || DIALOGUE_LINES.opening);
}

/* The line for looking at Machine #3 right now: it depends on what happened. */
function machineLookLine() {
  if (laundry.doorOpen) return DIALOGUE_LINES.doorLocked;
  if (laundry.sockInMachine) return DIALOGUE_LINES.lookMachine;
  if (!laundry.podInMachine) return "The sock is out and the pink stopped. The pod goes in next.";
  return "The pod is working. The door is still locked, though.";
}
