// Runs once in the page's isolated world, after Readability.js and allowed.js, when the user asks for
// the reader. It works on a copy, so the page never changes, and gives back plain data:
// a piece of text is a string, an element is [tag, attributes, ...children].
const MOST_ELEMENTS = 100_000;
const MOST_CHARACTERS = 20_000_000;
const LONGEST_DATA_PICTURE = 2_000_000;
const DEEPEST = 100;
const SHORTEST_ARTICLE = 200;
/** Gone with everything inside them. Tags in neither list are left out, but keep their content. */
const DROPPED = new Set(
  `annotation annotation-xml applet audio base button canvas dialog embed frame frameset head input link
  map meta noembed noframes noscript object option script select style svg template textarea title`.split(
    /\s+/,
  ),
);

// A form hands out its fields as properties: <input name="childNodes"> would hide the real ones.
const getter = (type, name) => Object.getOwnPropertyDescriptor(type.prototype, name).get;
const childrenOf = getter(Node, 'childNodes');
const tagOf = getter(Element, 'localName');
const elementsOf = (doc) => Document.prototype.querySelectorAll.call(doc, '*');
const wordsOf = (text) => text.replace(/\s+/g, ' ').trim();

/** Cookie bars, chat bubbles and the like. An article is longer than this, also in a pop-up. */
const LONGEST_OVERLAY = 1000;
const LONGEST_AD = 300;
const AD_NAME = /(?:^|[\s_-])(?:ads?|adverts?|advertisements?)(?:$|[\s_-])/i;

const widest = (srcset) =>
  srcset
    .split(/,\s+/)
    .map((candidate) => candidate.trim().split(/\s+/))
    .sort((left, right) => (parseFloat(right[1]) || 1) - (parseFloat(left[1]) || 1))[0][0];

function isClutter(element) {
  const isShorterThan = (most) => wordsOf(element.textContent).length < most;
  if (getComputedStyle(element).position === 'fixed') return isShorterThan(LONGEST_OVERLAY);
  const names = `${element.getAttribute('class') ?? ''} ${element.id}`;
  return AD_NAME.test(names) && isShorterThan(LONGEST_AD);
}

/** Copy the page, with each picture set to the file the page is really showing. */
function copyPage() {
  const copy = Document.prototype.cloneNode.call(document, true);
  const copies = elementsOf(copy);
  const clutter = [];
  elementsOf(document).forEach((element, index) => {
    const twin = copies[index];
    if (isClutter(element)) clutter.push(twin);
    // Something this small is a placeholder for a picture that loads later.
    if (!(element instanceof HTMLImageElement) || element.naturalWidth < 64) return;
    twin.setAttribute('src', element.currentSrc);
    twin.setAttribute('width', element.naturalWidth);
    twin.setAttribute('height', element.naturalHeight);
    twin.removeAttribute('srcset');
  });
  for (const element of clutter) if (element !== copy.documentElement) element.remove();
  return copy;
}

/** Sites add their name to the title. The heading on the page mostly says it without. */
function titleOf(found) {
  const title = wordsOf(String(found.title || document.title || ''));
  const headings = [...Document.prototype.querySelectorAll.call(document, 'h1')];
  const heading = headings
    .map((element) => wordsOf(element.textContent))
    .find((text) => text.length >= title.length / 2 && title.includes(text));
  return (heading ?? title).slice(0, 500);
}

/** The author is shown under the title, so the article's own line about it would say it twice. */
function dropByline(content, byline) {
  const name = byline.toLowerCase();
  const near = [...content.querySelectorAll('p, div, span, address, a')].slice(0, 30);
  near
    .find((element) => {
      const text = wordsOf(element.textContent).toLowerCase();
      return text !== '' && (text === name || text === `by ${name}`);
    })
    ?.remove();
}

