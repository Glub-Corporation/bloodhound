// What an article may contain, for page.js. `article.blood` has the same lists and has checked everything before. This is
// the second lock: anything that is not listed here cannot reach the reader, whatever the page says.
const TAGS = new Set(
  `a abbr b bdi bdo blockquote br caption cite code dd del details dfn div dl dt em figcaption figure
  h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre q rp rt ruby s samp section small span strong sub
  summary sup table tbody td tfoot th thead time tr u ul var wbr`.split(/\s+/),
);
const MATH = new Set(
  `math mfrac mi mmultiscripts mn mo mover mpadded mphantom mprescripts mroot mrow ms mspace msqrt
  mstyle msub msubsup msup mtable mtd mtext mtr munder munderover semantics`.split(/\s+/),
);
const MATH_NAMESPACE = 'http://www.w3.org/1998/Math/MathML';
const webAddress = (value, base) => {
  if (!URL.canParse(value, base)) return null;
  const url = new URL(value, base);
  return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
};
const pictureAddress = (value, base) =>
  /^data:image\/(?:png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(value)
    ? value
    : webAddress(value, base);
const wholeNumber = (value, most) => {
  const number = Number.parseInt(value, 10);
  return number >= 1 && number <= most ? number : null;
};
