// Runs in the reader's own page, after allowed.js, in an isolated world. The page itself runs no scripts.
// It builds the article from plain data, one element at a time. Nothing here ever parses HTML. What to show, and how, is
// decided in `article.blood` and `reading.blood`: this measures and applies.
(() => {
  /** Ids from the article get a prefix, so none can pass for something of ours. */
  const ID = 'article-';
  const send = (message) => houndHost(JSON.stringify(message));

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

  function decorate(element, tag, { alt, dir, href, id, jump, src, ...numbers }) {
    if (id) element.id = ID + id;
    if (dir) element.dir = dir;
    if (tag === 'a' && webAddress(href)) element.href = jump ? `#${encodeURIComponent(ID + jump)}` : webAddress(href);
    if (tag === 'img') {
      element.decoding = 'async';
      element.loading = 'lazy';
      element.alt = alt ?? '';
      element.src = pictureAddress(src) ?? '';
    }
    if (tag === 'details') element.open = true;
    for (const name of ['colSpan', 'rowSpan', 'start', 'width', 'height']) {
      if (numbers[name] && name in element) element[name] = numbers[name];
    }
  }

  const line = (tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };

  const blocks = () =>
    document.querySelectorAll('article :is(p, li, h1, h2, h3, h4, h5, h6, pre, tr, dt, dd, img)');
  /** Where the eyes are: a little below the top of the window. */
  const readingLine = () => Math.min(120, innerHeight / 4);

  /** What `reading.place_of` needs to know where the reader is. */
  function measure() {
    const at = readingLine();
    const all = blocks();
    let block = 0;
    let box;
    for (; block < all.length; block += 1) {
      box = all[block].getBoundingClientRect();
      if (box.bottom > at) return { block, height: box.height, into: at - box.top, y: scrollY };
    }
    return { block, height: 0, into: 0, y: scrollY };
  }

  globalThis.__houndLook = ({ size, width }, place) => {
    document.documentElement.style.setProperty('--size', size);
    document.documentElement.style.setProperty('--width', width);
    if (!place) return;
    const all = blocks();
    const box = all[Math.min(place.block, all.length - 1)]?.getBoundingClientRect();
    if (box) scrollBy({ behavior: 'instant', top: box.top + place.part * box.height - readingLine() });
  };

  globalThis.__houndRead = (text, look, place) => {
    const { body, byline, dir, lang, site, title } = JSON.parse(text);
    const article = document.querySelector('article');
    if (dir) article.dir = dir;
    if (lang) article.lang = lang;
    document.title = title;
    article.append(line('p', 'site', site), line('h1', 'title', title));
    if (byline) article.append(line('p', 'byline', byline));
    build(body, article);
    __houndLook(look, place);
    send({ k: 'ready' });
    // Frames only come once the reader is on screen, so the page under it can stay until this is drawn.
    requestAnimationFrame(() => requestAnimationFrame(() => send({ k: 'drawn' })));
  };

  // Links are followed by the page the article came from: same referrer, same branching, same history.
  const onLink = (event) => {
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement && node.href);
    const { button, ctrlKey: ctrl, metaKey: meta, shiftKey: shift } = event;
    if (!link || button > 1) return;
    if (link.getAttribute('href').startsWith('#') && button === 0) return;
    event.preventDefault();
    send({ button, ctrl, href: link.href, k: 'link', meta, shift });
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
    const { altKey, ctrlKey, key, metaKey } = event;
    if (altKey || ctrlKey || metaKey || !['.', ',', '<', '>'].includes(key)) return;
    event.preventDefault();
    send({ k: 'key', key, ...measure() });
  });

  // Not a timer: those never run in a page that has scripts turned off.
  addEventListener('scrollend', () => send({ k: 'place', ...measure() }));

  send({ k: 'hello', top: true });
  // Not sooner: without the stylesheet the text would flash, and the reading place would be wrong.
  addEventListener('load', () => send({ k: 'load' }), { once: true });
})();
