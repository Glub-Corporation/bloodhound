// What the reader view needs to know of a page, as plain data for `page_copy.blood`. It decides nothing about the article.
// Runs once in the page's isolated world, when the user asks for the reader, and never changes the page.
const MOST_ELEMENTS = 100_000;
const MOST_CHARACTERS = 20_000_000;
const LONGEST_VALUE = 2_000_000;

// A form hands out its fields as properties, and a page its forms: <input name="childNodes"> would hide the real ones.
const getter = (type, name) => Object.getOwnPropertyDescriptor(type.prototype, name).get;
const attributesOf = getter(Element, 'attributes');
const baseOf = getter(Node, 'baseURI');
const firstOf = getter(Node, 'firstChild');
const kindOf = getter(Node, 'nodeType');
const nameOf = getter(Element, 'localName');
const namespaceOf = getter(Element, 'namespaceURI');
const nextOf = getter(Node, 'nextSibling');
const parentOf = getter(Node, 'parentNode');
const rootOf = getter(Document, 'documentElement');
const styleOf = getter(HTMLElement, 'style');
const textOf = getter(Node, 'nodeValue');
const titleOf = getter(Document, 'title');

const HTML = 'http://www.w3.org/1999/xhtml';
const SVG = 'http://www.w3.org/2000/svg';
const NAMESPACES = { [HTML]: '', [SVG]: 'svg ', 'http://www.w3.org/1998/Math/MathML': 'math ' };
const LISTED = new Set(
  `alt aria-hidden aria-modal class colspan content data-src data-srcset datatable dir height hidden href id itemprop lang
  name property rel role rowspan src srcset start summary type width`.split(/\s+/),
);
/** Of these, any attribute can name the site of a video. */
const EMBEDS = new Set(['embed', 'iframe', 'object']);
/** Of these, any attribute can name the picture that loads later. */
const PICTURES = new Set(['figure', 'img', 'picture']);
const PICTURE_NAME = /\.(?:jpe?g|png|webp)/i;

function copyPage() {
  if (Document.prototype.getElementsByTagName.call(document, '*').length > MOST_ELEMENTS) return 'long';
  // Names and texts are listed once each, and the elements are numbers that point to them.
  const words = new Map();
  const texts = new Map();
  const nodes = [];
  let size = 0;
  const place = (all, text) => {
    let index = all.get(text);
    if (index === undefined) {
      index = all.size;
      all.set(text, index);
      size += text.length;
    }
    return index;
  };

  function open(element, name, namespace) {
    const said = [];
    // Such a long picture is left out later.
    const say = (key, value) =>
      said.push(place(words, key), place(texts, value.length > LONGEST_VALUE ? 'data:,' : value));
    const isHtml = namespace === HTML;
    const sendsAll = isHtml && EMBEDS.has(name);
    const isPicture = isHtml && PICTURES.has(name);
    for (const { name: key, value } of attributesOf.call(element)) {
      const isSent = sendsAll || (LISTED.has(key) && (key !== 'class' || namespace !== SVG));
      if (isSent || (isPicture && PICTURE_NAME.test(value))) say(key, value);
      if (key === 'style') {
        const { display, visibility } = isHtml ? styleOf.call(element) : (element.style ?? {});
        if (display === 'none' || visibility === 'hidden') say('is hidden', '');
      }
    }
    if (getComputedStyle(element).position === 'fixed') say('is fixed', '');
    if (isHtml && name === 'img' && element.naturalWidth > 0) {
      say('shown src', element.currentSrc);
      say('shown width', String(element.naturalWidth));
      say('shown height', String(element.naturalHeight));
    }
    nodes.push(4, place(words, (NAMESPACES[namespace] ?? 'other ') + name), said.length / 2, ...said);
  }

  /** Lists it, and returns whether what is in it comes next. */
  function visit(node) {
    const kind = kindOf.call(node);
    if (kind === Node.TEXT_NODE || kind === Node.CDATA_SECTION_NODE) nodes.push(1, place(texts, textOf.call(node)));
    if (kind === Node.COMMENT_NODE) nodes.push(textOf.call(node).trim() === '' ? 2 : 3);
    if (kind !== Node.ELEMENT_NODE) return false;
    const name = nameOf.call(node);
    const namespace = namespaceOf.call(node);
    const hasMore = firstOf.call(node) !== null;
    // Nothing of these is ever text of an article. With scripts on, what is in <noscript> is no element either.
    if (name === 'style' || name === 'noscript') return false;
    if (name === 'script' && node.getAttribute('type') !== 'application/ld+json') return false;
    // The lines of a drawing.
    if (namespace === SVG && !hasMore && name !== 'svg') return false;
    open(node, name, namespace);
    if (!hasMore) nodes.push(0);
    return hasMore;
  }

  // Not a function that calls itself: a page can be deeper than that allows.
  const root = rootOf.call(document);
  let node = root;
  while (node && size + nodes.length <= MOST_CHARACTERS) {
    if (visit(node)) {
      node = firstOf.call(node);
      continue;
    }
    while (node !== root && !nextOf.call(node)) {
      node = parentOf.call(node);
      nodes.push(0);
    }
    node = node === root ? null : nextOf.call(node);
  }
  if (size + nodes.length > MOST_CHARACTERS) return 'long';
  // Half of a letter in two parts is not text that JSON can bring over.
  const list = (all) => Array.from(all.keys(), (text) => text.toWellFormed());
  return JSON.stringify({
    base: baseOf.call(document),
    nodes: nodes.join(' '),
    texts: list(texts),
    title: titleOf.call(document).toWellFormed(),
    url: location.href,
    words: list(words),
  });
}
