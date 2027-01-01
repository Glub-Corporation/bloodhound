// Runs in every page and frame, in a separate JavaScript world that the page cannot see or call.
(() => {
  const isTop = window === window.top;
  const send = (message) => houndHost(JSON.stringify(message));
  let policy = { branch: true, stays: [] };
  // Not `element.matches`: a form gives the field with that name instead.
  const is = (element, selector) =>
    element instanceof Element && Element.prototype.matches.call(element, selector);

  // --- Is the caret in something you can type into? ---
  // The engine knows what text can go into.
  const TAKES_TEXT = ':read-write:not(:disabled)';
  // Letters also choose in a list, and move the caret in a text that can only be read.
  const TAKES_KEYS = `${TAKES_TEXT}, textarea:enabled, select:enabled`;

  // A component can close its inside to every script, this one too. Then only the element around it has the
  // focus, and the host is asked for what is inside. These are the elements that can have an inside.
  const CAN_CLOSE = /-|^(article|aside|blockquote|div|footer|h[1-6]|header|main|nav|p|section|span)$/;
  const opened = new WeakMap();
  const followed = new WeakSet();
  let asked = null;
  let askAgain = false;
  let reported = false;
  const report = (mayAsk) => {
    let active = document.activeElement;
    let root;
    while ((root = active?.shadowRoot ?? opened.get(active))) {
      follow(root);
      if (!root.activeElement) break;
      active = root.activeElement;
    }
    const editable = is(active, TAKES_KEYS);
    if (mayAsk && !editable && !root && CAN_CLOSE.test(active?.localName)) {
      // One question at a time, however fast a page moves the focus.
      if (asked) askAgain = true;
      else {
        asked = active;
        send({ k: 'closed' });
      }
    }
    if (editable === reported) return;
    reported = editable;
    send({ k: 'edit', v: editable });
  };
  const watchFocus = (root) => {
    root.addEventListener('focusin', () => report(true), true);
    root.addEventListener('focusout', () => setTimeout(report, 0), true);
  };
  // From one field to the next inside a component, nothing is told outside it.
  const follow = (root) => {
    if (followed.has(root)) return;
    followed.add(root);
    watchFocus(root);
  };
  globalThis.__houndAsked = () => asked;
  globalThis.__houndOpened = (root) => {
    if (root) opened.set(asked, root);
    const again = askAgain || Boolean(root);
    asked = null;
    askAgain = false;
    report(again);
  };
  watchFocus(globalThis);
  // A field can stop being one while it has the caret, and nothing tells of that.
  addEventListener('mousedown', () => setTimeout(report, 0), true);
  addEventListener('DOMContentLoaded', () => report(), { once: true });

  // --- Links open a new page beside this one ---
  // The link is pointed at a new window for the length of one click. The browser then makes the
  // request once, with its referrer, and the host shows the new window as a branch.
  const samePage = (url) => url.href.split('#')[0] === location.href.split('#')[0];
  // With a dot in front it is a site and all below it.
  const stays = (host) =>
    policy.stays.some((site) => (site[0] === '.' ? `.${host}`.endsWith(site) : host === site));
  const shouldBranch = (href, target) => {
    if (!policy.branch || !URL.canParse(href)) return false;
    const url = new URL(href);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    // Inside a frame, only links that would replace the whole page count.
    const replacesPage = isTop
      ? ['', '_self', '_top', '_parent'].includes(target.toLowerCase())
      : target.toLowerCase() === '_top';
    return replacesPage && !(isTop && samePage(url)) && !stays(url.hostname);
  };
  const retarget = (element) => {
    const previous = element.getAttribute('target');
    element.setAttribute('target', '_blank');
    setTimeout(() => {
      if (previous === null) element.removeAttribute('target');
      else element.setAttribute('target', previous);
    }, 0);
  };
  const defaultTarget = () => document.querySelector('base[target]')?.target ?? '';

  addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const link = event
      .composedPath()
      .find((node) => node instanceof HTMLAnchorElement || node instanceof HTMLAreaElement);
    if (!link?.href || link.hasAttribute('download')) return;
    if (shouldBranch(link.href, link.target || defaultTarget())) retarget(link);
  });

  addEventListener('submit', (event) => {
    const form = event.target;
    if (event.defaultPrevented || !(form instanceof HTMLFormElement)) return;
    const button = event.submitter;
    // Signing in or saving belongs to the page you are on. Only searches and similar GET forms branch.
    const method = (button?.getAttribute('formmethod') || form.getAttribute('method') || 'get').toLowerCase();
    if (method !== 'get' || button?.hasAttribute('formtarget')) return;
    const action = new URL(button?.getAttribute('formaction') || form.getAttribute('action') || location.href, document.baseURI);
    action.search = '?';
    if (shouldBranch(action.href, form.target || defaultTarget())) retarget(form);
  });

  // --- Hide the empty boxes that blocked ads leave behind ---
  // The host sends styles. It has thousands of rules for class names and ids, so it gets the names this
  // page uses and answers with the few that matter.
  const sheets = [];
  const known = new Set();
  let added = [];
  const lookAt = (roots) => {
    const names = { classes: [], ids: [] };
    const note = (list, mark, name) => {
      if (!name || name.length > 100 || known.size > 50000 || known.has(mark + name)) return;
      known.add(mark + name);
      list.push(name);
    };
    const read = (element) => {
      for (const name of element.classList) note(names.classes, '.', name);
      note(names.ids, '#', element.getAttribute('id'));
    };
    for (const root of roots) {
      if (root instanceof Element) read(root);
      root.querySelectorAll('[class],[id]').forEach(read);
    }
    if (names.classes.length || names.ids.length) send({ k: 'names', top: isTop, url: location.href, ...names });
  };
  const watchNames = () => {
    let timer = 0;
    const flush = () => {
      timer = 0;
      lookAt(added.splice(0));
      // A page may have replaced the whole set of sheets.
      const missing = sheets.filter((sheet) => !document.adoptedStyleSheets.includes(sheet));
      if (missing.length) document.adoptedStyleSheets.push(...missing);
    };
    added.push(document);
    flush();
    new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'attributes') added.push(change.target);
        else for (const node of change.addedNodes) if (node instanceof Element) added.push(node);
      }
      if (added.length > 2000) added = [document];
      if (added.length) timer ||= setTimeout(flush, 100);
    }).observe(document, { attributeFilter: ['class', 'id'], childList: true, subtree: true });
  };
  globalThis.__houndHide = (css, look) => {
    if (css) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sheets.push(sheet);
      document.adoptedStyleSheets.push(sheet);
    }
    if (look) watchNames();
  };

  // --- What the page has no use for cannot be dropped on it ---
  // Left alone, the browser would open a dropped file or link in place of the page. This has to run after
  // every listener of the page, so it steps to the back of the line each time.
  const refuseDrop = (event) => {
    if (event.defaultPrevented || !event.dataTransfer) return;
    const [target] = event.composedPath();
    const element = target instanceof Element ? target : target.parentElement;
    const { types } = event.dataTransfer;
    if (types.includes('Files') && is(element, 'input[type=file i]:enabled')) return;
    if (types.some((type) => type !== 'Files') && is(element, TAKES_TEXT)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'none';
  };
  for (const type of ['dragenter', 'dragover', 'drop']) {
    const goLast = () => {
      removeEventListener(type, refuseDrop);
      addEventListener(type, refuseDrop);
    };
    addEventListener(type, goLast, true);
  }

  globalThis.__houndPolicy = (next) => {
    policy = next;
  };
  // A link chosen in the reader view, which shows this page's article elsewhere. The link is never part
  // of the page, so the page cannot see or change it. Returns whether it opened a new page.
  globalThis.__houndFollow = (href, anew) => {
    const link = document.createElement('a');
    link.href = href;
    const branches = anew || shouldBranch(link.href, defaultTarget());
    link.target = branches ? '_blank' : '_self';
    link.click();
    return branches;
  };
})();
