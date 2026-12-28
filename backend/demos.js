import { h, icon, pick, words } from './dom.js';
import { STYLES } from './captured.js';
import { offer, personWith, THEMES } from './match.js';
import { BEATS, WAYS } from './replies.js';

const FILM = 'film/film/';
const face = (id, size = 40) => h('img', { class: 'face', src: 'assets/people/' + id + '.webp', alt: '', width: size, height: size, loading: 'lazy' });
const picture = (src, alt, width, height, attrs = {}) => h('img', { class: 'shot', src, alt, width, height, loading: 'lazy', ...attrs });

/** A message of a character. `more` goes under the bubble. */
const says = (id, name, text, ...more) =>
  h('div', { class: 'msg' }, face(id), h('div', { class: 'col' }, h('span', { class: 'who' }, name), h('div', { class: 'bubble' }, typeof text === 'string' ? words(text) : text), more));
const you = (text, name = 'You') => h('div', { class: 'msg me' }, h('div', { class: 'col' }, h('span', { class: 'who' }, name), h('div', { class: 'bubble' }, text)));
const chat = (...children) => h('div', { class: 'chat' }, children);

/* ---------- 1. Chat replies ---------- */

function chatReplies(at) {
  const stage = h('div', { class: 'stage', 'aria-live': 'polite' });
  const draw = (id) => {
    const way = WAYS.find((one) => one.id === id);
    stage.replaceChildren(chat(you(words(way.you)), says('noelle', 'Noelle', h('div', { class: 'beats' }, way.beats.flatMap(({ at: beats, text }) => [
      h('span', { class: 'beat' }, beats.map((i) => h('span', {}, BEATS[i]))), h('div', {}, words(text))])))));
  };
  at.append(pick('How you write', WAYS, draw), stage);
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
  let theme = 'neon';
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

const clip = (file, poster, label) => h('video', { class: 'shot', src: FILM + file, poster, controls: true, playsinline: true, preload: 'none', width: 360, height: 640, 'aria-label': label });

function videos(at) {
  at.append(chat(
    you('Send me a video, I want to see the snow'),
    says('noelle', 'Noelle', clip('noelle_video.mp4', 'assets/people/noelle.webp', 'Noelle outside in the snow')),
    says('noelle', 'Noelle', '*She is already pulling her mittens on.* "Come outside. Quick."'),
  ));
}

/* ---------- 15. Voices ---------- */

const LINES = [
  ['vesper', 'Vesper', 'Fine. Someone once called a witch at midnight. She picked up. The end.', 'vesper2.mp3'],
  ['elena', 'Elena', 'In the snow? This is where she behaves best. Seat belt.', 'elena1.mp3'],
  ['yuki', 'Yuki', 'You called! Hold on. Okay, I am under the big tree by the canal.', 'yuki1.mp3'],
];

function voices(at) {
  let playing;
  const stop = () => {
    if (!playing) return;
    playing.audio.pause();
    playing.button.replaceChildren(icon('play'));
    playing.button.setAttribute('aria-label', playing.label);
    playing = undefined;
  };
  at.append(chat(LINES.map(([id, name, line, file]) => {
    const label = 'Play ' + name;
    const button = h('button', {
      type: 'button', class: 'say', 'aria-label': label,
      onclick: () => {
        const isSame = playing?.button === button;
        stop();
        if (isSame) return;
        const audio = new Audio(FILM + file);
        playing = { audio, button, label };
        audio.onended = stop;
        audio.onerror = stop;
        button.replaceChildren(icon('stop'));
        button.setAttribute('aria-label', 'Stop ' + name);
        audio.play().catch(stop);
      },
    }, icon('play'));
    return h('div', { class: 'msg' }, face(id), h('div', { class: 'col' }, h('span', { class: 'who' }, name, button), h('div', { class: 'bubble' }, h('p', {}, line))));
  })));
}

/* ---------- 16. Calls ---------- */

function calls(at) {
  at.append(h('div', { class: 'call' }, clip('vesper_call.mp4', 'assets/people/vesper.webp', 'Vesper on a video call'),
    chat(
      you('How do I look?'),
      says('vesper', 'Vesper', '"Red jumper. Toothpaste on the sleeve. You got dressed in the dark, and I respect it."'),
      you('Can you see what is behind me?'),
      says('vesper', 'Vesper', '"Three mugs and a plant that has given up. Water it before you hang up."'))));
}

/* ---------- 17. Messages while you're away ---------- */

function away(at) {
  at.append(h('div', { class: 'lock' }, h('time', {}, '21:14'),
    h('div', { class: 'note' }, face('vesper', 44), h('span', { class: 'row' }, h('b', {}, 'Vesper'), h('span', {}, 'You left your scarf. It is judging me.')), h('time', {}, 'now')),
    h('div', { class: 'note' }, face('kit', 44), h('span', { class: 'row' }, h('b', {}, 'Kit'), h('span', {}, 'Second verse is done. It is about gloves.')), h('time', {}, '20 min'))),
  h('ul', { class: 'inbox', 'aria-label': 'Chats' }, [['vesper', 'Vesper', 'You left your scarf. It is judging me.', 2], ['kit', 'Kit', 'Second verse is done. It is about gloves.', 1], ['noelle', 'Noelle', 'Push. On three.', 0]].map(([id, name, last, unread]) =>
    h('li', {}, face(id, 36), h('span', { class: 'row' }, h('b', {}, name), h('span', {}, last)), unread > 0 && h('span', { class: 'unread', 'aria-label': unread + ' unread' }, String(unread))))));
}

/* ---------- 18. Thumbs ---------- */

const AFTER = {
  none: '*He leans on the ledge and looks out over the roofs for a while.* "Loud night. Good loud, though. You hear that bass from the other side of the river? That is my cousin. He is terrible."',
  up: '"Loud night." *He grins.* "That bass over there? My cousin. Terrible."',
  down: '*He takes the headphones off and turns all the way round to you.* "Forget the roofs. You came up four flights without a coat. Tell me what happened."',
};

function thumbs(at) {
  let rated = 'none';
  const next = h('div', { class: 'chat', 'aria-live': 'polite' });
  const buttons = [['up', 'Good reply'], ['down', 'Bad reply']].map(([id, label]) => h('button', {
    type: 'button', class: 'act', 'aria-label': label, title: label, 'aria-pressed': 'false',
    onclick: () => { rated = rated === id ? 'none' : id; draw(); },
  }, icon(id)));
  function draw() {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(rated === ['up', 'down'][i])));
    next.replaceChildren(
      h('p', { class: 'when' }, { none: 'The next reply, unrated', up: 'The next reply after a thumb up: more of the same, as short', down: 'The next reply after a thumb down: something else' }[rated]),
      says('jax', 'Jax', AFTER[rated]));
  }
  at.append(chat(says('jax', 'Jax', '"Sun is gone." *He tips his sunglasses down.* "Glasses stay."', h('div', { class: 'acts' }, buttons)), next));
  draw();
}

