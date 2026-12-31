// Runs in every frame of the page, after deep.js. Bloodhound decides which player is meant and what happens to it:
// `listPlayers` says which there are, `listButtons` what can be pressed around one, and `tellPlayers` does as it is told.
const store = (window.BloodhoundMedia ||= { id: Math.random().toString(36).slice(2), last: 0, numbers: new WeakMap() });
const elements = deepElements();
const players = elements.filter((element) => element.matches('audio, video'));
// An element keeps its number, so that Bloodhound can name it later.
const numberOf = (element) => {
  if (!store.numbers.has(element)) store.numbers.set(element, (store.last += 1));
  return store.numbers.get(element);
};
const withNumber = (n) => elements.find((element) => store.numbers.get(element) === n);
const isPlaying = (element) => !element.paused && !element.ended;
const areaOf = (element) => {
  const rect = element.getBoundingClientRect();
  return rect.width * rect.height;
};
const parentOf = (node) => node.parentElement || node.getRootNode().host || null;
const namesOf = (button) =>
  [button.getAttribute('aria-label'), button.title, button.textContent].map((text) => (text || '').trim().slice(0, 40));

// With `pauses`, those that play are paused in the same moment. Bloodhound hears which they were.
function listPlayers(pauses) {
  const all = players.map((element) => ({
    area: areaOf(element),
    hasSource: Boolean(element.currentSrc || element.srcObject),
    isMuted: element.muted,
    isPlaying: isPlaying(element),
    isStarted: element.currentTime > 0,
    n: numberOf(element)
  }));
  if (pauses) for (const element of players) if (isPlaying(element)) element.pause();
  return { area: innerWidth * innerHeight, id: store.id, isTop: window === window.top, players: all };
}

// Only buttons with a name that begins like one of `words`: a page can have thousands.
// `around` has the player of each frame that is asked, or 0. `boxes` is how large everything around that player is, from the
// inside out, and `box` is the first of them that a button is in.
function listButtons(around, words) {
  if (!(store.id in around)) return null;
  const boxes = [];
  for (let box = withNumber(around[store.id]); box; box = parentOf(box)) boxes.push(box);
  boxes.shift();
  const bar = '[class*="player" i], [id*="player" i], [data-testid*="player" i], [aria-label*="player" i], footer';
  const buttons = elements.filter(
    (element) =>
      element.matches('button, [role="button"], a[aria-label], a[title]') &&
      !element.disabled &&
      element.getAttribute('aria-disabled') !== 'true' &&
      namesOf(element).some((name) => words.some((word) => name.toLowerCase().startsWith(word)))
  );
  const boxOf = (node) => {
    while (node && !boxes.includes(node)) node = parentOf(node);
    return boxes.indexOf(node);
  };
  return {
    boxes: boxes.map(areaOf),
    buttons: buttons.map((element) => ({
      box: boxOf(element),
      hasKey: element.hasAttribute('aria-keyshortcuts'),
      isInBar: Boolean(element.closest(bar)),
      isShown: areaOf(element) > 0 && getComputedStyle(element).visibility !== 'hidden',
      n: numberOf(element),
      says: namesOf(element)
    })),
    id: store.id
  };
}

async function tellPlayers(orders) {
  const order = orders[store.id];
  if (!order) return null;
  // The same button may say "Play" by now, where it said "Pause".
  const button = withNumber(order.press);
  const isPressed = Boolean(button) && namesOf(button).join('\n') === order.says.join('\n');
  if (isPressed) button.click();
  const named = (numbers) => players.filter((element) => numbers.includes(store.numbers.get(element)));
  for (const element of named(order.rewind)) element.currentTime = 0;
  if (order.play.length) {
    const start = Promise.allSettled(named(order.play).map((element) => element.play()));
    // A stream can take its time to start. Whether it plays shows sooner.
    await Promise.race([start, new Promise((resolve) => setTimeout(resolve, 800))]);
  }
  return { isPlaying: players.some(isPlaying), isPressed };
}
