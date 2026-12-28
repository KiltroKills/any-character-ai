import { h, icon, pick, words } from './dom.js';
import { STYLES } from './captured.js';
import { offer, personWith, THEMES } from './match.js';
import { BEATS, WAYS } from './replies.js';

const face = (id, size = 40) => h('img', { class: 'face', src: 'assets/people/' + id + '.webp', alt: '', width: size, height: size, loading: 'lazy' });
const picture = (src, alt, width, height, attrs = {}) => h('img', { class: 'shot', src, alt, width, height, loading: 'lazy', ...attrs });

/** A message of a character. `more` goes under the bubble. */
const says = (id, name, text, ...more) =>
  h('div', { class: id ? 'msg' : 'msg no-face' }, id && face(id), h('div', { class: 'col' }, h('span', { class: 'who' }, name), h('div', { class: 'bubble' }, typeof text === 'string' ? words(text) : text), more));
const you = (text, name = 'You') => h('div', { class: 'msg me' }, h('div', { class: 'col' }, h('span', { class: 'who' }, name), h('div', { class: 'bubble' }, text)));
const chat = (...children) => h('div', { class: 'chat' }, children);

/* ---------- 1. Chat replies ---------- */

function chatReplies(at) {
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const buttons = [];
  const draw = (id) => {
    buttons.forEach(({ id: bid, el }) => el.setAttribute('aria-pressed', String(bid === id)));
    const way = WAYS.find((one) => one.id === id);
    const empty = '(Empty box: Send pressed with nothing typed)';
    stage.replaceChildren(
      h('p', { class: 'note-examples' }, h('b', {}, way.turn + ' · ' + way.who), h('span', {}, way.form + ' — ' + way.stats)),
      chat(you(words(way.you || empty)), says(way.face, way.who, h('div', { class: 'beats' }, way.beats.flatMap(({ at: beats, text }) => [
        h('span', { class: 'beat' }, beats.map((i) => h('span', {}, BEATS[i]))), h('div', {}, words(text))])))),
    );
  };
  const row = (label, group) => {
    const el = h('div', { class: 'pick', role: 'group', 'aria-label': label });
    WAYS.filter((one) => one.group === group).forEach((one) => {
      const button = h('button', { type: 'button', onclick: () => draw(one.id) }, one.label);
      buttons.push({ id: one.id, el: button });
      el.append(button);
    });
    return el;
  };
  at.append(row('How you write', 'chat'), row('Sexual RP', 'sexual'), stage);
  draw(WAYS[0].id);
}

/* ---------- 2. Introductions ---------- */

async function introductions(at) {
  const stage = h('div', { class: 'stage' });
  const strip = h('div', { class: 'strip', role: 'group', 'aria-label': 'Example introductions' });
  at.append(h('p', { class: 'note-examples' }, h('b', {}, 'EXAMPLES'), 'These only show the style. The app would write a new one for each character.'), strip, stage);
  const data = await fetch('intros/assets/data.json').then((answer) => answer.json()).catch(() => undefined);
  if (!data) return stage.append(h('p', {}, 'The examples could not be read. Reload the page to try again.'));
  const show = (item) => {
    [...strip.children].forEach((one) => one.setAttribute('aria-pressed', String(one.dataset.id === item.id)));
    stage.replaceChildren(
      h('div', { class: 'cast' }, h('b', {}, 'Example: ' + item.name), h('span', {}, item.subtext)),
      h('div', { class: 'bubble' }, words(item.intro.replaceAll('{{user}}', 'Alex'))),
    );
  };
  strip.append(...data.examples.map((item) => h('button', { type: 'button', 'data-id': item.id, onclick: () => show(item) },
    h('img', { src: 'intros/' + item.image, alt: '', width: 72, height: 96, loading: 'lazy' }), h('span', {}, item.name.split(',')[0]))));
  show(data.examples.find(({ id }) => id === 'yuki') ?? data.examples[0]);
}

/* ---------- 3. Characters ---------- */

function characters(at) {
  let theme = THEMES[0].id;
  const here = new Set();
  const page = h('div', { class: 'page-of' });
  const draw = () => {
    const { scene, label } = THEMES.find(({ id }) => id === theme);
    page.style.backgroundImage = 'url(assets/scenes/' + scene + '.webp)';
    page.replaceChildren(
      h('p', { class: 'on-page' }, here.size === 0 ? label + ' page, nobody on it yet' : label + ' page with ' + [...here].map((id) => personWith(id).name).join(' and ')),
      h('div', { class: 'cards' }, offer(theme, [...here]).map(({ one, because }) => h('figure', {},
        picture('assets/people/' + one.id + '.webp', '', 360, 480),
        h('figcaption', {}, h('b', {}, one.name), h('span', {}, one.tagline), h('i', {}, because))))),
    );
  };
  const some = ['yuki', 'vesper', 'victor', 'elena'].map((id) => h('button', {
    type: 'button', class: 'person', 'aria-pressed': 'false',
    onclick: (e) => {
      if (!here.delete(id)) here.add(id);
      e.currentTarget.setAttribute('aria-pressed', String(here.has(id)));
      draw();
    },
  }, face(id, 28), personWith(id).name));
  at.append(
    h('div', { class: 'bar rows' },
      h('span', { class: 'label' }, 'Theme'), pick('Theme of the page', THEMES, (id) => { theme = id; draw(); }),
      h('span', { class: 'label' }, 'On the page'), h('div', { class: 'pick', role: 'group', 'aria-label': 'Who is on the page' }, some)),
    page,
  );
  draw();
}

/* ---------- 4. Another reply and Keep going ---------- */

const VERSIONS = [
  '*She does not look up from the candle.* "You came back. I had money on Thursday."',
  '*The bell over the door rings a second after you are already inside.* "Even the bell is tired of you," *she says, and pulls out the good stool.*',
  '"Shut the door, you are letting the ghosts out." *She slides a cup across the counter. It is already the way you take it.*',
];
const GOES_ON = [
  '*She turns a card over, reads it, and puts it back in the wrong place on purpose.* "It says you are staying until close."',
  '*Outside, the last bus goes by without stopping.* "Well," *she says, not sorry at all.* "That settles that."',
];