function readAttributes(element, tag) {
  const attributes = {};
  const get = (name) => element.getAttribute(name) ?? '';
  const id = get('id') || (tag === 'a' ? get('name') : '');
  if (id && id.length <= 200) attributes.id = id;
  if (/^(?:ltr|rtl|auto)$/i.test(get('dir'))) attributes.dir = get('dir').toLowerCase();
  if (tag === 'a' && element.hasAttribute('href')) {
    const href = webAddress(get('href'), document.baseURI);
    const [page, hash] = (href ?? '').split('#');
    if (hash && page === location.href.split('#')[0]) attributes.jump = hash;
    if (href) attributes.href = href;
  }
  if (tag === 'img') {
    const source =
      get('src') ||
      widest(get('srcset') || element.parentElement?.querySelector('source[srcset]')?.srcset || '');
    attributes.src = source ? pictureAddress(source, document.baseURI) : null;
    attributes.alt = get('alt').slice(0, 2000);
    attributes.width = wholeNumber(get('width'), 20_000);
    attributes.height = wholeNumber(get('height'), 20_000);
  }
  if (tag === 'td' || tag === 'th') {
    attributes.colSpan = wholeNumber(get('colspan'), 100);
    attributes.rowSpan = wholeNumber(get('rowspan'), 1000);
  }
  if (tag === 'ol') attributes.start = wholeNumber(get('start'), 1_000_000);
  return attributes;
}

/** The parts of `node` that may be shown, as plain data. */
function clean(node, depth = 0, keepsSpaces = false) {
  if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) {
    return [keepsSpaces ? node.data : node.data.replace(/[ \t\r\n\f]+/g, ' ')];
  }
  if (!(node instanceof Element)) return [];
  const tag = tagOf.call(node);
  if (DROPPED.has(tag)) return [];
  if (tag === 'iframe' || tag === 'video') {
    // Readability only leaves frames of well-known video sites. A link plays it on its own page.
    const href = webAddress(
      node.getAttribute('src') || node.querySelector('source')?.getAttribute('src') || 'none:',
      document.baseURI,
    );
    return href ? [['p', {}, ['a', { href }, 'Open the video']]] : [];
  }
  if (depth >= DEEPEST) return [node.textContent];

  const isListed = TAGS.has(tag) || MATH.has(tag);
  const content = [...childrenOf.call(node)].flatMap((child) =>
    clean(child, depth + 1, keepsSpaces || tag === 'pre'),
  );
  if (!isListed) return content;
  const attributes = readAttributes(node, tag);
  if (tag === 'img') {
    const { height, src, width } = attributes;
    const isTracker = (width && width <= 2) || (height && height <= 2);
    if (!src || isTracker || (src.startsWith('data:') && src.length > LONGEST_DATA_PICTURE)) return [];
  }
  return [[tag, attributes, ...content]];
}

/** Mostly links means a front page or a list of results, not something to read. */
function isArticle(element) {
  const lengthOf = (text) => wordsOf(text).length;
  const all = lengthOf(element.textContent);
  let linked = 0;
  for (const link of element.querySelectorAll('a')) linked += lengthOf(link.textContent);
  return all >= SHORTEST_ARTICLE && linked <= all / 2;
}

function extract() {
  if (Document.prototype.getElementsByTagName.call(document, '*').length > MOST_ELEMENTS) return 'long';
  // `content` stays an element: turning it into HTML and back could change what it means.
  const found = new Readability(copyPage(), { serializer: (element) => element }).parse();
  if (!found?.content || !isArticle(found.content)) return 'none';
  const byline = wordsOf(String(found.byline ?? '')).slice(0, 200);
  dropByline(found.content, byline);
  const article = JSON.stringify({
    body: clean(found.content),
    byline,
    dir: found.dir === 'rtl' ? 'rtl' : '',
    lang: String(found.lang ?? '').slice(0, 40),
    site: location.hostname.replace(/^www\./, ''),
    title: titleOf(found),
  });
  return article.length > MOST_CHARACTERS ? 'long' : article;
}
