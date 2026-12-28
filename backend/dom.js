/** Makes an element. Attributes that start with "on" are listeners, and null or false ones are left out. */
export function h(name, attrs = {}, ...children) {
  const el = document.createElement(name);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return el;
}

export function icon(id) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'i');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', '#i-' + id);
  svg.append(use);
  return svg;
}

/** Text with *deeds* and **bold**, in paragraphs. */
export function words(text) {
  return text.split('\n\n').map((part) => h('p', {}, part.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map((bit) => {
    if (bit.startsWith('**')) return h('strong', {}, bit.slice(2, -2));
    if (bit.startsWith('*')) return h('em', {}, bit.slice(1, -1));
    return bit;
  })));
}

/** A row of buttons of which one is on. */
export function pick(label, options, onPick, now = options[0].id) {
  const row = h('div', { class: 'pick', role: 'group', 'aria-label': label });
  const buttons = options.map(({ id, label: name }) => h('button', { type: 'button', onclick: () => choose(id) }, name));
  const choose = (id) => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(options[i].id === id)));
    onPick(id);
  };
  row.append(...buttons);
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(options[i].id === now)));
  return row;
}