function another(at) {
  let version = 0;
  const added = VERSIONS.map(() => 0);
  const count = VERSIONS.map((_, i) => i === 0);
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const go = (to) => { version = to; count[to] = true; draw(); };
  const act = (id, label, onclick, disabled) => h('button', { type: 'button', class: 'act', 'aria-label': label, title: label, onclick, disabled }, icon(id));
  function draw() {
    const made = count.filter(Boolean).length;
    const text = [VERSIONS[version], ...GOES_ON.slice(0, added[version])].join('\n\n');
    stage.replaceChildren(chat(you('I know, I know. I said Tuesday.'), says('vesper', 'Vesper', text, h('div', { class: 'acts' },
      act('prev', 'Previous version', () => go(version - 1), version === 0),
      h('span', {}, version + 1 + ' of ' + made),
      act('next', 'Next version', () => go(version + 1), version + 1 >= made),
      act('again', 'Another reply', () => go(made), made === VERSIONS.length),
      h('button', { type: 'button', class: 'act wide', disabled: added[version] === GOES_ON.length, onclick: () => { added[version] += 1; draw(); } }, icon('on'), 'Keep going')))));
  }
  draw();
  at.append(stage);
}

/* ---------- 5. Style, behavior and rules ---------- */

function style(at) {
  let kind = 'everyday';
  let length = 'medium';
  let isCaptain = false;
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const draw = () => {
    const text = STYLES[kind][length];
    stage.replaceChildren(chat(you('How was the crossing?'), says('elena', 'Elena', isCaptain ? text.replace(/(rough)( lol)?([.,])/i, '$1$2, captain$3') : text)));
  };
  const rule = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { isCaptain = !isCaptain; rule.setAttribute('aria-pressed', String(isCaptain)); draw(); } }, 'Always call me captain');
  at.append(h('div', { class: 'bar rows' },
    h('span', { class: 'label' }, 'Style'), pick('Style', [['everyday', 'Everyday'], ['texting', 'Texting'], ['novel', 'Novel'], ['quick', 'Quick']].map(([id, label]) => ({ id, label })), (id) => { kind = id; draw(); }),
    h('span', { class: 'label' }, 'Length'), pick('Length', [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long'], ['longer', 'Very long']].map(([id, label]) => ({ id, label })), (id) => { length = id; draw(); }, 'medium'),
    h('span', { class: 'label' }, 'Rule'), h('div', { class: 'pick' }, rule)), stage);
  draw();
}

/* ---------- 6. Memories ---------- */

function memories(at) {
  const kept = (text) => h('mark', {}, text);
  at.append(chat(
    h('p', { class: 'when' }, 'Monday'),
    you(['I got a cat. She is called ', kept('Biscuit'), '. And no nuts for me, ', kept('I am allergic'), '.']),
    h('ul', { class: 'remembered', 'aria-label': 'Edit Memories' }, h('li', {}, 'Has a cat called Biscuit'), h('li', {}, 'Allergic to nuts'), h('li', {}, 'Owes Ivy one favour')),
    h('p', { class: 'when' }, 'Nine days later'),
    you('Anything left from the last tray?'),
    says('ivy', 'Ivy', h('p', {}, h('em', {}, 'She pulls one star out from behind the flour and turns the label to you.'), ' "', kept('No nuts'), ', I made it apart from the rest. And that one is for ', kept('Biscuit'), ', it is only fish." ', h('em', {}, 'She holds on to the bag.'), ' "Which brings us to ', kept('my favour'), '."')),
  ));
}

/* ---------- 7. Playing as ---------- */

const PERSONAS = [
  { id: 'incognito', label: 'Incognito', about: 'Nobody in particular', user: 'your visitor', says: '*She does not ask your name. She never does.* "The stranger returns. Same stool?"' },
  { id: 'alex', label: 'Alex', about: 'Night-shift paramedic, 27', user: 'Alex', says: '*She looks at the uniform first, then at the clock.* "Alex. Bad shift, or only a long one?" *The second cup is on the counter already.*' },
  { id: 'mara', label: 'Mara', about: 'The witch from across the river, 31', user: 'Mara', says: '*Every candle in the shop leans toward the door.* "Mara. Either you have nerve, or you have lost something. Which is it tonight?"' },
];

function playingAs(at) {
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const draw = (id) => {
    const me = PERSONAS.find((one) => one.id === id);
    stage.replaceChildren(
      h('p', { class: 'playing' }, icon('incognito'), h('b', {}, me.label), h('span', {}, me.about)),
      chat(you('Evening.', me.label), says('vesper', 'Vesper', me.says)),
      h('p', { class: 'fill' }, h('code', {}, 'Still sure {{user}} isn\'t coming back until nine?'), h('span', {}, 'Still sure ', h('mark', {}, me.user), ' isn\'t coming back until nine?')),
    );
  };
  at.append(h('div', { class: 'bar' }, pick('Playing as', PERSONAS, draw, 'alex')), stage);
  draw('alex');
}

/* ---------- 8. Time and place ---------- */

const HERE = {
  shop: {
    morning: '*She squints at the light in the doorway as if it owed her money.* "Ten past eight. Nobody buys candles at ten past eight. Who sent you?"',
    night: '*She turns the sign on the door to closed, with you on the inside.* "Twenty to midnight. Now we are open."',
  },
  canal: {
    morning: '*She has her collar up against a sun that is barely trying.* "Ducks. You got me out to the water for ducks, before breakfast."',
    night: '*The lamps along the canal go out one by one, and she does not walk any faster.* "Almost midnight. Stay on the side with the railing."',
  },
};

function timeAndPlace(at) {
  let time = 'night';
  let place = 'canal';
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const draw = () => stage.replaceChildren(chat(you('So, here I am.'), says('vesper', 'Vesper', HERE[place][time])));
  at.append(h('div', { class: 'bar rows' },
    h('span', { class: 'label' }, 'Your time'), pick('Your time', [{ id: 'morning', label: '08:10' }, { id: 'night', label: '23:40' }], (id) => { time = id; draw(); }, time),
    h('span', { class: 'label' }, 'Place'), pick('Place', [{ id: 'shop', label: 'The bookshop' }, { id: 'canal', label: 'The canal' }], (id) => { place = id; draw(); }, place)), stage);
  draw();
}

/* ---------- 9 and 10. Photos ---------- */

function theirPhotos(at) {
  at.append(chat(
    you('Send me a photo at the beach'),
    says('noelle', 'Noelle', picture('assets/noelle-beach.webp', 'Noelle laughing on a beach, taking a selfie', 720, 960)),
    says('noelle', 'Noelle', '*The wind takes half of what she says.* "Shoes off, water freezing, worth it. Your turn."'),
  ));
}

function yourPhotos(at) {
  at.append(chat(
    you(picture('assets/rink.webp', 'An empty ice rink at night with a lit Christmas tree behind it', 900, 506)),
    says('kit', 'Kit', '*He turns the phone sideways.* "That is the rink behind the market. Tree lit, ice empty, and you are standing there taking pictures of it?" *He is already looking for his other glove.* "Do not let anybody on before me."'),
  ));
}

/* ---------- 10. Blurred photo when out of gems ---------- */

/* Each example builds an extremely blurred, nude-toned colour field dominated by
   warm tan and skin tones matched to the character’s own skin colour, with subtle
   ambient and accent washes from their profile photo along the outer edges —
   never the source image itself. */
const LOCKED_EXAMPLES = [
  {
    id: 'yuki', name: 'Yuki',
    line: '*She sends it with the light still low.* "Almost as sweet as the petals."',
    layout: {
      angle: 138,
      base: ['nudeLight', 'nudeMid', 'nudeDeep'],
      blur: 12,
      shapes: [
        // Subtle profile-palette edges (soft sakura blush & faint sky tint at outer corners only)
        { x: 0.02, y: 0.04, rx: 0.42, ry: 0.34, rot: -14, col: 'accent', a: 0.56 },
        { x: 0.96, y: 0.08, rx: 0.44, ry: 0.36, rot: 14, col: 'tint', a: 0.62 },
        { x: 0.98, y: 0.78, rx: 0.44, ry: 0.50, rot: 8, col: 'dark', a: 0.64 },
        // Dominant warm peach-tan skin tones matching Yuki’s skin colour across the whole card
        { x: 0.44, y: 0.44, rx: 0.66, ry: 0.64, rot: -14, col: 'nudeMid', a: 0.98 },
        { x: 0.56, y: 0.76, rx: 0.64, ry: 0.56, rot: 10, col: 'nudeTan', a: 0.96 },
        { x: 0.24, y: 0.72, rx: 0.50, ry: 0.46, rot: -10, col: 'nudeMid', a: 0.88 },
        // Warm tan/caramel shadow depth (like heavily blurred skin folds in SafeSearch)
        { x: 0.72, y: 0.52, rx: 0.44, ry: 0.38, rot: -16, col: 'nudeDeep', a: 0.82 },
        { x: 0.22, y: 0.92, rx: 0.46, ry: 0.36, rot: 12, col: 'nudeDeep', a: 0.76 },
        // Soft sunlit skin highlights blended deeply into the tan tones
        { x: 0.38, y: 0.36, rx: 0.40, ry: 0.34, rot: -20, col: 'nudeHighlight', a: 0.92 },
        { x: 0.52, y: 0.74, rx: 0.42, ry: 0.34, rot: -14, col: 'nudeLight', a: 0.88 },
        { x: 0.36, y: 0.34, rx: 0.24, ry: 0.20, rot: -18, col: 'nudeGlow', a: 0.78 },
      ],
    },
  },
  {
    id: 'luca', name: 'Luca',
    line: '*The lounge lamp stays warm on him.* "Take your time."',
    layout: {
      angle: 126,
      base: ['nudeTan', 'nudeMid', 'nudeDeep'],
      blur: 12,
      shapes: [
        // Subtle profile-palette edges (soft burgundy warmth top-left, olive shadow top-right, dark edge)
        { x: 0.04, y: 0.08, rx: 0.46, ry: 0.40, rot: -16, col: 'accent', a: 0.68 },
        { x: 0.96, y: 0.06, rx: 0.44, ry: 0.36, rot: 12, col: 'ambient', a: 0.62 },
        { x: 0.98, y: 0.66, rx: 0.46, ry: 0.56, rot: 6, col: 'dark', a: 0.74 },
        // Dominant warm golden-tan skin tones matching Luca’s skin colour
        { x: 0.48, y: 0.50, rx: 0.68, ry: 0.66, rot: 14, col: 'nudeMid', a: 0.98 },
        { x: 0.38, y: 0.80, rx: 0.64, ry: 0.54, rot: -12, col: 'nudeTan', a: 0.96 },
        { x: 0.68, y: 0.36, rx: 0.48, ry: 0.44, rot: 10, col: 'nudeTan', a: 0.88 },
        // Rich warm bronze/terracotta skin shadow depth
        { x: 0.20, y: 0.60, rx: 0.44, ry: 0.38, rot: 16, col: 'nudeDeep', a: 0.84 },
        { x: 0.76, y: 0.88, rx: 0.46, ry: 0.36, rot: -14, col: 'nudeDeep', a: 0.82 },
        // Soft sunlit golden-tan highlights
        { x: 0.54, y: 0.40, rx: 0.42, ry: 0.34, rot: 18, col: 'nudeHighlight', a: 0.92 },
        { x: 0.40, y: 0.76, rx: 0.42, ry: 0.34, rot: 14, col: 'nudeLight', a: 0.86 },
        { x: 0.56, y: 0.38, rx: 0.24, ry: 0.20, rot: 16, col: 'nudeGlow', a: 0.78 },
      ],
    },
  },
  {
    id: 'vesper', name: 'Vesper',
    line: '*Candlelight along the shelf, rain against the glass.* "Still awake?"',
    layout: {
      angle: 148,
      base: ['nudeTan', 'nudeMid', 'dark'],
      blur: 12,
      shapes: [
        // Subtle profile-palette edges (muted violet ambient hint at top, warm candle glow, dark lower-right)
        { x: 0.14, y: 0.02, rx: 0.44, ry: 0.30, rot: -12, col: 'accent', a: 0.54 },
        { x: 0.92, y: 0.06, rx: 0.40, ry: 0.30, rot: 14, col: 'accent', a: 0.46 },
        { x: 0.04, y: 0.38, rx: 0.38, ry: 0.34, rot: -10, col: 'tint', a: 0.64 },
        { x: 0.96, y: 0.80, rx: 0.48, ry: 0.52, rot: 10, col: 'dark', a: 0.82 },
        // Dominant warm ivory-tan & caramel skin tones matching Vesper’s candlelit skin
        { x: 0.46, y: 0.48, rx: 0.68, ry: 0.64, rot: -16, col: 'nudeMid', a: 0.98 },
        { x: 0.36, y: 0.80, rx: 0.64, ry: 0.54, rot: -12, col: 'nudeTan', a: 0.96 },
        { x: 0.66, y: 0.58, rx: 0.48, ry: 0.44, rot: -10, col: 'nudeTan', a: 0.88 },
        // Warm cocoa-tan contour depth
        { x: 0.72, y: 0.62, rx: 0.44, ry: 0.38, rot: -16, col: 'nudeDeep', a: 0.82 },
        { x: 0.62, y: 0.94, rx: 0.46, ry: 0.36, rot: 12, col: 'nudeDeep', a: 0.78 },
        // Soft candlelit warm skin highlights
        { x: 0.42, y: 0.44, rx: 0.42, ry: 0.34, rot: -20, col: 'nudeHighlight', a: 0.92 },
        { x: 0.34, y: 0.76, rx: 0.40, ry: 0.32, rot: -14, col: 'nudeLight', a: 0.86 },
        { x: 0.40, y: 0.42, rx: 0.24, ry: 0.20, rot: -18, col: 'nudeGlow', a: 0.76 },
      ],
    },
  },
];

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgbDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const cssRgb = ([r, g, b], a = 1) => 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + a + ')';
const hexOf = ([r, g, b]) => '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

function rgbToHsl([r, g, b]) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb([h, s, l]) {
  const hn = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = hn < 60 ? [c, x, 0] : hn < 120 ? [x, c, 0] : hn < 180 ? [0, c, x] : hn < 240 ? [0, x, c] : hn < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

/** Pulls the ambient, accent, shadow and skin palette straight from a character’s profile photo. */
function extractPalette(img) {
  const w = 48, hgt = 64;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = hgt;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, hgt);
  const { data } = ctx.getImageData(0, 0, w, hgt);

  let sr = 0, sg = 0, sb = 0, sw = 0;
  let ar = 0, ag = 0, ab = 0, aw = 0;
  const darks = [];
  const bins = new Map();

  for (let y = 0; y < hgt; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const rgb = [data[i], data[i + 1], data[i + 2]];
      const [hue, sat, lum] = rgbToHsl(rgb);
      const nx = x / w, ny = y / hgt;

      // Border pixels describe the portrait’s room/sky ambient colour.
      if (ny < 0.24 || nx < 0.18 || nx > 0.82) {
        const bw = lum > 0.10 && lum < 0.94 ? 1 : 0.35;
        ar += rgb[0] * bw; ag += rgb[1] * bw; ab += rgb[2] * bw; aw += bw;
      }

      // Skin pixels weighted toward the face/neck region.
      const isWarmHue = hue <= 42 || hue >= 346;
      if (isWarmHue && rgb[0] > 85 && rgb[0] > rgb[1] && rgb[1] >= rgb[2] - 4 && (rgb[0] - rgb[2]) > 14 && sat >= 0.10 && sat <= 0.72 && lum >= 0.24 && lum <= 0.88) {
        const dx = (nx - 0.5) / 0.24;
        const dy = (ny - 0.36) / 0.24;
        const fw = Math.exp(-0.5 * (dx * dx + dy * dy)) + 0.08;
        sr += rgb[0] * fw; sg += rgb[1] * fw; sb += rgb[2] * fw; sw += fw;
      }

      if (lum < 0.24) darks.push([lum, rgb]);

      const key = ((rgb[0] >> 4) << 8) | ((rgb[1] >> 4) << 4) | (rgb[2] >> 4);
      let bucket = bins.get(key);
      if (!bucket) { bucket = { r: 0, g: 0, b: 0, n: 0 }; bins.set(key, bucket); }
      bucket.r += rgb[0]; bucket.g += rgb[1]; bucket.b += rgb[2]; bucket.n += 1;
    }
  }

  const ambient = aw > 0 ? [ar / aw, ag / aw, ab / aw] : [96, 86, 84];
  const rawSkin = sw > 4 ? [sr / sw, sg / sw, sb / sw] : [206, 152, 130];

  darks.sort((a, b) => a[0] - b[0]);
  const darkTake = Math.min(darks.length, Math.max(1, Math.floor(darks.length * 0.4)));
  let dr = 0, dg = 0, db = 0;
  for (let i = 0; i < darkTake; i++) { dr += darks[i][1][0]; dg += darks[i][1][1]; db += darks[i][1][2]; }
  const darkRaw = darkTake ? [dr / darkTake, dg / darkTake, db / darkTake] : [30, 22, 24];
  const [ambH] = rgbToHsl(ambient);
  const [dh, ds, dl] = rgbToHsl(darkRaw);
  const dark = hslToRgb([ds < 0.08 ? ambH : dh, clamp(ds * 1.1, 0.14, 0.38), clamp(dl, 0.09, 0.16)]);

  const ranked = [...bins.values()]
    .filter((b) => b.n >= 4)
    .map((b) => {
      const rgb = [b.r / b.n, b.g / b.n, b.b / b.n];
      const [hue, sat, lum] = rgbToHsl(rgb);
      const chroma = (Math.max(...rgb) - Math.min(...rgb)) / 255;
      return { rgb, hue, sat, lum, chroma, n: b.n, score: Math.pow(chroma + 0.03, 1.5) * Math.pow(sat + 0.05, 0.65) * Math.pow(b.n, 0.30) };
    })
    .sort((a, b) => b.score - a.score);

  const pickDistinct = (avoid, minDist, fallback, avoidHue, minHue = 0) => {
    for (const c of ranked) {
      if (c.lum < 0.11 || c.lum > 0.93) continue;
      if (minHue && avoidHue !== undefined && hueDist(c.hue, avoidHue) < minHue) continue;
      if (avoid.every((ref) => rgbDist(c.rgb, ref) >= minDist)) return c.rgb;
    }
    return fallback;
  };

  const accentRaw = pickDistinct([dark, ambient], 42, pickDistinct([dark], 36, ambient));
  const [ah, as, al] = rgbToHsl(accentRaw);
  const accent = hslToRgb([ah, clamp(as * 0.92, 0.20, 0.68), clamp(al, 0.22, 0.74)]);
  const tintRaw = pickDistinct([accentRaw, dark, ambient], 46, pickDistinct([accentRaw, dark], 40, ambient), ah, 36);
  const [th, ts, tl] = rgbToHsl(tintRaw);
  const tint = hslToRgb([th, clamp(ts * 0.92, 0.18, 0.68), clamp(tl, 0.36, 0.80)]);

  // Warm skin and tan ladder anchored directly to the character’s real sampled skin colour.
  const skinWarm = mixRgb(rawSkin, [210, 158, 124], 0.30);
  const [sh, ss, sl] = rgbToHsl(skinWarm);
  const tanHue = sh > 45 && sh < 340 ? 22 : sh >= 340 ? ((sh - 360) * 0.3 + 18 + 360) % 360 : clamp(sh, 15, 28);
  const nudeMid = hslToRgb([tanHue, clamp(ss * 1.18, 0.34, 0.52), clamp(sl * 0.92, 0.50, 0.64)]);
  const nudeTan = hslToRgb([(tanHue + 4) % 360, clamp(ss * 1.24, 0.36, 0.54), clamp(sl * 0.76, 0.40, 0.54)]);
  const nudeLight = hslToRgb([(tanHue + 2) % 360, clamp(ss * 1.12, 0.36, 0.54), clamp(sl * 1.04, 0.64, 0.76)]);
  const nudeHighlight = hslToRgb([(tanHue + 3) % 360, clamp(ss * 1.15, 0.40, 0.60), clamp(sl * 1.12, 0.72, 0.84)]);
  const nudeGlow = hslToRgb([(tanHue + 4) % 360, clamp(ss * 1.08, 0.42, 0.64), clamp(sl * 1.18, 0.80, 0.90)]);
  const nudeDeep = hslToRgb([(tanHue - 2 + 360) % 360, clamp(ss * 1.28, 0.34, 0.54), clamp(sl * 0.50, 0.25, 0.36)]);

  return {
    ambient, accent, tint, dark, nudeGlow, nudeHighlight, nudeLight, nudeMid, nudeTan, nudeDeep,
    swatches: [
      { label: 'Ambient', rgb: ambient },
      { label: 'Accent', rgb: accent },
      { label: 'Skin', rgb: rawSkin },
      { label: 'Warm tan', rgb: nudeTan },
      { label: 'Highlight', rgb: nudeHighlight },
      { label: 'Shadow', rgb: nudeDeep },
    ],
  };
}

