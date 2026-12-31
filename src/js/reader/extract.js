// Runs once in the page's isolated world, after Readability.js and copy.js, when the user asks for the reader. It works on
// a copy, so the page never changes. What it finds goes to `page_copy.blood`, which decides what is shown.

const elementsOf = (doc) => Document.prototype.querySelectorAll.call(doc, '*');
const wordsOf = (text) => text.replace(/\s+/g, ' ').trim();

/** Cookie bars, chat bubbles and the like. An article is longer than this, also in a pop-up. */
const LONGEST_OVERLAY = 1000;
const LONGEST_AD = 300;
const AD_NAME = /(?:^|[\s_-])(?:ads?|adverts?|advertisements?)(?:$|[\s_-])/i;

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

function extract() {
  if (Document.prototype.getElementsByTagName.call(document, '*').length > MOST_ELEMENTS) return 'long';
  // `content` stays an element: turning it into HTML and back could change what it means.
  const found = new Readability(copyPage(), { serializer: (element) => element }).parse();
  if (!found?.content) return 'none';
  const list = listOf(found.content);
  if (!list) return 'long';
  const text = (value) => String(value ?? '').toWellFormed();
  return JSON.stringify({
    ...list,
    base: document.baseURI,
    byline: text(found.byline),
    dir: text(found.dir),
    headings: Array.from(Document.prototype.querySelectorAll.call(document, 'h1'), (h) => text(allTextOf.call(h))),
    lang: text(found.lang),
    title: text(found.title || document.title),
    url: location.href,
  });
}
