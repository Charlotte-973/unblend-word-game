// UNBLEND word list: real portmanteaus, each one two everyday words smashed
// together. `blend` is the smashed word the player sees, `parts` are the two
// source words they must type, `clue` is the one-line definition on screen.
// Tier 1 is the warm-up, tier 3 is where the blender gets mean.
export const ROUNDS_PER_GAME = 10;
export const TIERS = [
  // Tier 1 — words almost everyone knows.
  [
    { blend: 'BRUNCH', parts: ['BREAKFAST', 'LUNCH'], clue: 'A meal that cannot decide if it is morning or noon.' },
    { blend: 'SMOG', parts: ['SMOKE', 'FOG'], clue: 'City air you can chew.' },
    { blend: 'MOTEL', parts: ['MOTOR', 'HOTEL'], clue: 'Sleep cheap, park at the door.' },
    { blend: 'WEBINAR', parts: ['WEB', 'SEMINAR'], clue: 'A meeting you can attend in pyjamas.' },
    { blend: 'GLAMPING', parts: ['GLAMOROUS', 'CAMPING'], clue: 'Tents, but with a proper mattress.' },
    { blend: 'BREXIT', parts: ['BRITAIN', 'EXIT'], clue: 'A divorce, but for countries.' },
    { blend: 'BROMANCE', parts: ['BROTHER', 'ROMANCE'], clue: 'Two mates, one epic friendship.' },
    { blend: 'FRENEMY', parts: ['FRIEND', 'ENEMY'], clue: 'Hugs you, then steals your fries.' },
    { blend: 'GINORMOUS', parts: ['GIGANTIC', 'ENORMOUS'], clue: 'Too big for just one big word.' },
    { blend: 'CHILLAX', parts: ['CHILL', 'RELAX'], clue: 'Do nothing, but make it a lifestyle.' },
    { blend: 'SPORK', parts: ['SPOON', 'FORK'], clue: 'The utensil that could not pick a side.' },
    { blend: 'MALWARE', parts: ['MALICIOUS', 'SOFTWARE'], clue: 'Code that ruins your day on purpose.' },
  ],
  // Tier 2 — familiar once you see the split.
  [
    { blend: 'INFOMERCIAL', parts: ['INFORMATION', 'COMMERCIAL'], clue: 'A 30-minute ad pretending to be a show.' },
    { blend: 'MOCKUMENTARY', parts: ['MOCK', 'DOCUMENTARY'], clue: 'A true story that never happened.' },
    { blend: 'SITCOM', parts: ['SITUATION', 'COMEDY'], clue: 'Thirty minutes of laughs, same living room.' },
    { blend: 'STAYCATION', parts: ['STAY', 'VACATION'], clue: 'A holiday that never leaves the house.' },
    { blend: 'HANGRY', parts: ['HUNGRY', 'ANGRY'], clue: 'Feed me before I say something I mean.' },
    { blend: 'GUESSTIMATE', parts: ['GUESS', 'ESTIMATE'], clue: 'A number with confidence issues.' },
    { blend: 'CAMCORDER', parts: ['CAMERA', 'RECORDER'], clue: 'Your childhood, on tape.' },
    { blend: 'EMOTICON', parts: ['EMOTION', 'ICON'], clue: 'A face made of punctuation.' },
    { blend: 'TELETHON', parts: ['TELEVISION', 'MARATHON'], clue: 'Begging for charity, live, for hours.' },
    { blend: 'WORKAHOLIC', parts: ['WORK', 'ALCOHOLIC'], clue: 'Addicted, but the boss loves it.' },
    { blend: 'DRAMEDY', parts: ['DRAMA', 'COMEDY'], clue: 'Cry a little, laugh a little.' },
    { blend: 'EDUTAINMENT', parts: ['EDUCATION', 'ENTERTAINMENT'], clue: 'Learning disguised as fun.' },
  ],
  // Tier 3 — the blender gets mean.
  [
    { blend: 'NETIQUETTE', parts: ['NETWORK', 'ETIQUETTE'], clue: 'Manners for the internet.' },
    { blend: 'BIOPIC', parts: ['BIOGRAPHY', 'PICTURE'], clue: 'A whole life in two hours.' },
    { blend: 'TRANSISTOR', parts: ['TRANSFER', 'RESISTOR'], clue: 'The tiny switch that built the modern world.' },
    { blend: 'MODEM', parts: ['MODULATOR', 'DEMODULATOR'], clue: 'The box that sings your internet into being.' },
    { blend: 'PIXEL', parts: ['PICTURE', 'ELEMENT'], clue: 'The smallest dot of a photo.' },
    { blend: 'CYBORG', parts: ['CYBERNETIC', 'ORGANISM'], clue: 'Half human, half machine, all attitude.' },
    { blend: 'ANIMATRONIC', parts: ['ANIMATED', 'ELECTRONIC'], clue: 'A robot that performs.' },
    { blend: 'ADVERTORIAL', parts: ['ADVERTISEMENT', 'EDITORIAL'], clue: 'An ad wearing a newspaper\u2019s clothes.' },
    { blend: 'CHORTLE', parts: ['CHUCKLE', 'SNORT'], clue: 'A laugh that escapes through the nose.' },
    { blend: 'BRIDEZILLA', parts: ['BRIDE', 'GODZILLA'], clue: 'A wedding with a monster in charge.' },
    { blend: 'MANSPLAIN', parts: ['MAN', 'EXPLAIN'], clue: 'Explaining your own job back to you.' },
    { blend: 'SKORT', parts: ['SKIRT', 'SHORTS'], clue: 'A skirt with a secret.' },
  ],
];

/** Rank titles for the end screen, by final score. */
export const RANKS = [
  { min: 2200, title: 'Blender-in-Chief', line: 'You do not play with words. You run them.' },
  { min: 1500, title: 'Blend Buster', line: 'The blender fears you.' },
  { min: 800, title: 'Word Chef', line: 'A steady hand on the blender.' },
  { min: 0, title: 'Apprentice Smasher', line: 'The blender is still winning. Rematch?' },
];

/** Pick the 10 rounds of a game: tiers 1-3 for rounds 1-3, tier 2 for 4-7, tier 3 for 8-10. */
export function pickRounds(random) {
  const take = (tier, count) => {
    const pool = [...TIERS[tier]];
    const out = [];
    while (out.length < count && pool.length > 0) {
      out.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
    }
    return out;
  };
  return [...take(0, 3), ...take(1, 4), ...take(2, 3)];
}