/** Fast separable 3-pass box blur (Gaussian equivalent) on an RGBA buffer. */
function blurRgba(src, w, hgt, radius) {
  const tmp = new Uint8ClampedArray(src.length);
  const dst = new Uint8ClampedArray(src);
  const span = radius * 2 + 1;

  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < hgt; y++) {
      const row = y * w;
      let r = 0, g = 0, b = 0;
      for (let k = -radius; k <= radius; k++) {
        const idx = (row + clamp(k, 0, w - 1)) * 4;
        r += dst[idx]; g += dst[idx + 1]; b += dst[idx + 2];
      }
      for (let x = 0; x < w; x++) {
        const out = (row + x) * 4;
        tmp[out] = r / span; tmp[out + 1] = g / span; tmp[out + 2] = b / span; tmp[out + 3] = 255;
        const rem = (row + clamp(x - radius, 0, w - 1)) * 4;
        const add = (row + clamp(x + radius + 1, 0, w - 1)) * 4;
        r += dst[add] - dst[rem]; g += dst[add + 1] - dst[rem + 1]; b += dst[add + 2] - dst[rem + 2];
      }
    }
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let k = -radius; k <= radius; k++) {
        const idx = (clamp(k, 0, hgt - 1) * w + x) * 4;
        r += tmp[idx]; g += tmp[idx + 1]; b += tmp[idx + 2];
      }
      for (let y = 0; y < hgt; y++) {
        const out = (y * w + x) * 4;
        dst[out] = r / span; dst[out + 1] = g / span; dst[out + 2] = b / span; dst[out + 3] = 255;
        const rem = (clamp(y - radius, 0, hgt - 1) * w + x) * 4;
        const add = (clamp(y + radius + 1, 0, hgt - 1) * w + x) * 4;
        r += tmp[add] - tmp[rem]; g += tmp[add + 1] - tmp[rem + 1]; b += tmp[add + 2] - tmp[rem + 2];
      }
    }
  }
  return dst;
}

