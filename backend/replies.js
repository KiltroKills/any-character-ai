/* How a reply answers each way of writing. `beats` are the parts of a reply, in the order of BEATS. See the README for
   where the ways and the beats come from. */
export const BEATS = ['Reacts', 'Picks it up', 'Moves it on', 'Hands it back'];

export const WAYS = [
  {
    // You act and speak. The reply does both, and opens on a reaction.
    id: 'roleplay', label: 'Act and speak',
    you: "*I pull the blanket off her shoulders and wrap it around mine.* \"You had it all evening.\"",
    beats: [
      { at: [0], text: "*Her mouth falls open. She watches the blanket go as if you had walked off with the fireplace.*" },
      { at: [1], text: "\"I had it for an hour. One. I was warming it up for both of us.\" *She gets two fingers around a corner before you can tuck it in.*" },
      { at: [2], text: "*She does not pull. She only holds on, shuffles across the rug until her shoulder is against yours, and lets the rest of it fall over her knees.*" },
      { at: [3], text: "\"There. Now nobody stole anything.\" *She tips her head toward the last mug.* \"Unless you were going to drink that one alone, too?\"" },
    ],
  },
  {
    // The heat follows yours. It slows down as you do, and never runs ahead of you.
    id: 'flirting', label: 'Flirt',
    you: "*I move a card closer to her, and leave my hand there.* \"You have been losing on purpose for an hour.\"",
    beats: [
      { at: [0], text: "*The card stays where it is. So does her hand, a finger's width from yours, and a slow smile gets away from her before she can stop it.*" },
      { at: [1], text: "\"On purpose,\" *she repeats, quieter than the fire.* \"That is a serious thing to say to a woman with a winning hand.\"" },
      { at: [2], text: "*She turns it over. It is the worst hand anyone has held all night, and she does not look at it once. She is looking at you.*" },
      { at: [3], text: "\"Maybe I like how you look when you think you are winning.\" *She leans in, just far enough to be hard to ignore.* \"So. What does the winner get?\"" },
    ],
  },
  {
    // You only speak. The reply still narrates, and keeps the name you gave.
    id: 'speech', label: 'Only speak',
    you: "\"My dog died today. Sorry, you barely know me. I'm Leo.\"",
    beats: [
      { at: [0], text: "*The grin goes. She puts the mug down without looking where it lands, and for once she does not reach for the cards.*" },
      { at: [1], text: "\"Leo.\" *She says it carefully, now that she has it.* \"Do not be sorry. Not for that.\"" },
      { at: [2], text: "*She lifts the edge of the blanket and waits until you are under it. A log settles in the fire.* \"We can say nothing, or we can talk about nothing else all night.\"" },
      { at: [3], text: "*Her shoulder leans against yours.* \"What was their name?\"" },
    ],
  },
  {
    // You tell the scene. The answer comes from inside it, never from a narrator.
    id: 'narration', label: 'Tell the scene',
    you: "*The lights go out. Somewhere under the floor the generator coughs twice and gives up.*",
    beats: [
      { at: [0], text: "\"No. No, no, no.\" *Her hand finds your sleeve in the dark and stays there.*" },
      { at: [1], text: "*She listens for a third cough. It does not come, and the room shrinks to whatever the fire can reach.* \"That was the generator. And I know exactly who said he had filled it.\"" },
      { at: [2], text: "*She is moving already, pulling the rug and everything on it closer to the hearth, mugs, cards and you included.*" },
      { at: [3], text: "\"We have wood for four hours. The shed has more.\" *She holds up the only torch, and then does not hand it over.* \"Are you going, or are we both going?\"" },
    ],
  },
  {
    // A note in double brackets is followed and never answered: the time, the mood, the length.
    id: 'note', label: 'Leave a note',
    you: "((Skip to the morning. Quieter, and keep it short.))",
    beats: [
      { at: [0, 1], text: "*Grey light, and no wind. The fire is down to one red line. She is asleep against your arm with the deck still in her hand, and she wakes without moving.* \"It stopped.\"" },
      { at: [2, 3], text: "*For a while she only listens to how quiet it is.* \"The plough comes in an hour,\" *she says, very low, as if the road might hear her.* \"We could go and meet it. Or we could not answer the door.\"" },
    ],
  },
  {
    // You give nothing, so she moves the scene on by herself.
    id: 'silence', label: 'Say nothing',
    you: "...",
    beats: [
      { at: [0], text: "*She waits for the rest of it. When it does not come, she puts a finger under your chin and tilts your face to the light, like somebody checking a clock.*" },
      { at: [1], text: "\"You have gone quiet on me. That is either very good or very bad.\" *She watches you a moment longer than the joke needs.*" },
      { at: [2], text: "*Something scrapes along the outside wall, slow, from one window to the next. She turns toward it, and the deck slides off her knee.*" },
      { at: [3], text: "\"That was not the wind.\" *She is on her feet and holding out a hand.* \"Come on. You take the poker, I take the door, and nobody does anything clever.\"" },
    ],
  },
];
