import { ITEMS } from './items.js';
import { DEMOS } from './demos.js';
import { h } from './dom.js';

const indexAt = document.getElementById('index');
const listAt = document.getElementById('list');

/** The examples that read something first. */
const ready = [];

const missing = (item) => item.isMissing && h('span', { class: 'missing' }, 'MISSING');

function section(item, rank) {
  const demo = h('div', { class: 'demo' });
  ready.push(DEMOS[item.id](demo));
  return h('section', { class: 'item', id: item.id, 'aria-labelledby': item.id + '-title' },
    h('div', { class: 'head' }, h('h2', { id: item.id + '-title' }, rank + '. ' + item.title), missing(item)),
    h('p', { class: 'says' }, item.says),
    h('a', { class: 'where', href: item.link.href, target: '_blank', rel: 'noopener' }, item.link.label),
    demo,
  );
}

ITEMS.forEach((item, i) => {
  listAt.append(section(item, i + 1));
  indexAt.append(h('li', {},
    h('a', { href: '#' + item.id }, h('span', { class: 'rank' }, String(i + 1)), h('span', { class: 'name' }, item.title), missing(item)),
  ));
});

const links = new Map([...indexAt.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
const watch = new IntersectionObserver((seen) => {
  for (const { target, isIntersecting } of seen) {
    if (!isIntersecting) continue;
    links.forEach((a, id) => (id === target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
}, { rootMargin: '-20% 0px -70% 0px' });
document.querySelectorAll('.item').forEach((one) => watch.observe(one));

// The sections are made by this script, so a link to one of them has nothing to go to until all of them have their height.
const linked = location.hash && document.getElementById(location.hash.slice(1));
if (linked) Promise.all(ready).then(() => requestAnimationFrame(() => linked.scrollIntoView({ behavior: 'instant' })));
