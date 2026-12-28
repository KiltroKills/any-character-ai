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

/* ---------- 10b. Blurred photo when out of gems ---------- */

/** The 30 saved blurred nude silhouettes: ten hair colours across six body types, picked by nearest match. */
const NUDE_VARIANTS = [
  { n: 1, hair: 'black', build: 'slender', background: 'Snow window', source: 'elena' },
  { n: 2, hair: 'dark brown', build: 'curvy', background: 'Cabin firelight', source: 'kit' },
  { n: 3, hair: 'chestnut', build: 'hourglass', background: 'Christmas room', source: 'ivy' },
  { n: 4, hair: 'auburn', build: 'athletic', background: 'Dream haze', source: 'vesper' },
  { n: 5, hair: 'ginger', build: 'plush', background: 'Helipad dusk', source: 'suki' },
  { n: 6, hair: 'blonde', build: 'broad', background: 'Office night', source: 'jax' },
  { n: 7, hair: 'platinum', build: 'slender', background: 'Cathedral candles', source: 'mei' },
  { n: 8, hair: 'pink', build: 'curvy', background: 'Goth room', source: 'kai' },
  { n: 9, hair: 'lilac', build: 'hourglass', background: 'Pastel room', source: 'sasha' },
  { n: 10, hair: 'teal', build: 'athletic', background: 'Ice rink', source: 'yuki' },
  { n: 11, hair: 'black', build: 'broad', background: 'Velvet lounge', source: 'sora' },
  { n: 12, hair: 'dark brown', build: 'slender', background: 'Boardroom', source: 'reed' },
  { n: 13, hair: 'chestnut', build: 'curvy', background: 'Sakura room', source: 'luca' },
  { n: 14, hair: 'auburn', build: 'hourglass', background: 'Reef glow', source: 'victor' },
  { n: 15, hair: 'ginger', build: 'athletic', background: 'Bamboo garden', source: 'hana' },
  { n: 16, hair: 'blonde', build: 'plush', background: 'Festival lights', source: 'nora' },
  { n: 17, hair: 'platinum', build: 'broad', background: 'Rooftop', source: 'noelle' },
  { n: 18, hair: 'pink', build: 'slender', background: 'Snow window', source: 'f_lenore' },
  { n: 19, hair: 'lilac', build: 'curvy', background: 'Cabin firelight', source: 'f_morgana' },
  { n: 20, hair: 'teal', build: 'hourglass', background: 'Christmas room', source: 'mina' },
  { n: 21, hair: 'black', build: 'plush', background: 'Dream haze', source: 'r1_man' },
  { n: 22, hair: 'dark brown', build: 'broad', background: 'Helipad dusk', source: 'r1_woman' },
  { n: 23, hair: 'chestnut', build: 'slender', background: 'Office night', source: 'r3_platinum' },
  { n: 24, hair: 'auburn', build: 'curvy', background: 'Cathedral candles', source: 'r3_red' },
  { n: 25, hair: 'ginger', build: 'hourglass', background: 'Goth room', source: 'r3_purple' },
  { n: 26, hair: 'blonde', build: 'athletic', background: 'Pastel room', source: 'r4_icy' },
  { n: 27, hair: 'platinum', build: 'plush', background: 'Ice rink', source: 'r4_sweet' },
  { n: 28, hair: 'pink', build: 'broad', background: 'Velvet lounge', source: 'r5_punk' },
  { n: 29, hair: 'lilac', build: 'slender', background: 'Boardroom', source: 'r5_velvet' },
  { n: 30, hair: 'teal', build: 'curvy', background: 'Sakura room', source: 'p_man1' },
];
const variantSrc = (v) => 'assets/people/nude-blur-' + String(v.n).padStart(2, '0') + '.webp';

const LOCKED_PRESETS = [
  { id: 'yuki', name: 'Yuki', age: 24, hair: ['pink'], build: 'slender', line: '*She sends it with the light still low.* "Almost as sweet as the petals."' },
  { id: 'elena', name: 'Elena', age: 27, hair: ['blonde', 'ginger'], build: 'athletic', line: '*Snow at the window, cabin fire behind her.* "Your turn."' },
  { id: 'luca', name: 'Luca', age: 33, hair: ['black', 'dark brown'], build: 'broad', line: '*The lounge lamp stays warm on him.* "Take your time."' },
];

const LOCKED_GENERATED = { id: 'reed', name: 'Reed', age: 46, line: '*Rain still on the window.* "Case closed for tonight."' };

const HAIR_RING = ['black', 'dark brown', 'chestnut', 'auburn', 'ginger', 'blonde', 'platinum', 'lilac', 'pink', 'teal'];
const BUILD_RING = ['slender', 'curvy', 'hourglass', 'athletic', 'plush', 'broad'];
const ringDist = (ring, a, b) => {
  const d = Math.abs(ring.indexOf(a) - ring.indexOf(b));
  return Math.min(d, ring.length - d);
};

