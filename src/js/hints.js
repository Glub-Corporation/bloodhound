// Runs in every frame of the page, after deep.js. Draws letters on what can be clicked, and presses what was picked.
// It stays in the page between keys, as `window.BloodhoundHints`.
function hints() {
  const runtimeVersion = 10;
  if (window.BloodhoundHints && window.BloodhoundHints.version === runtimeVersion) {
    return;
  }
  document.querySelectorAll('[data-hound-hint]').forEach((marker) => marker.remove());
  window.BloodhoundHints = (() => {
    const alphabet = 'ASDFGHJKLQWERTYUIOPZXCVBNM';
    const id = Math.random().toString(36).slice(2);
    const isTop = window === window.top;
    let layer = null;
    // What faded the page for the letters before these. It goes when these are drawn, so that
    // changing from one key's letters to the other's does not flash.
    let faded = null;
    let shade = null;
    // `paper` and `ink` are colors, and `isInk` is the print of the theme Blood.
    let look = { ink: '#0b1420', isInk: false, paper: '#8ec5ff' };
    let typed = '';
    let frame = 0;
    let markers = [];
    let targets = [];

    function getLabelLength(count) {
      let capacity = alphabet.length;
      let length = 1;
      while (count > capacity) {
        length += 1;
        capacity *= alphabet.length;
      }
      return length;
    }
    function labelFor(index, length) {
      let value = index;
      let label = '';
      for (let position = 0; position < length; position += 1) {
        label = alphabet[value % alphabet.length] + label;
        value = Math.floor(value / alphabet.length);
      }
      return label;
    }
    let revealed = [];
    let nudging = 0;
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
      layer = faded = shade = null;
      typed = '';
      document.querySelectorAll('[data-hound-hint]').forEach((marker) => marker.remove());
      markers = [];
      targets = [];
    }
    function isVisible(element) {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      const isInViewport = rect.bottom > 0 && rect.right > 0 && rect.top < viewportHeight && rect.left < viewportWidth;
      return rect.width > 0 && rect.height > 0 && isInViewport && style.visibility !== 'hidden' && style.display !== 'none';
    }
    const parentOf = (node) => node.assignedSlot || node.parentElement || node.getRootNode().host || null;
    const isInside = (node, ancestor) => {
      for (; node; node = parentOf(node)) if (node === ancestor) return true;
      return false;
    };
    // What is left of a box after every scrolling or cut-off box around it, or null.
    function cutOff(element, rect) {
      let left = Math.max(rect.left, 0);
      let top = Math.max(rect.top, 0);
      let right = Math.min(rect.right, innerWidth || rect.right);
      let bottom = Math.min(rect.bottom, innerHeight || rect.bottom);
      let position = element.nodeType === 1 ? getComputedStyle(element).position : 'static';
      for (let node = parentOf(element); node; node = parentOf(node)) {
        // These two hand what they cut off to the window.
        if (node === document.body || node === document.documentElement) break;
        const style = getComputedStyle(node);
        const holds = (style.transform || 'none') !== 'none' || (style.filter || 'none') !== 'none';
        if (position === 'fixed' && !holds) continue;
        if (position === 'absolute' && !holds && style.position === 'static') continue;
        position = style.position;
        const cutsX = /hidden|clip|auto|scroll/.test(style.overflowX);
        const cutsY = /hidden|clip|auto|scroll/.test(style.overflowY);
        if (!cutsX && !cutsY) continue;
        const box = node.getBoundingClientRect();
        if (cutsX) [left, right] = [Math.max(left, box.left), Math.min(right, box.right)];
        if (cutsY) [top, bottom] = [Math.max(top, box.top), Math.min(bottom, box.bottom)];
      }
      // Less than this is text for screen readers.
      return right - left < 3 || bottom - top < 3 ? null : { bottom, left, right, top };
    }
    function hitAt(x, y) {
      let hit = document.elementFromPoint(x, y);
      for (let inner; (inner = hit?.shadowRoot?.elementFromPoint(x, y)) && inner !== hit; ) hit = inner;
      return hit;
    }
    const isSeeThrough = (element) => {
      for (let node = element; node; node = parentOf(node)) {
        if (Number(getComputedStyle(node).opacity) <= 0.1) return true;
      }
      return false;
    };
    // Whether a click there would reach the element, and not something that lies over it.
    function isReached(element, box) {
      if (!document.elementFromPoint) return true;
      const letsThrough = getComputedStyle(element).pointerEvents === 'none';
      const across = Math.min(4, (box.right - box.left) / 4);
      const down = Math.min(4, (box.bottom - box.top) / 4);
      const points = [
        [(box.left + box.right) / 2, (box.top + box.bottom) / 2],
        [box.left + across, box.top + down],
        [box.right - across, box.top + down],
        [box.left + across, box.bottom - down],
        [box.right - across, box.bottom - down]
      ];
      const own = element.getBoundingClientRect();
      // The floating name of a field, or the drawn box over a real one, is the same thing to the reader.
      const [wider, higher] = element.matches('input, select, textarea') ? [80, 48] : [24, 24];
      return points.some(([x, y]) => {
        const hit = hitAt(x, y);
        if (!hit) return false;
        if (isInside(hit, element) || leadsToSame(hit, element)) return true;
        if (letsThrough) return !isSeeThrough(element);
        if (isInside(element, hit)) return false;
        if ([...(element.labels || [])].some((label) => isInside(hit, label))) return true;
        let shared = parentOf(hit);
        while (shared && !isInside(element, shared)) shared = parentOf(shared);
        if (!shared) return false;
        const around = shared.getBoundingClientRect();
        return around.width <= own.width + wider && around.height <= own.height + higher;
      });
    }
    // What can be seen in an element: its text and the boxes in it, but not text for screen readers.
    function contentRects(element) {
      const range = document.createRange();
      if (!range.getClientRects) return [];
      const seen = [];
      const nodes = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      for (let looked = 0; looked < 80 && seen.length < 12 && nodes.nextNode(); looked += 1) {
        const node = nodes.currentNode;
        const isText = node.nodeType === 3;
        if (isText ? !node.data.trim() : node.parentNode !== element) continue;
        const holder = isText ? node.parentElement : node;
        if (getComputedStyle(holder).visibility === 'hidden' || isSeeThrough(holder)) continue;
        if (isText) range.selectNodeContents(node);
        for (const box of (isText ? range : node).getClientRects()) {
          const cut = cutOff(node, box);
          if (cut) seen.push({ ...cut, isText, height: cut.bottom - cut.top, width: cut.right - cut.left });
        }
      }
      return seen;
    }
    // The part of a box that nothing lies over, such as the fixed header of the page.
    function uncovered(element, box) {
      if (!box || !document.elementFromPoint) return box;
      const x = (box.left + box.right) / 2;
      const isCovered = (y) => {
        const hit = hitAt(x, y);
        return Boolean(hit) && !isInside(hit, element) && !isInside(element, hit);
      };
      const seen = [(box.top + box.bottom) / 2, box.bottom - 1, box.top + 1].find((y) => !isCovered(y));
      if (seen === undefined) return box;
      const edge = (y) => {
        if (!isCovered(y)) return null;
        let [covered, free] = [y, seen];
        while (Math.abs(free - covered) > 1) {
          const between = (free + covered) / 2;
          if (isCovered(between)) covered = between;
          else free = between;
        }
        return free;
      };
      return { ...box, bottom: edge(box.bottom - 1) ?? box.bottom, top: edge(box.top + 1) ?? box.top };
    }
    const boxesOf = (element) => {
      const own = element.getClientRects ? [...element.getClientRects()] : [];
      return own.length ? own : [element.getBoundingClientRect()];
    };
    // What stays bright. The box of a link around a picture can be empty, and that of a link in a
    // sentence is in pieces.
    function litBoxes(element) {
      const own = boxesOf(element);
      const isWhole = element.matches('input, select, textarea') || own.some((box) => box.width * box.height > 1500);
      // Even one that is not empty can be no more than a strip across its picture.
      const pictures = [...element.querySelectorAll('img, video, canvas')]
        .filter((picture) => isVisible(picture) && !isSeeThrough(picture))
        .map((picture) => picture.getBoundingClientRect());
      return [...own, ...pictures, ...(isWhole ? [] : contentRects(element))]
        .filter((box) => box.width > 2 && box.height > 2)
        .map((box) => uncovered(element, cutOff(element, box)))
        .filter(Boolean);
    }
    // What the letter of an element goes at, or null when there is nothing to see or to click.
    function findSpot(element) {
      if (!isVisible(element)) {
        // The box of a link around a picture can be empty.
        if (!isLink(element) || getComputedStyle(element).visibility === 'hidden') return null;
      }
      const boxes = boxesOf(element);
      const contents = element.matches('input, select, textarea') ? [] : contentRects(element);
      for (const rect of [...boxes, ...contents]) {
        const whole = cutOff(element, rect);
        if (!whole || !isReached(element, whole)) continue;
        const box = uncovered(element, whole);
        // Some links are mostly empty space, and the letter belongs at the words.
        const inside = contents.filter((content) =>
          content.width > 2 && content.height > 2 &&
          content.left < box.right && content.right > box.left &&
          content.top < box.bottom && content.bottom > box.top
        );
        const line = inside.find((content) => content.isText && content.height > (box.bottom - box.top) * 0.8);
        const words = line || inside[0];
        const isLine = Boolean(line);
        return words && (isLine || box.bottom - box.top < 24 || words.left - box.left > 24 || words.top - box.top > 14)
          ? { bottom: words.bottom, isLine, left: words.left, right: words.right, top: words.top }
          : box;
      }
      return null;
    }
    function isEditable(element) {
      if (element instanceof HTMLElement && element.isContentEditable) return true;
      if (element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
        return !element.disabled;
      }
      if (!(element instanceof HTMLInputElement)) return false;
      return ![
        'button',
        'checkbox',
        'color',
        'file',
        'hidden',
        'image',
        'radio',
        'range',
        'reset',
        'submit'
      ].includes(element.type.toLowerCase()) && !element.readOnly && !element.disabled;
    }
    const isLink = (element) => element instanceof HTMLAnchorElement && Boolean(element.href);
    // Some links only do something on their page, as a button would. They have no page to open in a tile.
    const leadsToPage = (element) =>
      isLink(element) &&
      ['http:', 'https:', 'file:'].includes(element.protocol) &&
      !/^\s*#/.test(element.getAttribute('href'));
    const addressOf = (link) => link.href.replace(/\/(?=$|[?#])/, '');
    // Many cards have a link stretched over all of them, on top of the title that leads there too.
    function leadsToSame(hit, element) {
      if (!leadsToPage(element)) return false;
      for (let node = hit; node; node = parentOf(node)) {
        if (leadsToPage(node)) return addressOf(node) === addressOf(element);
      }
      return false;
    }
    const isStretched = (element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return box.width * box.height > 20000 && style.backgroundImage === 'none' &&
        ['transparent', 'rgba(0, 0, 0, 0)'].includes(style.backgroundColor) && !contentRects(element).length;
    };
    // The title of the card that a link is stretched over, where that is no link itself.
    function titleUnder(element) {
      const box = element.getBoundingClientRect();
      // Its own parent, not the web component that shows both: the title is beside it there.
      const titles = (element.parentElement || parentOf(element))?.querySelectorAll('h1, h2, h3, h4, h5, [role="heading"], [slot="title"]') || [];
      return [...titles].find((title) => overlap(box, title.getBoundingClientRect()) && titleBox(title)) || null;
    }
    const titleBox = (title) => {
      const box = uncovered(title, contentRects(title)[0] || null);
      return box && { ...box, isLine: true };
    };
    // Mail and other apps have links without an address, such as each message of a list. They are
    // clicked where they are, as they cannot open in a tile.
    const leadsOn = (element) => leadsToPage(element) || (!isLink(element) && element.matches('[role="link"]'));
    // Every letter is under one of the two keys: what leads on, or everything else to press.
    const native = 'a, button, input, select, textarea, summary';
    const actions = [
      'button',
      'input:not([type="hidden"])',
      'select',
      'textarea',
      'summary',
      'audio[controls]',
      'video[controls]',
      '[contenteditable]:not([contenteditable="false"])',
      '[onclick]',
      ...['button', 'checkbox', 'combobox', 'menuitem', 'menuitemcheckbox', 'menuitemradio',
        'option', 'radio', 'searchbox', 'slider', 'switch', 'tab', 'textbox', 'treeitem'
      ].map((role) => '[role="' + role + '"]')
    ].join(',');
    function isAction(element) {
      if (leadsOn(element)) return false;
      if (isLink(element)) return true;
      if (element.matches(actions)) return true;
      // The box itself is often hidden behind a drawn one. Its label still works.
      const box = element instanceof HTMLLabelElement ? element.control : null;
      return Boolean(box) && ['checkbox', 'file', 'radio'].includes(box.type) && !findSpot(box);
    }
    // Many pages make a button of anything, and only the mouse pointer tells.
    function looksClickable(element) {
      if (isLink(element) || leadsOn(element) || element instanceof HTMLLabelElement || getComputedStyle(element).cursor !== 'pointer') return false;
      if (isSeeThrough(element)) return false;
      const parent = parentOf(element);
      // Inside something else to press, the pointer is that one's. Only what the Tab key stops at is
      // more: a script gives -1 to every cell of a table.
      return element.tabIndex >= 0 || (Boolean(parent) && getComputedStyle(parent).cursor !== 'pointer');
    }
    function isSameBox(left, right) {
      const a = left.getBoundingClientRect();
      const b = right.getBoundingClientRect();
      return ['left', 'top', 'right', 'bottom'].every((side) => Math.abs(a[side] - b[side]) <= 12);
    }
    // A link around a message and its attachments, and in it the one of the message alone.
    function isSameStart(left, right) {
      const a = left.getBoundingClientRect();
      const b = right.getBoundingClientRect();
      return ['left', 'top', 'right'].every((side) => Math.abs(a[side] - b[side]) <= 12);
    }
    function getTargets(target) {
      const isWanted = target === 'action' ? isAction : leadsOn;
      const guesses = new Set();
      const spots = new Map();
      const links = [];
      for (const element of deepElements()) {
        if (target === 'action' && leadsOn(element) && isVisible(element)) links.push(element);
        const isSure = isWanted(element);
        if (!isSure && (target !== 'action' || !isVisible(element) || !looksClickable(element))) continue;
        const spot = findSpot(element);
        if (!spot) continue;
        spots.set(element, spot);
        if (!isSure) guesses.add(element);
      }
      const found = [...spots.keys()];
      // A component and the control inside it are one thing, and the control is what works.
      const all = new Set(found);
      const wrappers = new Set();
      for (const element of found) {
        for (let node = element; (node = parentOf(node)); ) {
          if (!all.has(node)) continue;
          if (guesses.has(element) && !guesses.has(node)) wrappers.add(element);
          else if (node.matches(native)) continue;
          else if (isSameBox(node, element) || (leadsOn(node) && isSameStart(node, element))) wrappers.add(node);
        }
      }
      // A card or a button that is only there around a link, or in it, is that link.
      for (const link of links) {
        for (let node = link; (node = parentOf(node)); ) {
          if (all.has(node) && isSameBox(node, link)) wrappers.add(node);
          if (!guesses.has(node) || wrappers.has(node)) continue;
          wrappers.add(node);
          // So are the cells of its row, wherever they show the pointer.
          if (node.getBoundingClientRect().height > innerHeight / 2) continue;
          for (const guess of guesses) if (guess.tabIndex < 0 && isInside(guess, node)) wrappers.add(guess);
        }
      }
      for (const element of links.length ? found : []) {
        const link = links.find((candidate) => candidate !== element && candidate.contains(element));
        if (link && (guesses.has(element) || isSameBox(element, link))) wrappers.add(element);
      }
      // A picture and a name that lead to the same page are one thing with one letter, and so are the
      // pieces of a sentence with another link in it. The same link further on is worth its own.
      const entries = [];
      const byAddress = new Map();
      const pages = found.filter((element) => leadsToPage(element) && !wrappers.has(element));
      // There is nothing to see of a stretched link, so the letter goes to what is under it.
      const isStandIn = (element) => {
        if (!isStretched(element)) return false;
        const box = element.getBoundingClientRect();
        const spot = spots.get(element);
        // Only the edge of a card, at the end of the screen.
        if (box.height > 80 && spot.bottom - spot.top < 40) return true;
        return pages.some((other) => other !== element && addressOf(other) === addressOf(element) &&
          overlap(box, other.getBoundingClientRect()) && !isStretched(other));
      };
      for (const element of found) {
        if (wrappers.has(element)) continue;
        const entry = { also: [], element, label: '', spot: spots.get(element) };
        if (leadsToPage(element)) {
          const title = isStretched(element) ? titleUnder(element) : null;
          const isLinked = title && pages.some((other) => other !== element && addressOf(other) === addressOf(element) &&
            overlap(title.getBoundingClientRect(), other.getBoundingClientRect()) && !isStretched(other));
          if (title && !isLinked) {
            entries.push({ ...entry, spot: titleBox(title), title });
            continue;
          }
          if (isStandIn(element)) continue;
          const address = addressOf(element);
          const same = byAddress.get(address) || [];
          const first = same.find((other) => isNear(other.element, element));
          if (first) {
            first.also.push(element);
            continue;
          }
          byAddress.set(address, [...same, entry]);
        }
        entries.push(entry);
      }
      return entries;
    }
    function isNear(left, right) {
      // The pieces of a sentence can have a long link between them.
      const isPiece = left.parentNode === right.parentNode;
      return litBoxes(left).some((a) => litBoxes(right).some((b) =>
        (isPiece || Math.max(a.left, b.left) - Math.min(a.right, b.right) <= 40) &&
        Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom) <= 40));
    }
    // A frame cannot tell where it is on the page, or whether it shows at all. The engine can.
    function onScreen(entries) {
      if (isTop || !entries.length) return entries;
      return new Promise((resolve) => {
        const observer = new IntersectionObserver((seen) => finish(
          new Set(seen.filter((entry) => entry.isIntersecting).map((entry) => entry.target))
        ));
        const finish = (seen) => {
          observer.disconnect();
          resolve(entries.filter(({ element }) => seen.has(element)));
        };
        entries.forEach(({ element }) => observer.observe(element));
        setTimeout(finish, 200, new Set());
      });
    }
    // Players put their controls away until the mouse moves over them.
    function nudgePlayers() {
      const players = deepElements().filter((element) => element.matches('video') && isVisible(element));
      for (const player of players) {
        const rect = player.getBoundingClientRect();
        const clientX = Math.round(rect.left + rect.width / 2) + (Date.now() % 7);
        const clientY = Math.round(rect.top + rect.height / 2);
        const top = player.getRootNode().elementFromPoint?.(clientX, clientY) || player;
        moveMouse(top, clientX, clientY);
      }
      return players.length > 0;
    }
    function moveMouse(element, clientX, clientY) {
      const how = { bubbles: true, cancelable: true, clientX, clientY, composed: true };
      if (window.PointerEvent) {
        element.dispatchEvent(new PointerEvent('pointermove', { ...how, isPrimary: true, pointerId: 1, pointerType: 'mouse' }));
      }
      element.dispatchEvent(new MouseEvent('mousemove', how));
    }
    // A letter on something that only shows under the mouse would be a letter on nothing.
    function reveal(element) {
      // What cannot be clicked either is not waiting for the mouse, but closed.
      if (getComputedStyle(element).pointerEvents === 'none') return;
      for (let node = element; node; node = node.parentElement || node.getRootNode().host) {
        // A box that is see-through itself has a drawn one in its place.
        if (node.matches('input, select, textarea')) continue;
        if (Number(getComputedStyle(node).opacity) > 0.1) continue;
        // An animation leaves the styles of the page alone, and ends without a trace.
        const shown = node.animate?.({ opacity: [1, 1] }, { duration: 1, fill: 'both' });
        if (shown) revealed.push(shown);
      }
    }
    async function prepare(target, colors) {
      const before = layer || faded;
      layer = faded = null;
      clear();
      faded = before;
      look = colors;
      if (target === 'action' && nudgePlayers()) {
        await new Promise((resolve) => setTimeout(resolve, 60));
        // They would put them away again while the letters are being read.
        nudging = setInterval(nudgePlayers, 1000);
      }
      targets = await onScreen(getTargets(target));
      return { count: targets.length, id, isTop };
    }
    // Pages style every svg and span of theirs. In a shadow root those rules do not reach.
    function drawShade() {
      const host = document.createElement('div');
      host.style.cssText = 'all: initial; position: fixed; inset: 0; pointer-events: none';
      const make = (name, attributes, parent) => {
        const made = document.createElementNS('http://www.w3.org/2000/svg', name);
        for (const [key, value] of Object.entries(attributes)) made.setAttribute(key, value);
        parent.append(made);
        return made;
      };
      const svg = make('svg', { height: '100%', width: '100%' }, host.attachShadow({ mode: 'open' }));
      svg.style.cssText = 'position: absolute; inset: 0';
      const mask = make('mask', { id: 'lit', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: '100%', height: '100%' }, svg);
      make('rect', { fill: '#fff', height: '100%', width: '100%' }, mask);
      const holes = make('g', { fill: '#000' }, mask);
      make('rect', { fill: '#05080c', 'fill-opacity': 0.64, height: '100%', mask: 'url(#lit)', width: '100%' }, svg);
      layer.append(host);
      if (!faded) host.animate?.({ opacity: [0, 1] }, { duration: 90 });
      const hole = (box, around) => make('rect', {
        height: box.bottom - box.top + around * 2,
        rx: around,
        width: box.right - box.left + around * 2,
        x: box.left - around,
        y: box.top - around
      }, holes);
      return (frames, boxes) => {
        holes.replaceChildren();
        frames.forEach((box) => hole(box, 0));
        boxes.forEach((box) => hole(box, 3));
      };
    }
    const overlap = (left, right) =>
      Math.min(left.right, right.right) - Math.max(left.left, right.left) > 5 &&
      Math.min(left.bottom, right.bottom) - Math.max(left.top, right.top) > 3;
    // Beside a line of text, so that all of it can be read, and on the corner of anything larger.
    function placeMarker(entry, words) {
      const { spot, size } = entry;
      const at = (left, top) => ({ bottom: top + size.height, left, right: left + size.width, top });
      const height = spot.bottom - spot.top;
      const corner = at(
        Math.min(Math.max(1, spot.left - size.width * 0.6), innerWidth - size.width - 1),
        Math.min(Math.max(1, spot.top - 8), innerHeight - size.height - 1)
      );
      if (height >= (spot.isLine ? 40 : 24)) return corner;
      // The dots under a row of pictures are smaller than a letter.
      if (height < 12 && spot.right - spot.left < 24) {
        const below = at((spot.left + spot.right - size.width) / 2, spot.bottom + 4);
        return below.left < 1 || below.bottom > innerHeight ? corner : below;
      }
      const isFree = (box) => box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
        !words.some((other) => other.entry !== entry && overlap(box, other.spot));
      const line = (spot.top + spot.bottom - size.height) / 2;
      const before = at(spot.left - size.width - 2, line);
      if (isFree(before)) return before;
      // At the edge of the page. Never next to another link, or it could be the letter of either.
      const after = at(spot.right + 3, line);
      return isFree({ ...after, right: after.right + 16 }) ? after : corner;
    }
    const spotOf = ({ element, title }) =>
      !element.isConnected ? null : title ? titleBox(title) : findSpot(element);
    function place(isMoved) {
      if (!layer) return;
      if (isMoved) for (const entry of targets) entry.spot = spotOf(entry);
      const shown = targets.filter((entry) => entry.spot);
      for (const entry of targets) entry.marker.style.visibility = entry.spot ? 'visible' : 'hidden';
      const words = shown.flatMap((entry) =>
        [entry.spot, ...entry.also.map(findSpot)].filter(Boolean).map((spot) => ({ entry, spot })));
      const taken = [];
      for (const entry of shown) {
        let spot = placeMarker(entry, words);
        // One on top of another would hide it. The next free place is below.
        for (let tries = 0; tries < 4 && taken.some((other) => overlap(spot, other)); tries += 1) {
          const top = spot.top + entry.size.height + 3;
          if (top + entry.size.height > innerHeight) break;
          spot = { ...spot, bottom: top + entry.size.height, top };
        }
        taken.push(spot);
        entry.place = spot;
        entry.marker.style.left = entry.place.left + 'px';
        entry.marker.style.top = entry.place.top + 'px';
      }
      // Every frame fades itself, so the page around it leaves it out.
      const frames = deepElements().filter((element) =>
        element.matches('iframe, frame') && isVisible(element) && !isSeeThrough(element));
      shade(
        frames.map((element) => uncovered(element, cutOff(element, element.getBoundingClientRect()))).filter(Boolean),
        shown.filter((entry) => entry.label.startsWith(typed)).flatMap((entry) =>
          entry.title ? contentRects(entry.title) : [entry.element, ...entry.also].flatMap(litBoxes))
      );
    }
    // The page can still scroll under the letters, with the wheel or by itself.
    function follow() {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        place(true);
      });
    }
    function draw(firstLabels, count) {
      if (!(id in firstLabels)) return clear();
      const labelLength = getLabelLength(count);
      targets.forEach(({ element }) => reveal(element));
      layer = document.createElement('div');
      layer.style.cssText = 'all: initial; position: fixed; inset: 0; display: block; margin: 0; ' +
        'padding: 0; border: 0; width: auto; height: auto; overflow: visible; background: none; pointer-events: none';
      document.documentElement.append(layer);
      // Above a dialog of the page, which nothing else can be.
      if (layer.showPopover) {
        layer.popover = 'manual';
        layer.showPopover();
      }
      shade = drawShade();
      targets.forEach((entry, index) => {
        const label = labelFor(firstLabels[id] + index, labelLength);
        entry.label = label;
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
          'border-radius: ' + (look.isInk ? '1px' : '4px'),
          'background: ' + look.paper,
          'color: ' + look.ink,
          'font: 700 13px/1.15 ' + (look.isInk ? 'Consolas, monospace' : '"Segoe UI", system-ui, sans-serif'),
          'letter-spacing: .03em',
          'text-align: center',
          'white-space: nowrap',
          // Dark in every theme, so that it shows on any page.
          'box-shadow: 0 0 0 1.5px #0a0a0a'
        ].join(';');
        marker.attachShadow({ mode: 'closed' }).append(cap);
        marker.dataset.houndHint = label;
        layer.append(marker);
        markers.push(marker);
        entry.marker = marker;
      });
      // All at once: reading a size after each letter would lay the page out again every time.
      for (const entry of targets) {
        entry.size = { height: entry.marker.offsetHeight, width: entry.marker.offsetWidth };
      }
      place(false);
      faded?.remove();
      faded = null;
      addEventListener('pointerdown', clear, { capture: true, once: true });
      addEventListener('scroll', follow, { capture: true, passive: true });
      addEventListener('resize', follow);
      if (!isTop) return null;
      const inTheWay = (isThere) => targets.filter(({ place: at }) =>
        at && Math.abs((at.left + at.right) / 2 - innerWidth / 2) < 220 && isThere(at)).length;
      const bottom = inTheWay((at) => at.bottom > innerHeight - 72);
      return { isBottomBusy: bottom > inTheWay((at) => at.top < 72) };
    }
    function start(target) {
      clear();
      targets = getTargets(target);
      draw({ [id]: 0 }, targets.length);
      return targets.length;
    }
    const isShowing = () => targets.length > 0;
    function press(element) {
      const rect = element.getBoundingClientRect();
      moveMouse(element, rect.left + rect.width / 2, rect.top + rect.height / 2);
      // Menus often open as the button goes down, before there is a click.
      for (const [type, buttons] of [['pointerdown', 1], ['mousedown', 1], ['pointerup', 0], ['mouseup', 0]]) {
        const Kind = type.startsWith('pointer') ? window.PointerEvent : MouseEvent;
        if (Kind) element.dispatchEvent(new Kind(type, {
          bubbles: true,
          button: 0,
          buttons,
          cancelable: true,
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
          composed: true,
          detail: 1,
          isPrimary: true,
          pointerId: 1,
          pointerType: 'mouse'
        }));
      }
      element.click?.();
    }
    function hasFocusedField() {
      let active = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      return Boolean(active) && isEditable(active);
    }
    function pick(query, target) {
      const normalized = String(query || '').toUpperCase();
      const match = targets.find((entry) => entry.label === normalized);
      const hasLongerPrefix = targets.some((entry) => entry.label !== normalized && entry.label.startsWith(normalized));
      markers.forEach((marker) => {
        marker.style.opacity = marker.dataset.houndHint && marker.dataset.houndHint.startsWith(normalized) ? '1' : '.25';
      });
      if (!match || hasLongerPrefix) {
        // What the next letter can still reach stays bright. A letter that nobody has is taken back.
        if (typed !== normalized && (!normalized || hasLongerPrefix)) {
          typed = normalized;
          place(false);
        }
        return null;
      }
      const element = match.element;
      const result = {
        href: target !== 'action' && isLink(element) ? element.href : undefined,
        tagName: element.tagName
      };
      clear();
      if (result.href) return result;
      if (!isTop) window.focus();
      if ('focus' in element) element.focus({ preventScroll: true });
      let editable = isEditable(element);
      if (!editable) {
        press(element);
        // A component can hand the caret on to a field that it keeps to itself.
        editable = !element.matches(native) && hasFocusedField();
      }
      return editable ? { ...result, isEditable: true } : result;
    }
    /** Whether no label here starts with these letters, so that the last of them can be taken back. */
    function missed(query) {
      const normalized = String(query || '').toUpperCase();
      return targets.some((entry) => entry.label.startsWith(normalized))
        ? null
        : { isMiss: true, isOver: targets.length === 0 };
    }
    return { clear, draw, isShowing, missed, pick, prepare, start, version: runtimeVersion };
  })();
}
