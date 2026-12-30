// Runs in the page. Presses the first link or button that has one of these words.
function pressNext(words) {
  const anchors = Array.from(document.querySelectorAll('a[href], button'));
  const candidate = anchors.find((element) => {
    const label = [
      element.textContent,
      element.getAttribute('aria-label'),
      element.getAttribute('title'),
      element.getAttribute('rel')
    ].filter(Boolean).join(' ').toLowerCase();
    return words.some((word) => label.includes(word));
  });
  if (!candidate) return null;
  if (candidate instanceof HTMLAnchorElement && candidate.href) {
    candidate.click();
    return candidate.href;
  }
  candidate.click();
  return null;
}
