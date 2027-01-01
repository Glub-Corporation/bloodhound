// Runs in the page. Lists what its links and buttons say, and Bloodhound finds the one that leads on. Then this runs once
// more with `pick`, which is one of the list and its place in it, and presses that, if it is still there.
function turnPage(pick) {
  const all = Array.from(document.querySelectorAll('a[href], button'));
  const say = (element) =>
    [
      element.getAttribute('rel'),
      element.textContent,
      element.getAttribute('aria-label'),
      element.getAttribute('title')
    ].map((text) => (text || '').trim().slice(0, 200));
  if (!pick) return all.map(say);
  const element = all[pick.at];
  if (element && say(element).join('\n') === pick.says.join('\n')) element.click();
  return null;
}