/** The saved nude silhouette closest to who the character is: by hair colour first, then body type. */
function nearestVariant(person) {
  let best = NUDE_VARIANTS[0];
  let bestScore = Infinity;
  for (const variant of NUDE_VARIANTS) {
    const hair = Math.min(...person.hair.map((colour) => ringDist(HAIR_RING, colour, variant.hair) * 0.9));
    const build = ringDist(BUILD_RING, person.build, variant.build) * 0.45;
    const score = hair + build;
    if (score < bestScore) { best = variant; bestScore = score; }
  }
  return best;
}

function lockedPhotos(at) {
  let whose = 'preset';
  let asked = 'nude';
  const unlocked = new Set();
  const gem = (size) => h('img', { class: 'gem', src: 'film/gem-heart-4x.png', alt: '', width: size, height: size });
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const pool = h('div', { class: 'variant-pool' });

  const picked = (person, isPreset) => (isPreset && asked === 'nude' ? nearestVariant(person) : undefined);

  const media = (person, isPreset) => {
    const isOpen = unlocked.has(person.id);
    const variant = picked(person, isPreset);
    const toggle = () => { if (isOpen) unlocked.delete(person.id); else unlocked.add(person.id); draw(); };
    const veil = h('div', { class: 'locked-veil' },
      gem(30),
      h('b', {}, isOpen ? 'Photo unlocked' : 'You need 20 more gems!'),
      h('button', { type: 'button', class: 'locked-get', onclick: toggle }, isOpen ? 'Lock again' : 'Get gems'));
    return h('div', { class: 'locked-media' + (variant ? '' : ' own') + (isOpen ? ' open' : '') },
      h('img', { class: 'locked-blur', src: variant ? variantSrc(variant) : 'assets/people/' + person.id + '.webp', alt: '', width: 432, height: 576, loading: 'lazy' }),
      veil);
  };

  const matchNote = (person, isPreset) => {
    const variant = picked(person, isPreset);
    if (variant) return 'Nearest of 30: #' + variant.n + ' ' + variant.source + ', ' + variant.hair + ', ' + variant.build + ', ' + variant.background;
    if (!isPreset) return 'Generated: own photo blurred';
    return 'Not asked for a nude: own photo blurred';
  };

  const card = (person, isPreset) => h('figure', { class: 'locked-card' },
    h('div', { class: 'locked-head' }, face(person.id, 36),
      h('span', { class: 'locked-who' }, h('b', {}, person.name), h('span', {}, (isPreset ? 'Preset from Roll, ' : 'Generated, ') + person.age))),
    media(person, isPreset),
    h('p', { class: 'locked-match' }, matchNote(person, isPreset)),
    h('p', { class: 'locked-say' }, words(person.line)));

  function draw() {
    const showing = whose === 'preset' ? LOCKED_PRESETS.map((person) => ({ person, isPreset: true })) : [{ person: LOCKED_GENERATED, isPreset: false }];
    const matched = new Map();
    for (const { person, isPreset } of showing) {
      const variant = picked(person, isPreset);
      if (variant) matched.set(variant.n, person.name);
    }
    stage.replaceChildren(h('div', { class: 'locked-grid' + (whose === 'preset' ? '' : ' one') },
      showing.map(({ person, isPreset }) => card(person, isPreset))));
    pool.replaceChildren(
      h('p', { class: 'variant-title' }, 'All 30 blurred nude variants, matched by nearest hair colour and body type'),
      h('div', { class: 'variant-grid' }, NUDE_VARIANTS.map((variant) => h('figure', {
        class: 'variant' + (matched.has(variant.n) ? ' picked' : ''),
        title: '#' + variant.n + ' ' + variant.source + ': ' + variant.hair + ', ' + variant.build + ', ' + variant.background + (matched.has(variant.n) ? ' (nearest for ' + matched.get(variant.n) + ')' : ''),
      },
        h('img', { src: variantSrc(variant), alt: '', width: 432, height: 576, loading: 'lazy' }),
        h('figcaption', {}, h('b', {}, variant.n), matched.has(variant.n) ? h('span', {}, matched.get(variant.n)) : variant.hair + ', ' + variant.build)))));
  }

  at.append(
    h('div', { class: 'bar rows' },
      h('span', { class: 'label' }, 'Wallet'), h('span', { class: 'wallet' }, gem(20), '0 gems, a photo costs 20'),
      h('span', { class: 'label' }, 'Characters'), pick('Characters', [
        { id: 'preset', label: 'Preset from Roll, 3' },
        { id: 'yours', label: 'Yours, generated' },
      ], (id) => { whose = id; unlocked.clear(); draw(); }),
      h('span', { class: 'label' }, 'Asked for'), pick('Asked for', [
        { id: 'nude', label: 'A nude photo' },
        { id: 'photo', label: 'A regular photo' },
      ], (id) => { asked = id; unlocked.clear(); draw(); })),
    stage,
    pool,
    h('p', { class: 'note-examples' }, h('b', {}, 'PAYWALL'), 'Only when they asked for a nude, a preset from Roll shows the closest of 30 blurred nude silhouettes. Otherwise, and for characters you generated, their own photo is blurred behind the lock.'));
  draw();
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
