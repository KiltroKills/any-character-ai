/* The list, closest to the core loop first. `isMissing`: what the example shows is not in the live app, app.anycharacter.ai. */
const APP = 'https://kiltrokills.github.io/any-character-ai/';
const inApp = (where) => ({ label: 'In the app: ' + where, href: APP });

export const ITEMS = [
  {
    id: 'chat', title: 'Chat replies',
    says: 'Every reply reacts, picks up what you said, moves the scene on and hands it back to you.',
    link: inApp('any chat'),
  },
  {
    id: 'introductions', title: 'Introductions',
    says: 'A new chat opens with an introduction written for that character and scene.',
    link: { label: 'See the examples in a chat', href: 'https://kiltrokills.github.io/introduction-examples/' },
  },
  {
    id: 'characters', title: 'Characters',
    says: 'Superbot characters that fit the theme of the page. Once someone is on it, the ones most like them.',
    link: inApp('Home, the Roll card'),
  },
  {
    id: 'another', title: 'Another reply and Keep going',
    says: 'Get another version of a reply, or let the character keep going.',
    link: inApp('any chat, under a reply'),
  },
  {
    id: 'style', title: 'Style, behavior and rules',
    says: 'Replies follow the style, length and rules you set.',
    link: inApp('any chat, Change Style and Edit Rules'),
  },
  {
    id: 'memories', title: 'Memories',
    says: 'Characters remember what you told them and bring it up later.',
    link: inApp('any chat, Edit Memories'),
  },
  {
    id: 'playing-as', title: 'Playing as',
    says: 'The character knows who you are playing.',
    link: inApp('any chat, Playing as'),
  },
  {
    id: 'time-and-place', title: 'Time and place',
    says: 'The character knows your local time and where the scene is.',
    link: inApp('Settings, Characters know my local time'),
  },
  {
    id: 'their-photos', title: 'Photos they send',
    says: 'Ask for a photo and get a new one of the same person, in the place you asked for.',
    link: inApp('any chat, the photo button'),
  },
  {
    id: 'locked-photos', title: 'Blurred photo when out of gems', isMissing: true,
    says: 'Out of gems, a photo waits behind a paywall: asked for a nude, a preset from Roll shows the closest of 30 blurred nude silhouettes; otherwise, and for your generated characters, their own photo is blurred behind.',
    link: inApp('any chat, the photo button'),
  },
  {
    id: 'your-photos', title: 'Photos you send',
    says: 'Send a photo and the character sees what is in it.',
    link: inApp('any chat, the photo button'),
  },
  {
    id: 'from-photo', title: 'New character from a photo',
    says: 'Add a photo and the rest of the character is filled in from it.',
    link: inApp('Create, Make new'),
  },
  {
    id: 'account', title: 'Sign-in and saved chats',
    says: 'Sign in on any device and your characters and chats are there.',
    link: inApp('the sign-in page'),
  },
  {
    id: 'gems', title: 'Gems and payments',
    says: 'Gems are paid for with real money and counted on the server.',
    link: inApp('Shop'),
  },
  {
    id: 'videos', title: 'Videos they send',
    says: 'Ask for a video and get five seconds of the same person.',
    link: inApp('any chat, the photo button'),
  },
  {
    id: 'language', title: 'Language',
    says: 'Replies and the app switch to the language you pick.',
    link: inApp('Settings, Language'),
  },
  {
    id: 'page-styles', title: 'Page styles and backgrounds',
    says: 'Describe a look and get three full styles for the page: background, menu, cards, buttons and font.',
    link: inApp('New page, Visual Style'),
  },
  {
    id: 'reports', title: 'Reports and account deletion',
    says: 'Reports reach you, and deleting an account deletes everything in it.',
    link: inApp('any chat, the menu of a message'),
  },
  {
    id: 'edit', title: 'Right-click edit', isMissing: true,
    says: 'Type any look and the card turns into it.',
    link: inApp('Home, right-click a card'),
  },
];