/** Paints an abstract, extremely blurred nude-toned wash solely from the extracted palette — never the source photo. */
function paintPaletteBlur(canvas, palette, layout) {
  const vw = 72, vh = 96, pad = 30;
  const pw = vw + pad * 2, ph = vh + pad * 2;
  const work = document.createElement('canvas');
  work.width = pw;
  work.height = ph;
  const wctx = work.getContext('2d', { willReadFrequently: true });

  const rad = (layout.angle * Math.PI) / 180;
  const gx = Math.cos(rad) * pw * 0.5, gy = Math.sin(rad) * ph * 0.5;
  const base = wctx.createLinearGradient(pw / 2 - gx, ph / 2 - gy, pw / 2 + gx, ph / 2 + gy);
  base.addColorStop(0, cssRgb(palette[layout.base[0]]));
  base.addColorStop(0.5, cssRgb(palette[layout.base[1]]));
  base.addColorStop(1, cssRgb(palette[layout.base[2]]));
  wctx.fillStyle = base;
  wctx.fillRect(0, 0, pw, ph);

  for (const s of layout.shapes) {
    const cx = pad + s.x * vw;
    const cy = pad + s.y * vh;
    const rx = s.rx * vw;
    const ry = s.ry * vh;
    const col = palette[s.col];
    wctx.save();
    wctx.translate(cx, cy);
    wctx.rotate((s.rot * Math.PI) / 180);
    wctx.scale(rx, ry);
    const grad = wctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, cssRgb(col, s.a));
    grad.addColorStop(0.55, cssRgb(col, s.a * 0.52));
    grad.addColorStop(1, cssRgb(col, 0));
    wctx.fillStyle = grad;
    wctx.beginPath();
    wctx.arc(0, 0, 1, 0, Math.PI * 2);
    wctx.fill();
    wctx.restore();
  }

  const imgData = wctx.getImageData(0, 0, pw, ph);
  imgData.data.set(blurRgba(imgData.data, pw, ph, layout.blur));
  wctx.putImageData(imgData, 0, 0);

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(work, pad, pad, vw, vh, 0, 0, canvas.width, canvas.height);

  // Subtle deterministic micro-dither removes 8-bit gradient banding.
  const out = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = out.data;
  let state = (layout.angle * 2654435761) >>> 0;
  for (let i = 0; i < d.length; i += 4) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const n = ((state >>> 24) / 255 - 0.5) * 3.5;
    d[i] = clamp(d[i] + n, 0, 255);
    d[i + 1] = clamp(d[i + 1] + n, 0, 255);
    d[i + 2] = clamp(d[i + 2] + n, 0, 255);
  }
  ctx.putImageData(out, 0, 0);
}

