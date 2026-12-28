import { h, icon } from './dom.js';

/* What is new in the app. The clips are recordings of it, with a pointer drawn on top. */
const inApp = (where) => ({ label: 'In the app: ' + where, href: 'https://kiltrokills.github.io/any-character-ai/' });

export const EDITS = [
  { id: 'sign-in', title: 'Sign-in page', says: 'Continue as guest sits below Google, Apple and email, with the questions and answers on the same scroll.', link: inApp('the sign-in page') },
  { id: 'shop', title: 'Shop', says: 'Gem packs and subscriptions on one page. A pack lights up under the cursor and opens the checkout.', link: inApp('Shop') },
  { id: 'checkout', title: 'Checkout', says: 'Pay with Google Pay, Link or a card without leaving the shop.', link: inApp('Shop, any pack') },
  { id: 'roll', title: 'Roll countdown', says: 'Roll a character once a day. The card then counts down to the next one.', link: inApp('Home, the Roll card') },
  { id: 'generate-timer', title: 'Generate characters countdown', says: 'Once today’s characters are used, the Generate characters row counts down instead of opening an empty screen.', link: inApp('Create, Add a character') },
  { id: 'gem-check', title: 'Gem check', says: 'A look that is not a preset asks before it takes gems.', link: inApp('Home, right-click a card') },
];

const isCalm = matchMedia('(prefers-reduced-motion: reduce)');

/** Clips play while they are in the window, until they are paused by hand. */
const inView = new IntersectionObserver((seen) => {
  for (const { target, isIntersecting } of seen) {
    if (!isIntersecting) target.pause();
    else if (!target.dataset.held && !isCalm.matches) target.play().catch(() => {});
  }
}, { threshold: 0.25 });

function clip(name, says, width, height) {
  const video = h('video', { src: 'assets/clips/' + name + '.mp4', poster: 'assets/clips/' + name + '.webp', width, height, muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
  // As an attribute it only sets how a video starts out, and one that is not muted does not start by itself.
  video.muted = true;
  const button = h('button', {
    type: 'button', class: 'clip',
    onclick: () => {
      if (video.paused) {
        delete video.dataset.held;
        video.play().catch(() => {});
      } else {
        video.dataset.held = 'yes';
        video.pause();
      }
    },
  }, video, icon('play'));
  const tell = () => {
    button.classList.toggle('paused', video.paused);
    button.setAttribute('aria-label', (video.paused ? 'Play: ' : 'Pause: ') + says);
  };
  video.addEventListener('play', tell);
  video.addEventListener('pause', tell);
  tell();
  inView.observe(video);
  return button;
}

const device = (label, ...made) => h('figure', { class: 'screen' }, h('figcaption', {}, label), clip(...made));

export const CLIPS = {
  'sign-in': (at) => at.append(
    device('Desktop, scroll', 'sign-in-desktop', 'the sign-in page scrolls down to the questions, opens one, scrolls back up, and clicks Continue as guest', 1728, 1080),
    h('div', { class: 'two' },
      device('iPad, swipe', 'sign-in-ipad', 'a swipe reveals the questions, opens one, returns to the top, and taps Continue as guest', 820, 1180),
      device('Phone, swipe', 'sign-in-phone', 'a swipe reveals the questions, opens one, returns to the top, and taps Continue as guest', 780, 1688))),
  shop: (at) => at.append(
    device('Desktop, hover', 'shop-desktop', 'the cursor goes over the packs and plans, and a click on the 100 dollar pack opens the checkout', 1728, 1080),
    h('div', { class: 'two' },
      device('iPad, tap', 'shop-ipad', 'a tap on Max opens the checkout', 820, 1180),
      device('Phone, tap', 'shop-phone', 'a tap on the 100 dollar pack opens the checkout', 780, 1688))),
  checkout: (at) => at.append(h('div', { class: 'narrow' }, clip('checkout', 'an email is typed, the test card is filled in, and Buy is pressed', 1216, 1648))),
  roll: (at) => at.append(clip('roll', 'a click on Roll deals Noelle, and the card starts to count down from 24 hours', 1552, 432)),
  'generate-timer': (at) => at.append(clip('generate-timer', 'Generate characters deals three cards, one is added to the chat, and opening Add a character again shows the countdown timer on the Generate characters row', 1728, 1200)),
  'gem-check': (at) => at.append(clip('gem-check', 'a right click on a card, the word rainbow, and the question whether to use 5 gems or to make an image for 20', 1552, 804)),
};
