/* Who a page is offered: by its theme while nobody is on it, and otherwise by likeness. See the README for the traits. */
const WEIGHTS = { archetype: 0.3, vibe: 0.2, genre: 0.2, art: 0.2, setting: 0.1 };

const who = (id, name, tagline, traits, themes) => {
  const [archetype, vibe, genre, art, setting] = traits.split(' ');
  return { id, name, tagline, traits: { archetype, vibe, genre, art, setting }, themes };
};

export const PEOPLE = [
  who('noelle', 'Noelle', 'Snowed in with you and the last cocoa', 'playful cozy romance photo home', ['christmas']),
  who('kit', 'Kit', 'Lost his gloves, found you', 'gentle cozy romance photo city', ['christmas']),
  who('ivy', 'Ivy', 'Runs the gingerbread black market', 'playful whimsical comedy photo cafe', ['christmas']),
  who('lenore', 'Lenore', 'Leaves riddles in your coat pockets', 'mysterious dark mystery photo gothic', ['goth']),
  who('vesper', 'Vesper', 'Night-shift witch who reads you like tarot', 'mysterious dark fantasy photo gothic', ['goth']),
  who('luca', 'Luca', 'Owns the club. Never seen dancing', 'mysterious dramatic drama photo club', ['goth']),
  who('suki', 'Suki', 'Paints first, asks permission never', 'chaotic playful comedy photo city', ['ink']),
  who('jax', 'Jax', 'DJ who has never once been early', 'chaotic playful comedy photo club', ['ink', 'neon']),
  who('mei', 'Mei', 'Tags rooftops, never signs them', 'bold playful adventure photo city', ['ink']),
  who('elena', 'Elena', 'Drives the pass when it is closed', 'bold intense adventure photo wilderness', ['snow', 'neon']),
  who('kai', 'Kai', 'Builds engines, breaks curfew', 'bold playful adventure photo garage', ['neon', 'snow']),
  who('sasha', 'Sasha', 'Photographs storms from the inside', 'mysterious suspenseful mystery photo wilderness', ['snow']),
  who('yuki', 'Yuki', 'Skates home under falling petals', 'sweet flirty romance anime city', ['sakura']),
  who('sora', 'Sora', 'Knows a song for every street', 'sweet cozy romance anime city', ['sakura']),
  who('victor', 'Victor', 'Reads contracts, and people', 'stoic intense drama anime office', ['office']),
  who('hana', 'Hana', 'Best lawyer in the building. Ask her', 'stoic intense drama anime office', ['office']),
  who('nora', 'Nora', 'Writes the story you hoped she missed', 'cunning suspenseful mystery anime office', ['office', 'sakura']),
];
export const personWith = (id) => PEOPLE.find((one) => one.id === id);

export const THEMES = [
  { id: 'neon', label: 'Neon', scene: 'neon' },
  { id: 'sakura', label: 'Sakura', scene: 'sakura' },
  { id: 'christmas', label: 'Christmas', scene: 'xmas' },
  { id: 'goth', label: 'Goth', scene: 'goth' },
  { id: 'snow', label: 'Snow', scene: 'snow' },
  { id: 'office', label: 'Office', scene: 'office' },
];

const shared = (a, b) => Object.keys(WEIGHTS).filter((trait) => a.traits[trait] === b.traits[trait]);
const likeness = (a, b) => shared(a, b).reduce((sum, trait) => sum + WEIGHTS[trait], 0);
const SAYS = { photo: 'photo', club: 'nightlife', city: 'city life', home: 'at home' };

/** Three people for a page: by its theme while nobody is on it, and otherwise by how much they are like who is. */
export function offer(themeId, onPage) {
  const theme = THEMES.find(({ id }) => id === themeId);
  const others = PEOPLE.filter(({ id }) => !onPage.includes(id));
  const fits = (one) => (one.themes[0] === themeId ? 1 : one.themes.includes(themeId) ? 0.5 : 0);
  if (onPage.length === 0) {
    return others.map((one) => ({ one, score: fits(one) })).sort((a, b) => b.score - a.score).slice(0, 3)
      .map(({ one }) => ({ one, because: 'Fits ' + theme.label }));
  }
  const here = onPage.map(personWith);
  return others
    .map((one) => {
      const closest = here.reduce((best, other) => (likeness(one, other) > likeness(one, best) ? other : best));
      const score = here.reduce((sum, other) => sum + likeness(one, other), 0) / here.length + fits(one) / 100;
      return { one, closest, score };
    })
    .sort((a, b) => b.score - a.score).slice(0, 3)
    .map(({ one, closest }) => ({
      one,
      because: 'Like ' + closest.name + ': ' + shared(one, closest).map((trait) => SAYS[one.traits[trait]] ?? one.traits[trait]).join(', '),
    }));
}
