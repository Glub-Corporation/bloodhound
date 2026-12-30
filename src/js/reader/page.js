// Runs in the reader's own page, after allowed.js, in an isolated world. The page itself runs no scripts.
// It builds the article from plain data, one element at a time. Nothing here ever parses HTML.
(() => {
  const SIZES = [16, 18, 20, 22, 25, 28, 32]; // pixels
  const WIDTHS = [24, 29, 34, 41, 50]; // em, so a line keeps its number of words when the text grows
  /** Ids from the article get a prefix, so none can pass for something of ours. */
  const ID = 'article-';
  const send = (message) => houndHost(JSON.stringify(message));
  let look = { size: 2, width: 2 };

  function build(parts, parent) {
    for (const part of parts) {
      if (typeof part === 'string') {
        parent.append(part);
        continue;
      }
      const [tag, attributes, ...children] = part;
      let element;
      if (TAGS.has(tag)) element = document.createElement(tag);
      else if (MATH.has(tag)) element = document.createElementNS(MATH_NAMESPACE, tag);
      else continue;
      decorate(element, tag, attributes);
      build(children, element);
      parent.append(element);
    }
  }

  function decorate(element, tag, { dir, height, href, id, jump, src, width, ...rest }) {
    if (id) element.id = ID + id;
    if (dir) element.dir = dir;
    if (tag === 'a' && webAddress(href)) {
      element.href = webAddress(href);
      if (jump) element.dataset.jump = jump;
    }
    if (tag === 'img') {
      element.decoding = 'async';
      element.loading = 'lazy';
      element.alt = String(rest.alt ?? '');
      if (width && height) {
        element.width = width;
        element.height = height;
      }
      element.src = pictureAddress(src) ?? '';
    }
    if (tag === 'details') element.open = true;
    for (const name of ['colSpan', 'rowSpan', 'start']) {
      if (rest[name] && name in element) element[name] = rest[name];
    }
  }

  const line = (tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };

  function applyLook(next) {
    const step = (value, steps) => Math.max(0, Math.min(steps.length - 1, Math.trunc(value) || 0));
    look = { size: step(next.size, SIZES), width: step(next.width, WIDTHS) };
    document.documentElement.style.setProperty('--size', `${SIZES[look.size]}px`);
    document.documentElement.style.setProperty('--width', `${WIDTHS[look.width]}em`);
  }

  const BLOCKS = 'article :is(p, li, h1, h2, h3, h4, h5, h6, pre, tr, dt, dd, img)';
  /** Where the eyes are: a little below the top of the window. */
  const readingLine = () => Math.min(120, innerHeight / 4);

  /** The place in the text: 0 for the top, or 1 + the number of the paragraph + how far into it.
      A share of the height would move with every picture that is not loaded yet. */
  function getPlace() {
    if (scrollY <= 0) return 0;
    const at = readingLine();
    const blocks = document.querySelectorAll(BLOCKS);
    for (let index = 0; index < blocks.length; index += 1) {
      const { bottom, height, top } = blocks[index].getBoundingClientRect();
      if (bottom > at) return 1 + index + Math.max(0, Math.min(0.999, (at - top) / height));
    }
    return 1 + blocks.length;
  }

  function goToPlace(place) {
    if (!(place >= 1)) return;
    const blocks = document.querySelectorAll(BLOCKS);
    const index = Math.floor(place) - 1;
    const box = blocks[Math.min(index, blocks.length - 1)]?.getBoundingClientRect();
    if (!box) return;
    const top = box.top + (place % 1) * box.height - readingLine();
    scrollBy({ behavior: 'instant', top });
  }

  /** Change the look and keep the line that is being read where it is. */
  function changeLook(next) {
    const before = { ...look };
    const place = getPlace();
    applyLook(next);
    goToPlace(place);
    if (look.size !== before.size || look.width !== before.width) send({ k: 'look', ...look });
  }

  globalThis.__houndRead = (text, savedLook, place) => {
    const { body, byline, dir, lang, site, title } = JSON.parse(text);
    const article = document.querySelector('article');
    if (dir) article.dir = dir;
    if (lang) article.lang = lang;
    document.title = title;
    article.append(line('p', 'site', site), line('h1', 'title', title));
    if (byline) article.append(line('p', 'byline', byline));
    build(body, article);
    for (const link of article.querySelectorAll('a[data-jump]')) {
      // A note further down is only a jump when the reader has it. Otherwise the page itself goes there.
      let name = link.dataset.jump;
      try {
        name = decodeURIComponent(name);
      } catch {
        // Not encoded, so it is the name as it stands.
      }
      if (document.getElementById(ID + name)) link.setAttribute('href', `#${encodeURIComponent(ID + name)}`);
    }
    applyLook(savedLook);
    goToPlace(place);
    send({ k: 'ready' });
    // Frames only come once the reader is on screen, so the page under it can stay until this is drawn.
    requestAnimationFrame(() => requestAnimationFrame(() => send({ k: 'drawn' })));
  };

  // Links are followed by the page the article came from: same referrer, same branching, same history.
  const onLink = (event) => {
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement && node.href);
    if (!link || event.button > 1) return;
    if (link.getAttribute('href').startsWith('#') && event.button === 0) return;
    event.preventDefault();
    const anew = event.button === 1 || event.ctrlKey || event.shiftKey || event.metaKey;
    send({ anew, href: link.href, k: 'link' });
  };
  addEventListener('click', onLink, true);
  addEventListener('auxclick', onLink, true);

  // The back button of a mouse.
  addEventListener(
    'mouseup',
    (event) => {
      if (event.button !== 3) return;
      event.preventDefault();
      send({ k: 'back' });
    },
    true,
  );

  addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const { size, width } = look;
    if (event.key === '.') changeLook({ size: size + 1, width });
    else if (event.key === ',') changeLook({ size: size - 1, width });
    else if (event.key === '>') changeLook({ size, width: width + 1 });
    else if (event.key === '<') changeLook({ size, width: width - 1 });
    else return;
    event.preventDefault();
  });

  // Not a timer: those never run in a page that has scripts turned off.
  addEventListener('scrollend', () => send({ k: 'place', v: getPlace() }));

  send({ k: 'hello', top: true });
  // Not sooner: without the stylesheet the text would flash, and the reading place would be wrong.
  addEventListener('load', () => send({ k: 'load' }), { once: true });
})();