/* ---------- 19. Language ---------- */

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

/* ---------- 20. Page styles and backgrounds ---------- */

function pageStyles(at) {
  const looks = [['reef1', 'Blue Reef'], ['reef2', 'Plankton'], ['reef3', 'Open Water']];
  at.append(h('p', { class: 'typed' }, 'Coral reef at night, glowing jellyfish'),
    h('div', { class: 'looks' }, looks.map(([file, name]) => h('figure', {}, picture('assets/scenes/' + file + '.webp', name, 900, 527), h('figcaption', {}, name)))));
}

/* ---------- 21. Reports and account deletion ---------- */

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

/* ---------- 22. Right-click edit ---------- */

const LOOKS = ['Rainbow', 'Candy cane', 'Old newspaper', 'Northern lights'];

function edit(at) {
  const plain = () => ({ ivy: '', lenore: '' });
  let worn = plain();
  let past = [];
  let isEvery = false;
  let text = LOOKS[0];
  const stage = h('div', { class: 'tiles' });
  const input = h('input', { type: 'text', value: text, 'aria-label': 'How this card should look', placeholder: 'How should this card look?', maxlength: 60, oninput: () => { text = input.value; note(); }, onkeydown: (e) => { if (e.key === 'Enter') apply(); } });
  const status = h('p', { class: 'quick-note', role: 'status' });
  const undo = h('button', { type: 'button', onclick: () => { worn = past.pop() ?? worn; draw(); } }, icon('undo'), 'Undo');
  const scopes = [false, true].map((every) => h('button', { type: 'button', onclick: () => { isEvery = every; draw(); } }, every ? 'Every card' : 'This card'));

  const known = () => LOOKS.find((look) => look.toLowerCase() === text.trim().toLowerCase());
  const note = () => { status.textContent = !text.trim() ? '' : !known() ? 'This example only knows ' + LOOKS.join(', ') + '. The real one takes any words.' : 'Not a preset. Costs 5 gems to style.'; };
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
    h('div', { class: 'pick', role: 'group', 'aria-label': 'Try' }, LOOKS.map((look) => h('button', { type: 'button', onclick: () => { text = input.value = look; apply(); } }, look))),
    stage,
    h('div', { class: 'quick' },
      h('div', { class: 'quick-say' }, input, h('button', { type: 'button', class: 'quick-ok', 'aria-label': 'Apply for 5 gems', onclick: apply }, icon('check'), h('img', { src: 'film/gem-heart-4x.png', alt: '', width: 20, height: 20 }), '5')),
      status,
      h('div', { class: 'quick-row' }, scopes, undo)));
  worn.ivy = LOOKS[0];
  past.push(plain());
  draw();
}

export const DEMOS = {
  chat: chatReplies, introductions, characters, another, style, memories, 'playing-as': playingAs, 'time-and-place': timeAndPlace, 'their-photos': theirPhotos,
  'your-photos': yourPhotos, 'from-photo': fromPhoto, account, gems, videos, voices, calls, away, thumbs, language, 'page-styles': pageStyles,
  reports, edit,
};
