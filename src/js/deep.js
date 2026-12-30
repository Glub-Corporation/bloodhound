// Every element, also inside web components, in the order of the page.
function deepElements() {
  const found = [];
  const visit = (root) => {
    for (const element of root.querySelectorAll('*')) {
      found.push(element);
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(document);
  return found;
}
