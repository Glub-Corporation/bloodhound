// Runs in every frame of the page, after deep.js. Tells what is on the page, and draws and presses what Bloodhound says.
// What gets a letter, which one, and where it stands is decided in `src/model/page_letters.blood`.
// It stays in the page between keys, as `window.BloodhoundHints`.
function hints() {
  const runtimeVersion = 11;
  // Bloodhound takes no more letters than this, and nobody can read as many. `page_sheet.MOST` is the same.
  const MOST = 2000;
  // Of what is in one thing or beside it. A page could have any number of them.
  const MOST_PARTS = 50;
  if (window.BloodhoundHints && window.BloodhoundHints.version === runtimeVersion) {
    return;
  }
  document.querySelectorAll('[data-hound-hint]').forEach((marker) => marker.remove());
  window.BloodhoundHints = (() => {
    const id = Math.random().toString(36).slice(2);
    const isTop = window === window.top;
    let layer = null;
    let holes = null;
    // What faded the page for the letters before these. It goes when these are drawn, so that
    // changing from one key's letters to the other's does not flash.
    let faded = null;
    let letters = new Map();
    // What the holes in the shade belong to: `{ around, group, label, thing }`.
    let lit = [];
    let revealed = [];
    let nudging = 0;
    let frame = 0;
    let hasTold = false;
    // What was told about the page: each element once, by its number, and its parents before it.
    let things = [];
    let numbers = new Map();

    function clear() {
      clearInterval(nudging);
      revealed.forEach((shown) => shown.cancel());
      revealed = [];
      cancelAnimationFrame(frame);
      frame = 0;
      removeEventListener('scroll', follow, true);
      removeEventListener('resize', follow);
      layer?.remove();
      faded?.remove();
      layer = faded = holes = null;
      letters = new Map();
      lit = [];
      things = [];
      numbers = new Map();
    }

    // --- What is on the page ---
    const parentOf = (node) => node.assignedSlot || node.parentElement || node.getRootNode().host || null;
    const round = (value) => Math.round(value * 100) / 100;
    const sides = (box) => [box.left, box.top, box.right, box.bottom].map(round);
    const isInView = (box) =>
      box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth;
    const isHidden = (element) => getComputedStyle(element).visibility === 'hidden';
    const isSeen = (element) => isInView(element.getBoundingClientRect()) && !isHidden(element);
    const isLink = (element) => element instanceof HTMLAnchorElement && Boolean(element.href);
    // Some links only do something on their page, as a button would. They have no page to open in a tile.
    const leadsToPage = (element) =>
      isLink(element) &&
      ['http:', 'https:', 'file:'].includes(element.protocol) &&
      !/^\s*#/.test(element.getAttribute('href'));
    function about(element) {
      const known = numbers.get(element);
      if (known) return known;
      const parent = parentOf(element);
      const up = parent ? about(parent).number : -1;
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const isThere = Number(style.opacity) > 0.1;
      const flags = (isThere ? 0 : 1) + (style.pointerEvents === 'none' ? 2 : 0);
      const cuts = /hidden|clip|auto|scroll/;
      const thing = {
        box,
        cutsX: cuts.test(style.overflowX),
        cutsY: cuts.test(style.overflowY),
        element,
        holds: (style.transform || 'none') !== 'none' || (style.filter || 'none') !== 'none',
        number: things.length,
        parent,
        position: style.position,
        told: [up, flags, leadsToPage(element) ? element.href : '', ...sides(box)]
      };
      numbers.set(element, thing);
      things.push(thing);
      return thing;
    }
    // What is left of a box after every scrolling or cut-off box around it, or null.
    function cutOff(node, box) {
      let [left, top] = [Math.max(box.left, 0), Math.max(box.top, 0)];
      let [right, bottom] = [Math.min(box.right, innerWidth), Math.min(box.bottom, innerHeight)];
      let position = node.nodeType === 1 ? about(node).position : 'static';
      for (let around = parentOf(node); around; around = parentOf(around)) {
        // These two hand what they cut off to the window.
        if (around === document.body || around === document.documentElement) break;
        const thing = about(around);
        if (position === 'fixed' && !thing.holds) continue;
        if (position === 'absolute' && !thing.holds && thing.position === 'static') continue;
        position = thing.position;
        if (thing.cutsX) [left, right] = [Math.max(left, thing.box.left), Math.min(right, thing.box.right)];
        if (thing.cutsY) [top, bottom] = [Math.max(top, thing.box.top), Math.min(bottom, thing.box.bottom)];
      }
      // Less than this is text for screen readers.
      return right - left < 3 || bottom - top < 3 ? null : { bottom, left, right, top };
    }
    /** The number of what a click at this point reaches, or -1. */
    function hitAt(x, y) {
      let hit = document.elementFromPoint(x, y);
      for (let inner; (inner = hit?.shadowRoot?.elementFromPoint(x, y)) && inner !== hit; ) hit = inner;
      return hit ? about(hit).number : -1;
    }
    const isInside = (number, around) => {
      for (; number >= 0; number = things[number].told[0]) if (number === around) return true;
      return false;
    };
    /** The part of a box that can be seen, and what a click reaches in it: in the middle, at the bottom and at the top. */
    function look(element, node, box, kind) {
      const cut = cutOff(node, box);
      if (!cut) return [];
      const { bottom, left, right, top } = cut;
      const x = (left + right) / 2;
      const hits = [hitAt(x, (top + bottom) / 2), hitAt(x, bottom - 1), hitAt(x, top + 1)];
      if (!isInside(hits[0], about(element).number)) {
        const [across, down] = [Math.min(4, (right - left) / 4), Math.min(4, (bottom - top) / 4)];
        for (const y of [top + down, bottom - down]) hits.push(hitAt(left + across, y), hitAt(right - across, y));
      }
      return [[kind, about(node.nodeType === 1 ? node : node.parentElement).number, ...sides(cut), ...hits]];
    }
    /** What can be seen in an element: its text and the boxes in it. */
    function lookInside(element) {
      const range = document.createRange();
      const seen = [];
      const nodes = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      for (let looked = 0; looked < 80 && seen.length < 12 && nodes.nextNode(); looked += 1) {
        const node = nodes.currentNode;
        const isText = node.nodeType === 3;
        if (isText ? !node.data.trim() : node.parentNode !== element) continue;
        if (isHidden(isText ? node.parentElement : node)) continue;
        if (isText) range.selectNodeContents(node);
        for (const box of (isText ? range : node).getClientRects()) seen.push(...look(element, node, box, isText ? 'text' : 'box'));
      }
      return seen;
    }
    const kindOf = (element) => [
      element.tagName.toUpperCase(),
      String(element.type || '').toLowerCase(),
      element instanceof HTMLElement && element.isContentEditable,
      Boolean(element.readOnly),
      Boolean(element.disabled)
    ];
    function describe(element, isSure, hasBoxes = true) {
      const { box, number } = about(element);
      const boxes = [];
      if (hasBoxes) {
        const own = element.getClientRects();
        for (const rect of own.length ? own : [box]) boxes.push(...look(element, element, rect, 'own'));
        // The box of a link around a picture can be empty, or no more than a strip across it.
        for (const picture of [...element.querySelectorAll('img, video, canvas')].slice(0, MOST_PARTS)) {
          if (isSeen(picture)) boxes.push(...look(element, picture, picture.getBoundingClientRect(), 'picture'));
        }
        if (!element.matches('input, select, textarea')) boxes.push(...lookInside(element));
      }
      const style = getComputedStyle(element);
      const isBare = style.backgroundImage === 'none' && ['transparent', 'rgba(0, 0, 0, 0)'].includes(style.backgroundColor);
      return {
        boxes,
        control: element.control ? about(element.control).number : -1,
        controlKind: element.control?.type || '',
        isBare,
        isStop: element.tabIndex >= 0,
        isSure,
        kind: kindOf(element),
        labels: [...(element.labels || [])].map((label) => about(label).number),
        leads: leadsOn(element),
        number,
        titles: hasBoxes && isBare && leadsToPage(element) && boxes.every(([kind]) => kind === 'own') ? titlesBy(element) : []
      };
    }
    // Some cards have a link stretched over all of them, and a title under it that is no link itself.
    // Its own parent, not the web component that shows both: the title is beside it there.
    const titlesBy = (element) =>
      [...((element.parentElement || parentOf(element))?.querySelectorAll('h1, h2, h3, h4, h5, [role="heading"], [slot="title"]') || [])]
        .filter((title) => isInView(title.getBoundingClientRect()))
        .slice(0, MOST_PARTS)
        .map((title) => ({ boxes: lookInside(title), number: about(title).number }));
    // Mail and other apps have links without an address, such as each message of a list. They are
    // clicked where they are, as they cannot open in a tile.
    const leadsOn = (element) => leadsToPage(element) || (!isLink(element) && element.matches('[role="link"]'));
    // Many pages make a button of anything, and only the mouse pointer tells. Inside something else to press, the
    // pointer is that one's. Only what the Tab key stops at is more: a script gives -1 to every cell of a table.
    function beginsPointer(element) {
      if (getComputedStyle(element).cursor !== 'pointer') return false;
      const parent = parentOf(element);
      return element.tabIndex >= 0 || (Boolean(parent) && getComputedStyle(parent).cursor !== 'pointer');
    }
    /** What may get a letter: what leads on, or also what `buttons` matches and what only shows the pointer. */
    function candidates(buttons) {
      const found = [];
      for (const element of deepElements()) {
        const box = element.getBoundingClientRect();
        if (!isInView(box)) {
          // The box of a link around a picture can be empty, or somewhere else.
          if (!isLink(element)) continue;
          if (box.width > 0 && box.height > 0 && ![...element.children].some((child) => isInView(child.getBoundingClientRect()))) continue;
        }
        const leads = leadsOn(element);
        const isSure = leads || (Boolean(buttons) && element.matches(buttons));
        if (!isSure && !(buttons && (element.control || beginsPointer(element)))) continue;
        if (isHidden(element)) continue;
        found.push({ element, isSure, leads });
        if (found.length === MOST) break;
      }
      return found;
    }
    // A frame cannot tell where it is on the page, or whether it shows at all. The engine can.
    function onScreen(found) {
      if (isTop || !found.length) return found;
      return new Promise((resolve) => {
        const observer = new IntersectionObserver((seen) => finish(
          new Set(seen.filter((entry) => entry.isIntersecting).map((entry) => entry.target))
        ));
        const finish = (seen) => {
          observer.disconnect();
          resolve(found.filter(({ element }) => seen.has(element)));
        };
        found.forEach(({ element }) => observer.observe(element));
        setTimeout(finish, 200, new Set());
      });
    }
    // Every number counts from here on.
    function tell(describeAll) {
      things = [];
      numbers = new Map();
      const found = describeAll();
      // Every frame fades itself, so the page around it leaves it out.
      const frames = deepElements()
        .filter((element) => element.matches('iframe, frame') && isSeen(element))
        .map((element) => ({ boxes: look(element, element, element.getBoundingClientRect(), 'own'), number: about(element).number }));
      return { found, frames, high: innerHeight, id, isTop, things: things.map(({ told }) => told), wide: innerWidth };
    }
    async function prepare(buttons) {
      const before = layer || faded;
      layer = faded = null;
      clear();
      faded = before;
      if (buttons && nudgePlayers()) {
        await new Promise((resolve) => setTimeout(resolve, 60));
        // They would put them away again while the letters are being read.
        nudging = setInterval(nudgePlayers, 1000);
      }
      const found = await onScreen(candidates(buttons));
      // Under the key for buttons, a link only says that what is around it is no button.
      return tell(() => found.map(({ element, isSure, leads }) => describe(element, isSure, !buttons || !leads)));
    }
    /** The same about what has a letter, after the page has moved: for each letter all that it stands for. */
    function lookAgain() {
      hasTold = false;
      if (!layer) return null;
      return tell(() => [...letters].map(([label, { elements, title }]) => ({
        label,
        parts: elements[0].isConnected ? elements.filter((element) => element.isConnected).map((element) => describe(element, true)) : [],
        title: title?.isConnected ? { boxes: lookInside(title), number: about(title).number } : null
      })));
    }

    // --- The letters ---
    // Pages style every svg and span of theirs. In a shadow root those rules do not reach.
    const make = (name, attributes, parent) => {
      const made = document.createElementNS('http://www.w3.org/2000/svg', name);
      for (const [key, value] of Object.entries(attributes)) made.setAttribute(key, value);
      parent.append(made);
      return made;
    };
    function drawShade() {
      const host = document.createElement('div');
      host.style.cssText = 'all: initial; position: fixed; inset: 0; pointer-events: none';
      const svg = make('svg', { height: '100%', width: '100%' }, host.attachShadow({ mode: 'open' }));
      svg.style.cssText = 'position: absolute; inset: 0';
      const mask = make('mask', { id: 'lit', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: '100%', height: '100%' }, svg);
      make('rect', { fill: '#fff', height: '100%', width: '100%' }, mask);
      holes = make('g', { fill: '#000' }, mask);
      make('rect', { fill: '#05080c', 'fill-opacity': 0.64, height: '100%', mask: 'url(#lit)', width: '100%' }, svg);
      layer.append(host);
      if (!faded) host.animate?.({ opacity: [0, 1] }, { duration: 90 });
    }
    // `paper` and `ink` are colors, and `isInk` is the print of the theme Blood.
    function drawLetter(label, colors) {
      const marker = document.createElement('span');
      marker.textContent = label;
      marker.style.cssText = 'all: initial; position: fixed; z-index: 2147483647; pointer-events: none';
      // The page cannot look into this part, nor can it see what only this script knows. A theme of
      // one's own would be a mark that every site recognizes.
      const cap = document.createElement('span');
      cap.textContent = label;
      cap.style.cssText = [
        'all: initial',
        'display: block',
        'box-sizing: border-box',
        'min-width: 20px',
        'padding: 1px 5px 2px',
        'border-radius: ' + (colors.isInk ? '1px' : '4px'),
        'background: ' + colors.paper,
        'color: ' + colors.ink,
        'font: 700 13px/1.15 ' + (colors.isInk ? 'Consolas, monospace' : '"Segoe UI", system-ui, sans-serif'),
        'letter-spacing: .03em',
        'text-align: center',
        'white-space: nowrap',
        // Dark in every theme, so that it shows on any page.
        'box-shadow: 0 0 0 1.5px #0a0a0a'
      ].join(';');
      marker.attachShadow({ mode: 'closed' }).append(cap);
      marker.dataset.houndHint = label;
      layer.append(marker);
      return marker;
    }
    /** Draws what is meant for this frame. Without colors it only moves what is there, unless that went since. */
    function draw(all, colors) {
      const mine = all[id];
      if (!colors && !(layer && mine)) return null;
      if (!mine) return clear();
      if (!layer) {
        layer = document.createElement('div');
        layer.style.cssText = 'all: initial; position: fixed; inset: 0; display: block; margin: 0; ' +
          'padding: 0; border: 0; width: auto; height: auto; overflow: visible; background: none; pointer-events: none';
        document.documentElement.append(layer);
        // Above a dialog of the page, which nothing else can be.
        if (layer.showPopover) {
          layer.popover = 'manual';
          layer.showPopover();
        }
        drawShade();
        addEventListener('pointerdown', clear, { capture: true, once: true });
        addEventListener('scroll', follow, { capture: true, passive: true });
        addEventListener('resize', follow);
      }
      // A letter on something that only shows under the mouse would be a letter on nothing. An animation
      // leaves the styles of the page alone, and ends without a trace.
      for (const number of mine.reveal) {
        const shown = things[number]?.element.animate?.({ opacity: [1, 1] }, { duration: 1, fill: 'both' });
        if (shown) revealed.push(shown);
      }
      for (const { at, label, stands, title } of mine.letters) {
        const letter = letters.get(label) || {
          elements: stands.map((number) => things[number].element),
          marker: drawLetter(label, colors),
          title: things[title]?.element
        };
        letters.set(label, letter);
        // On a page that has moved, only what could be seen again has a new place.
        letter.at = at;
        letter.marker.style.display = at ? 'block' : 'none';
        letter.thing = things[at ? at[0] : -1];
      }
      holes.replaceChildren();
      lit = mine.lit.map(({ around, boxes, label, number }) => {
        const group = make('g', {}, holes);
        for (const [left, top, right, bottom] of boxes) {
          make('rect', { height: bottom - top + around * 2, rx: around, width: right - left + around * 2, x: left - around, y: top - around }, group);
        }
        return { group, label, thing: things[number] };
      });
      shift();
      light(mine.typed);
      faded?.remove();
      faded = null;
      return null;
    }
    // Everything keeps to what it belongs to in the same frame as the page moves. Bloodhound looks again right after.
    function shift() {
      const moved = new Map();
      const by = (thing) => {
        if (!moved.has(thing)) {
          const now = thing.element.getBoundingClientRect();
          moved.set(thing, [now.left - thing.box.left, now.top - thing.box.top]);
        }
        return moved.get(thing);
      };
      for (const { at, marker, thing } of letters.values()) {
        if (!at) continue;
        const [x, y] = by(thing);
        marker.style.left = at[1] + x + 'px';
        marker.style.top = at[2] + y + 'px';
      }
      for (const { group, thing } of lit) group.setAttribute('transform', 'translate(' + by(thing).join(' ') + ')');
    }
    // The page can still scroll under the letters, with the wheel or by itself.
    function follow() {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        shift();
        if (hasTold) return;
        hasTold = true;
        globalThis.houndHost?.(JSON.stringify({ k: 'moved' }));
      });
    }
    const isShowing = () => letters.size > 0;
    /** What the next letter can still reach stays bright. */
    function light(typed) {
      for (const [label, { marker }] of letters) marker.style.opacity = label.startsWith(typed) ? '1' : '.25';
      // What has no label is a frame.
      for (const { group, label } of lit) group.setAttribute('visibility', !label || label.startsWith(typed) ? 'visible' : 'hidden');
      return isShowing();
    }

    // --- The mouse ---
    // Players put their controls away until the mouse moves over them.
    function nudgePlayers() {
      const players = deepElements().filter((element) => element.matches('video') && isSeen(element));
      for (const player of players) {
        const rect = player.getBoundingClientRect();
        const clientX = Math.round(rect.left + rect.width / 2) + (Date.now() % 7);
        const clientY = Math.round(rect.top + rect.height / 2);
        send(player.getRootNode().elementFromPoint?.(clientX, clientY) || player, 'move', { clientX, clientY });
      }
      return players.length > 0;
    }
    function send(element, what, how) {
      const all = { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 1, pointerType: 'mouse', ...how };
      element.dispatchEvent(new PointerEvent('pointer' + what, all));
      element.dispatchEvent(new MouseEvent('mouse' + what, all));
    }
    /** Takes the letters away. What had this label gets the caret, or is pressed, unless it is only a link to open. */
    function take(label, how) {
      const element = letters.get(label)?.elements[0];
      const wasShowing = isShowing();
      clear();
      if (!element) return { wasShowing };
      if (how === 'open') return { isTaken: true };
      if (!isTop) window.focus();
      element.focus?.({ preventScroll: true });
      if (how === 'press') {
        const rect = element.getBoundingClientRect();
        const at = { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
        send(element, 'move', at);
        // Menus often open as the button goes down, before there is a click.
        send(element, 'down', { ...at, buttons: 1, detail: 1 });
        send(element, 'up', { ...at, detail: 1 });
        element.click?.();
      }
      let active = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      return { caret: active && kindOf(active), isTaken: true };
    }
    return { clear, draw, isShowing, light, lookAgain, prepare, take, version: runtimeVersion };
  })();
}
