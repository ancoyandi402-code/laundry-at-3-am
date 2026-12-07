/* hotspots.js — the three places the player can click, and the cursor that
   tells the player what will answer back. Hover glows; the label follows
   the mouse and names the hotspot, or the item about to be used on it. */

/* The three hotspots: their element ids and what the cursor calls them. */
const HOTSPOTS = {
  machine3: { elementId: 'hotspot-machine3', label: 'Machine #3' },
  change: { elementId: 'hotspot-change', label: 'Change machine' },
  sockbox: { elementId: 'hotspot-sockbox', label: 'Lost-sock box' },
};

/* The floating cursor label, found once the page is ready. */
let cursorLabel = null;

/* Move the cursor label to the mouse and show the right text for a hotspot. */
function moveCursorLabel(event, hotspotId) {
  if (cursorLabel === null) cursorLabel = document.getElementById('cursor-label');
  if (cursorLabel === null) return;
  const label = cursorTextFor(HOTSPOTS[hotspotId].label);
  cursorLabel.textContent = label;
  cursorLabel.style.display = 'block';
  const stage = document.getElementById('stage');
  const rect = stage !== null ? stage.getBoundingClientRect() : { left: 0, top: 0 };
  cursorLabel.style.left = (event.clientX - rect.left + 14) + 'px';
  cursorLabel.style.top = (event.clientY - rect.top + 12) + 'px';
}

/* Hide the floating cursor label. */
function hideCursorLabel() {
  if (cursorLabel === null) cursorLabel = document.getElementById('cursor-label');
  if (cursorLabel !== null) cursorLabel.style.display = 'none';
}

/* The cursor's mode: a hand over hotspots, a held item while one is picked up. */
function updateCursorMode() {
  const stage = document.getElementById('stage');
  if (stage === null) return;
  stage.classList.toggle('holding-item', laundry.selectedItem !== null);
}

/* Wire every hotspot: glow on hover, label follows the mouse, click plays. */
function bindHotspots() {
  Object.keys(HOTSPOTS).forEach(function (hotspotId) {
    const hotspot = HOTSPOTS[hotspotId];
    const element = document.getElementById(hotspot.elementId);
    if (element === null) return;
    element.addEventListener('mouseenter', function () {
      element.classList.add('hover');
    });
    element.addEventListener('mouseleave', function () {
      element.classList.remove('hover');
      hideCursorLabel();
    });
    element.addEventListener('mousemove', function (event) {
      moveCursorLabel(event, hotspotId);
    });
    element.addEventListener('click', function () {
      if (laundry.gameOver) return;
      if (laundry.selectedItem !== null) {
        useSelectedItemOn(hotspotId);
      } else {
        clickHotspotEmptyHanded(hotspotId);
      }
    });
  });
}