function lockedPhotos(at) {
  let showPaywall = true;
  const gem = (size) => h('img', { class: 'gem', src: 'film/gem-heart-4x.png', alt: '', width: size, height: size });
  const grid = h('div', { class: 'locked-grid' });
  const cards = [];

  const loadTasks = LOCKED_EXAMPLES.map((example) => {
    const canvas = h('canvas', {
      class: 'locked-blur', width: 360, height: 480,
      role: 'img', 'aria-label': 'Extremely blurred nude-toned wash built from ' + example.name + '’s profile palette',
    });
    const swatches = h('div', { class: 'locked-swatches', 'aria-label': 'Colours sampled from profile photo' });
    const veil = h('div', { class: 'locked-veil' },
      gem(30),
      h('b', {}, 'You need 20 more gems!'),
      h('a', { class: 'locked-get', href: '#gems' }, 'Get gems'));
    const media = h('div', { class: 'locked-media' }, canvas, veil);
    const thumb = h('img', { class: 'locked-thumb', src: 'assets/people/' + example.id + '.webp', alt: example.name + '’s profile photo', width: 42, height: 56 });
    const card = h('figure', { class: 'locked-card' },
      h('div', { class: 'locked-head' },
        thumb,
        h('div', { class: 'locked-meta' }, h('b', {}, example.name), swatches)),
      media,
      h('p', { class: 'locked-say' }, words(example.line)));
    cards.push({ media, veil });
    grid.append(card);

    return new Promise((resolve) => {
      const render = () => {
        if (thumb.naturalWidth) {
          const palette = extractPalette(thumb);
          paintPaletteBlur(canvas, palette, example.layout);
          swatches.replaceChildren(...palette.swatches.map(({ label, rgb }) => {
            const hex = hexOf(rgb);
            return h('span', { class: 'locked-swatch', style: 'background:' + hex, title: label + ' ' + hex });
          }));
        }
        resolve();
      };
      if (thumb.complete) render();
      else { thumb.addEventListener('load', render, { once: true }); thumb.addEventListener('error', () => resolve(), { once: true }); }
    });
  });

  const sync = () => {
    for (const { media } of cards) media.classList.toggle('bare', !showPaywall);
  };

  at.append(
    h('div', { class: 'bar rows' },
      h('span', { class: 'label' }, 'Wallet'), h('span', { class: 'wallet' }, gem(20), '0 gems, a photo costs 20'),
      h('span', { class: 'label' }, 'View'), pick('View', [
        { id: 'paywall', label: 'With paywall' },
        { id: 'bare', label: 'Blur only' },
      ], (id) => { showPaywall = id === 'paywall'; sync(); })),
    grid,
    h('p', { class: 'note-examples' }, h('b', {}, 'PAYWALL'), 'Generated purely from the profile photo’s colour palette plus a matched nude tone — never a blur of the real image.'));

  return Promise.all(loadTasks);
}

