// Runs in every page and frame, in a separate JavaScript world that the page cannot see or call.
(() => {
  const isTop = window === window.top;
  const send = (message) => houndHost(JSON.stringify(message));
  let policy = { branch: true, excluded: [] };

  // --- Is the caret in something you can type into? ---
  const NOT_TEXT = new Set([
    'button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit',
  ]);
  const isEditable = (element) =>
    element instanceof HTMLInputElement
      ? !NOT_TEXT.has(element.type.toLowerCase()) && !element.readOnly && !element.disabled
      : element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement
        ? !element.disabled
        : element instanceof HTMLElement && element.isContentEditable;

  let reported = false;
  const report = (event) => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    const target = event?.type === 'focusin' ? event.composedPath()[0] : null;
    const editable = isEditable(active) || isEditable(target);
    // A click always reports: Escape may have left the caret in a field that is no longer in use.
    if (editable === reported && event?.type !== 'mousedown') return;
    reported = editable;
    send({ k: 'edit', v: editable });
  };
  addEventListener('focusin', report, true);
  addEventListener('focusout', () => setTimeout(report, 0), true);
  addEventListener('mousedown', (event) => setTimeout(report, 0, event), true);
  addEventListener('DOMContentLoaded', () => report(), { once: true });

  // --- Links open a new page beside this one ---
  // The link is pointed at a new window for the length of one click. The browser then makes the
  // request once, with its referrer, and the host shows the new window as a branch.
  const samePage = (url) => url.href.split('#')[0] === location.href.split('#')[0];
  const isExcluded = (host) =>
    policy.excluded.some((entry) => {
      const domain = String(entry).trim().toLowerCase();
      if (!domain.startsWith('*.')) return domain !== '' && host === domain;
      return host === domain.slice(2) || host.endsWith(domain.slice(1));
    });
  const shouldBranch = (href, target) => {
    if (!policy.branch || !URL.canParse(href)) return false;
    const url = new URL(href);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    // Inside a frame, only links that would replace the whole page count.
    const replacesPage = isTop
      ? ['', '_self', '_top', '_parent'].includes(target.toLowerCase())
      : target.toLowerCase() === '_top';
    return replacesPage && !(isTop && samePage(url)) && !isExcluded(url.hostname);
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
    const takesFiles =
      element instanceof HTMLInputElement && element.type === 'file' && !element.disabled;
    if (types.includes('Files') && takesFiles) return;
    if (types.some((type) => type !== 'Files') && isEditable(element)) return;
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
  send({ k: 'hello', top: isTop, url: location.href });
})();
