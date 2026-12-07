/* inventory.js — the two objects in the strip: a coin and a detergent pod.
   Click one to pick it up; click it again (or anywhere empty) to put it down.
   Clicking a hotspot with an item picked up tries to use the item there. */

/* The inventory items, in strip order, with what the cursor calls them. */
const INVENTORY_ITEMS = {
  coin: { name: 'Coin (Rp500)', verb: 'Use coin on' },
  pod: { name: 'Detergent pod', verb: 'Use detergent pod on' },
};

/* Pick an item up, or put it back down when it is already picked up. */
function selectItem(itemName) {
  if (laundry.gameOver) return;
  laundry.selectedItem = laundry.selectedItem === itemName ? null : itemName;
  renderInventory();
  updateCursorMode();
}

/* Clear whatever is picked up. */
function clearSelection() {
  laundry.selectedItem = null;
  renderInventory();
  updateCursorMode();
}

/* Paint the strip: the picked-up item lifts and glows; spent items grey out. */
function renderInventory() {
  const coin = document.getElementById('item-coin');
  const pod = document.getElementById('item-pod');
  if (coin !== null) {
    coin.classList.toggle('selected', laundry.selectedItem === 'coin');
    coin.classList.toggle('spent', laundry.coinSpent);
  }
  if (pod !== null) {
    pod.classList.toggle('selected', laundry.selectedItem === 'pod');
    pod.classList.toggle('spent', laundry.podInMachine);
  }
}

/* What the cursor label says over a hotspot right now. */
function cursorTextFor(hotspotLabel) {
  if (laundry.selectedItem === null) return hotspotLabel;
  const item = INVENTORY_ITEMS[laundry.selectedItem];
  return item.verb + ' ' + hotspotLabel;
}

/* Use the picked-up item on a hotspot. Returns true when something happened.
   Any attempt puts the item back down afterwards: a refusal is one try, and
   the player can always click a hotspot empty-handed next. */
function useSelectedItemOn(hotspotId) {
  const item = laundry.selectedItem;
  if (item === null) return false;
  if (hotspotId === 'machine3') {
    if (item === 'pod') {
      usePodOnMachine();
    } else {
      sayLine('coinWrongPlace');
    }
  } else if (hotspotId === 'change') {
    if (item === 'coin') {
      useCoinOnChangeMachine();
    } else {
      sayLine('podWrongPlace');
    }
  } else if (hotspotId === 'sockbox') {
    say('The ' + INVENTORY_ITEMS[item].name.toLowerCase() + ' does nothing here. The box holds socks.');
  }
  if (laundry.selectedItem === item) clearSelection();
  return true;
}