/* ---------- 11. New character from a photo ---------- */

const FORM = [
  ['Name', 'Reed'],
  ['Tagline', 'One case left, and you are in it'],
  ['Description', 'Reed, 46, has carried the same badge for twenty years and the same coat for ten. Says little, notices everything.'],
  ['Tags', 'Detective, Mystery'],
  ['Greeting', '*Rain runs off his collar onto your floor.* "You called this in. So why do you look surprised to see me?"'],
];

function fromPhoto(at) {
  at.append(h('div', { class: 'form' },
    picture('assets/people/reed.webp', 'A tired man in a wet dark coat with a police badge, in the rain', 360, 480),
    h('dl', {}, FORM.flatMap(([name, text]) => [h('dt', {}, name), h('dd', {}, words(text))]))));
}

/* ---------- 12. Sign-in and saved chats ---------- */

const CHATS = [['vesper', 'Vesper', 'It says you are staying until close.', '23:41'], ['noelle', 'Noelle', 'Push. On three.', '19:08'], ['elena', 'Elena', 'Seat belt.', 'Monday']];

function account(at) {
  at.append(h('div', { class: 'devices' }, ['Your laptop', 'Your phone'].map((name) => h('div', { class: 'device' }, h('b', {}, name),
    h('ul', {}, CHATS.map(([id, who, last, when]) => h('li', {}, face(id, 40), h('span', { class: 'row' }, h('b', {}, who), h('span', {}, last)), h('time', {}, when))))))));
}

