import { ITEMS } from './items.js';
import { DEMOS } from './demos.js';
import { CLIPS, EDITS } from './edits.js';
import { h } from './dom.js';

const TABS = [
  { id: 'backend', label: 'Needs a backend', items: ITEMS, demos: DEMOS },
  { id: 'new-edits', label: 'New Edits', items: EDITS, demos: CLIPS },
];

/** The examples that read something first. */
const ready = [];

const missing = (item) => item.isMissing && h('span', { class: 'missing' }, 'MISSING');

function section(item, rank, draw) {
  const demo = h('div', { class: 'demo' });
  ready.push(draw(demo));
  return h('section', { class: 'item', id: item.id, 'aria-labelledby': item.id + '-title' },
    h('div', { class: 'head' }, h('h2', { id: item.id + '-title' }, rank + '. ' + item.title), missing(item)),
    h('p', { class: 'says' }, item.says),
    h('a', { class: 'where', href: item.link.href, target: '_blank', rel: 'noopener' }, item.link.label),
    demo,
  );
}

const tabsAt = document.getElementById('tabs');
const partsOf = ({ id }) => [document.getElementById(id), document.getElementById(id + '-index')];

for (const tab of TABS) {
  const [listAt, indexAt] = partsOf(tab);
  tab.items.forEach((item, i) => {
    listAt.append(section(item, i + 1, tab.demos[item.id]));
    indexAt.querySelector('ol').append(h('li', {},
      h('a', { href: '#' + item.id }, h('span', { class: 'rank' }, String(i + 1)), h('span', { class: 'name' }, item.title), missing(item)),
    ));
  });
  tab.button = h('button', { type: 'button', onclick: () => {
    show(tab);
    history.replaceState(null, '', '#' + tab.id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  } }, tab.label);
  tabsAt.append(tab.button);
}

function show(shown) {
  for (const tab of TABS) {
    tab.button.setAttribute('aria-pressed', String(tab === shown));
    partsOf(tab).forEach((part) => { part.hidden = tab !== shown; });
  }
}

const links = new Map([...document.querySelectorAll('.index li a')].map((a) => [a.hash.slice(1), a]));
const watch = new IntersectionObserver((seen) => {
  for (const { target, isIntersecting } of seen) {
    if (!isIntersecting) continue;
    links.forEach((a, id) => (id === target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
}, { rootMargin: '-20% 0px -70% 0px' });
document.querySelectorAll('.item').forEach((one) => watch.observe(one));

/** Opens what the address names: a tab, or something in one. */
function open() {
  const name = location.hash.slice(1);
  show(TABS.find(({ id, items }) => id === name || items.some((item) => item.id === name)) ?? TABS[0]);
  // The sections are made by this script, so there is nothing to go to until all of them have their height.
  if (links.has(name)) Promise.all(ready).then(() => requestAnimationFrame(() => document.getElementById(name).scrollIntoView({ behavior: 'instant' })));
}
open();
window.addEventListener('hashchange', open);
