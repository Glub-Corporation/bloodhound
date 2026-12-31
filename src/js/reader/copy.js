// What the reader view needs to know of a page, as plain data for `page_copy.blood`. It decides nothing.
// Runs once in the page's isolated world, and never changes the page.
const MOST_ELEMENTS = 100_000;
const MOST_CHARACTERS = 20_000_000;
const LONGEST_VALUE = 2_000_000;

// A form hands out its fields as properties: <input name="childNodes"> would hide the real ones.
const getter = (type, name) => Object.getOwnPropertyDescriptor(type.prototype, name).get;
const attributesOf = getter(Element, 'attributes');
const firstOf = getter(Node, 'firstChild');
const kindOf = getter(Node, 'nodeType');
const nameOf = getter(Element, 'localName');
const namespaceOf = getter(Element, 'namespaceURI');
const nextOf = getter(Node, 'nextSibling');
const parentOf = getter(Node, 'parentNode');
const textOf = getter(Node, 'nodeValue');
const allTextOf = getter(Node, 'textContent');

const LISTED = new Set(
  `alt class colspan dir height href id lang name rowspan src srcset start width`.split(/\s+/),
);
const NAMESPACES = { 'http://www.w3.org/1998/Math/MathML': 'math ', 'http://www.w3.org/1999/xhtml': '' };

/** Everything in `root`: names and texts once each, and the elements as numbers that point to them. */
function listOf(root) {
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

  function open(element) {
    const name = (NAMESPACES[namespaceOf.call(element)] ?? 'other ') + nameOf.call(element);
    const said = [];
    for (const { name, value } of attributesOf.call(element)) {
      if (!LISTED.has(name)) continue;
      // Such a long picture is left out later.
      said.push(place(words, name), place(texts, value.length > LONGEST_VALUE ? 'data:,' : value));
    }
    nodes.push(4, place(words, name), said.length / 2, ...said);
  }

  // Not a function that calls itself: a page can be deeper than that allows.
  let node = root;
  while (node && size <= MOST_CHARACTERS) {
    const kind = kindOf.call(node);
    const isElement = kind === Node.ELEMENT_NODE;
    if (isElement) open(node);
    else if (kind === Node.TEXT_NODE || kind === Node.CDATA_SECTION_NODE) {
      nodes.push(1, place(texts, textOf.call(node)));
    }
    const first = isElement ? firstOf.call(node) : null;
    if (first) {
      node = first;
      continue;
    }
    if (isElement) nodes.push(0);
    while (node !== root && !nextOf.call(node)) {
      node = parentOf.call(node);
      nodes.push(0);
    }
    node = node === root ? null : nextOf.call(node);
  }
  if (size > MOST_CHARACTERS) return null;
  // Half of a letter in two parts is not text that JSON can bring over.
  const clean = (all) => Array.from(all.keys(), (text) => text.toWellFormed());
  return { nodes: nodes.join(' '), texts: clean(texts), words: clean(words) };
}