/* ---------- 13. Gems and payments ---------- */

const LEDGER = [['Balance on the server', '', '640'], ['Photo from Noelle', '-20', '620'], ['Video from Elena', '-52.5', '567.5'], ['$20 pack, card charged', '+2,100', '2,667.5'], ['Plus, first of the month', '+2,200', '4,867.5']];

function gems(at) {
  at.append(h('div', { class: 'pay' },
    h('table', {}, h('caption', {}, 'What the server keeps'), h('tbody', {}, LEDGER.map(([what, change, left]) => h('tr', {}, h('th', { scope: 'row' }, what), h('td', {}, change), h('td', {}, left))))),
    picture('assets/checkout.webp', 'The checkout: Any Character Max, 200 dollars a month, with Google Pay, Link and card', 720, 1101)));
}

/* ---------- 14. Videos ---------- */

function videos(at) {
  at.append(chat(
    you('Send me a video, I want to see the snow'),
    says('noelle', 'Noelle', h('video', {
      class: 'shot', src: 'film/film/noelle_video.mp4', poster: 'assets/people/noelle.webp', controls: true, playsinline: true, preload: 'none', width: 360, height: 640, 'aria-label': 'Noelle outside in the snow',
    })),
    says('noelle', 'Noelle', '*She is already pulling her mittens on.* "Come outside. Quick."'),
  ));
}

/* ---------- 15. Language ---------- */

const TONGUES = [
  ['English', 'en', '*She pulls the chair out with her foot.* "You are late. Sit, and tell me everything."', 'Message Elena'],
  ['Español', 'es', '*Aparta la silla con el pie.* "Llegas tarde. Siéntate y cuéntamelo todo."', 'Escribe a Elena'],
  ['Français', 'fr', '*Elle pousse la chaise du pied.* "Tu es en retard. Assieds-toi et raconte-moi tout."', 'Écris à Elena'],
  ['Italiano', 'it', '*Sposta la sedia con il piede.* "Sei in ritardo. Siediti e raccontami tutto."', 'Scrivi a Elena'],
  ['Deutsch', 'de', '*Sie schiebt den Stuhl mit dem Fuß zurück.* "Du bist spät dran. Setz dich und erzähl mir alles."', 'Nachricht an Elena'],
  ['日本語', 'ja', '*彼女は足で椅子を引く。*「遅いよ。座って、全部話して。」', 'エレナにメッセージ'],
].map(([label, lang, text, box]) => ({ id: lang, label, text, box }));

function language(at) {
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const draw = (id) => {
    const tongue = TONGUES.find((one) => one.id === id);
    stage.setAttribute('lang', id);
    stage.replaceChildren(chat(says('elena', 'Elena', tongue.text)), h('p', { class: 'composer' }, tongue.box));
  };
  at.append(h('div', { class: 'bar' }, pick('Language', TONGUES, draw, 'es')), stage);
  draw('es');
}

/* ---------- 16. Page styles and backgrounds ---------- */

const CHRISTMAS_PAGES = [
  {
    id: 'cabin',
    file: 'page-cabin',
    name: 'Cabin Night',
    detail: 'Log cabin background, dark green velvet and gold filigree card frames, glossy red buttons, Playfair Display',
    alt: 'Christmas page in Cabin Night style: log cabin living room background with fireplace and tree, deep green sidebar with gold glow border, glossy red buttons, velvet and gold filigree frames around Create, Ivy, Kit and Noelle cards',
  },
  {
    id: 'snowy',
    file: 'page-snowy',
    name: 'Snowy Village',
    detail: 'Alpine village at dusk, frosted midnight-blue snowflake card frames, flat gold buttons, Lora',
    alt: 'Christmas page in Snowy Village style: snowy alpine village background at blue dusk, midnight-blue sidebar with icy line border, gold buttons, frosted snowflake frames around Create, Ivy, Kit and Noelle cards',
  },
  {
    id: 'candy',
    file: 'page-candy',
    name: 'Candy Cane',
    detail: 'Gingerbread snowland background, candy-cane striped menu edge, mint candy-cane card frames, 3D red buttons, Pacifico',
    alt: 'Christmas page in Candy Cane style: gingerbread houses and candy-cane snow background, blush-pink sidebar with diagonal red-and-white striped edge, 3D red buttons, mint candy-cane frames around Create, Ivy, Kit and Noelle cards',
  },
];

