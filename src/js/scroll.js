// Runs in the page. Moves it smoothly, one more step for every press of a key.
// `action` is { mode: "by", direction } or { mode: "to", position }.
function scroll(action) {
  const root = document.scrollingElement || document.documentElement;
  const stateKey = '__houndScroll';
  const state = window[stateKey] || {
    animationFrame: 0,
    lastFrame: 0,
    originalScrollBehavior: '',
    targetX: window.scrollX,
    targetY: window.scrollY,
    x: window.scrollX,
    y: window.scrollY
  };
  window[stateKey] = state;

  const documentWidth = Math.max(
    root.scrollWidth,
    document.documentElement.scrollWidth,
    document.body?.scrollWidth || 0
  );
  const documentHeight = Math.max(
    root.scrollHeight,
    document.documentElement.scrollHeight,
    document.body?.scrollHeight || 0
  );
  const maxX = Math.max(0, documentWidth - window.innerWidth);
  const maxY = Math.max(0, documentHeight - window.innerHeight);
  const clamp = (value, maximum) => Math.max(0, Math.min(maximum, value));

  if (!state.animationFrame) {
    state.x = state.targetX = window.scrollX;
    state.y = state.targetY = window.scrollY;
    state.originalScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
  }

  if (action.mode === 'to') {
    if (action.position === 'top') state.targetY = 0;
    if (action.position === 'bottom') state.targetY = maxY;
    if (action.position === 'left') state.targetX = 0;
    if (action.position === 'right') state.targetX = maxX;
  } else {
    const distances = {
      down: [0, 160],
      up: [0, -160],
      left: [-160, 0],
      right: [160, 0],
      halfDown: [0, window.innerHeight * 0.5],
      halfUp: [0, window.innerHeight * -0.5],
      pageDown: [0, window.innerHeight * 0.9],
      pageUp: [0, window.innerHeight * -0.9]
    };
    const [deltaX, deltaY] = distances[action.direction];
    state.targetX = clamp(state.targetX + deltaX, maxX);
    state.targetY = clamp(state.targetY + deltaY, maxY);
  }

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(state.targetX, state.targetY);
    root.style.scrollBehavior = state.originalScrollBehavior;
    state.animationFrame = 0;
    state.lastFrame = 0;
    return;
  }

  const finish = () => {
    root.style.scrollBehavior = state.originalScrollBehavior;
    state.animationFrame = 0;
    state.lastFrame = 0;
  };

  const animate = (timestamp) => {
    // The page rounds positions, so keep the exact one here: near the end a step is smaller than
    // a pixel. Being further off means the wheel or the page moved it, and then it is not ours.
    if (Math.abs(window.scrollX - state.x) > 2 || Math.abs(window.scrollY - state.y) > 2) {
      finish();
      return;
    }

    const elapsed = state.lastFrame ? Math.min(34, timestamp - state.lastFrame) : 16;
    const blend = 1 - Math.exp(-elapsed / 70);
    state.lastFrame = timestamp;

    const distanceX = state.targetX - state.x;
    const distanceY = state.targetY - state.y;
    if (Math.abs(distanceX) < 0.75 && Math.abs(distanceY) < 0.75) {
      window.scrollTo(state.targetX, state.targetY);
      finish();
      return;
    }

    state.x += distanceX * blend;
    state.y += distanceY * blend;
    window.scrollTo(state.x, state.y);
    state.animationFrame = requestAnimationFrame(animate);
  };

  if (!state.animationFrame) {
    state.lastFrame = 0;
    state.animationFrame = requestAnimationFrame(animate);
  }
}
