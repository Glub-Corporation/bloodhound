// Runs in every frame of the page, after deep.js. `command` is next, previous, play, pause, stop, probe or rank.
// `only` is the frame that may start something. Without it, every frame does as told.
async function controlMedia(command, only) {
  const store = window.BloodhoundMedia ||= {
    id: Math.random().toString(36).slice(2),
    paused: []
  };
  const elements = deepElements();
  const media = elements.filter((element) => element.matches('audio, video'));
  const isPlaying = (element) => !element.paused && !element.ended;
  const playing = media.filter(isPlaying);

  if (command === 'probe') return { hasMedia: media.length > 0, isPlaying: playing.length > 0 };

  const area = (element) => {
    const rect = element.getBoundingClientRect();
    return rect.width * rect.height;
  };
  // A page can hold many videos. The one meant is the one that was heard, else the main one.
  const score = (element) =>
    (store.paused.includes(element) ? 1000 : 0) +
    (isPlaying(element) ? 500 : 0) +
    (element.currentTime > 0 ? 100 : 0) +
    (element.muted ? 0 : 50) +
    1 + Math.min(40, (area(element) / (innerWidth * innerHeight || 1)) * 40);
  const [best] = media
    .filter((element) => element.currentSrc || element.srcObject)
    .sort((left, right) => score(right) - score(left));

  if (command === 'rank') {
    return { id: store.id, score: best ? score(best) : window === window.top ? 0.5 : 0 };
  }
  if (only && only !== store.id) return null;

  // For players that keep their sound out of reach, and for moving between titles.
  const labels = {
    next: /^(next|skip (to )?next)\b/i,
    pause: /^pause\b/i,
    play: /^(play|resume)( \(.{1,16}\))?$/i,
    previous: /^(prev|previous|skip (back )?(to )?previous)\b/i
  };
  const parentOf = (node) => node.parentElement || node.getRootNode().host || null;
  const isInside = (node, ancestor) => {
    for (; node; node = parentOf(node)) if (node === ancestor) return true;
    return false;
  };
  const isShown = (element) =>
    area(element) > 0 && getComputedStyle(element).visibility !== 'hidden';
  function press(name) {
    const buttons = elements.filter((element) => {
      if (!element.matches('button, [role="button"], a[aria-label], a[title]')) return false;
      if (element.disabled || element.getAttribute('aria-disabled') === 'true') return false;
      const names = [element.getAttribute('aria-label'), element.title, element.textContent];
      return names.some((text) => labels[name].test((text || '').trim()));
    });
    const shown = buttons.filter(isShown);
    // The arrows of a list beside the player say "next" too.
    const nearPlayer = (candidates) => {
      if (!best || area(best) === 0) return undefined;
      for (let box = parentOf(best); box; box = parentOf(box)) {
        if (area(box) > area(best) * 3) break;
        const found = candidates.find((element) => isInside(element, box));
        if (found) return found;
      }
      return undefined;
    };
    const bar = '[class*="player" i], [id*="player" i], [data-testid*="player" i], [aria-label*="player" i], footer';
    // A small player hides the button for lack of room. If it has a key of its own, it still works.
    const button =
      nearPlayer(shown) ||
      shown.find((element) => element.closest(bar)) ||
      nearPlayer(buttons.filter((element) => element.hasAttribute('aria-keyshortcuts')));
    button?.click();
    return Boolean(button);
  }

  if (command === 'next') return { status: press('next') ? 'advanced' : 'unavailable' };
  if (command === 'previous') {
    if (press('previous')) return { status: 'advanced' };
    if (!best) return { status: 'unavailable' };
    // As on any player: with nothing before it, the same one starts again.
    best.currentTime = 0;
    return { status: 'advanced' };
  }

  if (command === 'pause' || command === 'stop') {
    if (playing.length) store.paused = playing;
    for (const element of playing) element.pause();
    if (command === 'stop') {
      for (const element of store.paused) {
        try {
          element.currentTime = 0;
        } catch {
          // Some streams do not expose a seekable timeline.
        }
      }
    }
    const done = playing.length > 0 || press('pause') || media.length > 0;
    return { status: done ? (command === 'stop' ? 'stopped' : 'paused') : 'unavailable' };
  }

  if (playing.length) return { status: 'played' };
  const wanted = store.paused.filter((element) => element.isConnected);
  const start = Promise.allSettled((wanted.length ? wanted : best ? [best] : []).map((element) => element.play()));
  // A stream can take its time to start. Whether it plays shows sooner.
  await Promise.race([start, new Promise((resolve) => setTimeout(resolve, 800))]);
  return { status: media.some(isPlaying) || press('play') ? 'played' : 'unavailable' };
}