function pageStyles(at) {
  const stage = h('figure', { class: 'looks-stage', 'aria-live': 'polite' });
  const strip = h('div', { class: 'looks-pick', role: 'group', 'aria-label': 'Christmas page styles' });
  const buttons = [];
  const show = (id) => {
    const item = CHRISTMAS_PAGES.find((one) => one.id === id) ?? CHRISTMAS_PAGES[0];
    buttons.forEach(({ id: bid, el }) => el.setAttribute('aria-pressed', String(bid === item.id)));
    stage.replaceChildren(
      picture('assets/scenes/' + item.file + '.webp', item.alt, 1344, 842),
      h('figcaption', {}, h('b', {}, item.name), h('span', {}, item.detail)),
    );
  };
  for (const item of CHRISTMAS_PAGES) {
    const button = h('button', { type: 'button', onclick: () => show(item.id) },
      picture('assets/scenes/' + item.file + '.webp', '', 1344, 842),
      h('span', {}, item.name));
    buttons.push({ id: item.id, el: button });
    strip.append(button);
  }
  at.append(
    h('p', { class: 'typed' }, 'Cosy Christmas cabin at night, snow outside the window and fairy lights'),
    stage,
    strip,
  );
  show(CHRISTMAS_PAGES[0].id);
}

/* ---------- 17. Reports and account deletion ---------- */

function reports(at) {
  at.append(h('div', { class: 'cases' },
    h('table', {}, h('caption', {}, 'Reports that arrived'), h('tbody', {}, [
      ['Not how they should act', 'Vesper, message 14', 'Open'],
      ['Repeats itself', 'Noelle, message 3', 'Open'],
      ['Harmful or unsafe', 'Luca, message 41', 'Removed'],
    ].map(([why, where, state]) => h('tr', {}, h('th', { scope: 'row' }, why), h('td', {}, where), h('td', {}, state))))),
    h('table', {}, h('caption', {}, 'Delete account'), h('tbody', {}, [['Characters and chats', 'Deleted'], ['Photos and videos', 'Deleted'], ['Subscription', 'Ended'], ['Sign-in on every device', 'Ended']]
      .map(([what, state]) => h('tr', {}, h('th', { scope: 'row' }, what), h('td', {}, state)))))));
}

/* ---------- 18. Right-click edit ---------- */

/** What a look costs, in gems: colours and edges are cheap, and a picture that has to be made is not. */
const COSTS = { style: 5, picture: 20 };
const LOOKS = [
  ...['Rainbow', 'Candy cane', 'Old newspaper', 'Northern lights'].map((name) => ({ name, kind: 'style' })),
  ...['Kawaii Anime', 'Feels like a dream'].map((name) => ({ name, kind: 'picture' })),
];

function edit(at) {
  const plain = () => ({ ivy: '', lenore: '' });
  let worn = plain();
  let past = [];
  let isEvery = false;
  let text = 'Kawaii Anime';
  const stage = h('div', { class: 'tiles' });
  const input = h('input', { type: 'text', value: text, 'aria-label': 'How this card should look', placeholder: 'How should this card look?', maxlength: 60, oninput: () => { text = input.value; note(); }, onkeydown: (e) => { if (e.key === 'Enter') apply(); } });
  const status = h('p', { class: 'quick-note', role: 'status' });
  const undo = h('button', { type: 'button', onclick: () => { worn = past.pop() ?? worn; draw(); } }, icon('undo'), 'Undo');
  const scopes = [false, true].map((every) => h('button', { type: 'button', onclick: () => { isEvery = every; draw(); } }, every ? 'Every card' : 'This card'));

  const gem = () => h('img', { src: 'film/gem-heart-4x.png', alt: '', width: 20, height: 20 });
  const ok = h('button', { type: 'button', class: 'quick-ok', onclick: () => apply() });

  const known = () => LOOKS.find(({ name }) => name.toLowerCase() === text.trim().toLowerCase());
  function note() {
    const look = known();
    const cost = look && COSTS[look.kind];
    status.textContent = !text.trim() ? '' : !look ? 'This example only knows the looks above. The real one takes any words.'
      : look.kind === 'picture' ? 'Requires image generation. Costs ' + cost + ' gems.' : 'Not a preset. Costs ' + cost + ' gems to style.';
    ok.replaceChildren(icon('check'), ...(cost ? [gem(), String(cost)] : []));
    ok.setAttribute('aria-label', cost ? 'Apply for ' + cost + ' gems' : 'Apply');
  }
  function apply() {
    if (!known()) return note();
    past.push({ ...worn });
    worn = isEvery ? { ivy: text, lenore: text } : { ...worn, ivy: text };
    draw();
  }
  const tile = (id, name, tagline) => {
    const look = worn[id];
    return h('div', { class: 'tile' + (look && ' look-' + look.trim().toLowerCase().replaceAll(' ', '-')) },
      picture('assets/people/' + id + '.webp', '', 360, 480), h('div', {}, h('b', {}, name), h('span', {}, tagline)));
  };
  function draw() {
    stage.replaceChildren(tile('lenore', 'Lenore', 'Leaves riddles in your coat pockets'), tile('ivy', 'Ivy', 'Runs the gingerbread black market'));
    scopes.forEach((button, i) => button.setAttribute('aria-pressed', String(isEvery === !!i)));
    undo.disabled = past.length === 0;
    note();
  }
  at.append(
    h('div', { class: 'bar rows' }, [['style', 'New style'], ['picture', 'New image']].flatMap(([kind, label]) => [
      h('span', { class: 'label price' }, label, gem(), String(COSTS[kind])),
      h('div', { class: 'pick', role: 'group', 'aria-label': label + ', ' + COSTS[kind] + ' gems' }, LOOKS.filter((look) => look.kind === kind).map(({ name }) =>
        h('button', { type: 'button', onclick: () => { text = input.value = name; apply(); } }, name)))])),
    stage,
    h('div', { class: 'quick' },
      h('div', { class: 'quick-say' }, input, ok),
      status,
      h('div', { class: 'quick-row' }, scopes, undo)));
  worn.ivy = text;
  past.push(plain());
  draw();
}

export const DEMOS = {
  chat: chatReplies, introductions, characters, another, style, memories, 'playing-as': playingAs, 'time-and-place': timeAndPlace, 'their-photos': theirPhotos,
  'locked-photos': lockedPhotos, 'your-photos': yourPhotos, 'from-photo': fromPhoto, account, gems, videos, language, 'page-styles': pageStyles,
  reports, edit,
};
