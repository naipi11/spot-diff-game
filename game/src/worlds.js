// Twin Lanterns — the twelve worlds.
// Every world is a hand-tuned palette, a backdrop kind, a cast of props and a
// difference count. The counts add up to the 180 differences on the cover:
// 10+11+12+13+14+15+15+16+17+18+19+20 = 180.

export const DIFFERENCE_TYPES = [
  { id: 'vanished',   label: 'Vanished',   blurb: 'it was there, now it is gone' },
  { id: 'appeared',   label: 'Appeared',   blurb: 'something snuck into the twin' },
  { id: 'recoloured', label: 'Recoloured', blurb: 'same shape, wrong colour' },
  { id: 'resized',    label: 'Resized',    blurb: 'grown or shrunk overnight' },
  { id: 'moved',      label: 'Moved',      blurb: 'it shuffled sideways' },
];

export const MODES = [
  { id: 'story',  label: 'Story',  blurb: '12 worlds in order, against the clock' },
  { id: 'blitz',  label: 'Blitz',  blurb: '60 seconds, +6s per find, endless worlds' },
  { id: 'zen',    label: 'Zen',    blurb: 'no clock, no penalties, just looking' },
  { id: 'mirror', label: 'Mirror', blurb: 'the twin is flipped left-to-right' },
];

export const WORLDS = [
  {
    id: 'harbor', name: 'Lantern Harbor', kind: 'harbor', differences: 10,
    tagline: 'Fishing boats and paper lanterns at dusk',
    sky: ['#2b3a6e', '#e8836b'], far: '#3d4a7d', mid: '#2c375f', ground: '#1d4e5e', groundDark: '#163c49',
    accent: '#ffb84d', celestial: 'sun',
    colours: ['#ffb84d', '#ff6b6b', '#5eead4', '#f9e784', '#ff9ff3', '#7bed9f'],
    props: ['lantern', 'boat', 'cat', 'flag', 'star', 'fish', 'candle', 'bird', 'house', 'kite'],
  },
  {
    id: 'forest', name: 'Mushroom Forest', kind: 'forest', differences: 11,
    tagline: 'Fireflies, toadstools and one smug owl',
    sky: ['#123524', '#2e6b4f'], far: '#1d4a34', mid: '#173d2b', ground: '#27573c', groundDark: '#1c4230',
    accent: '#a7f3c9', celestial: 'moon',
    colours: ['#ff6b6b', '#f9e784', '#a7f3c9', '#ffb84d', '#ff9ff3', '#e8f6ff'],
    props: ['mushroom', 'tree', 'cat', 'flower', 'lantern', 'bird', 'star', 'key', 'candle', 'house'],
  },
  {
    id: 'cafe', name: 'Cat Café', kind: 'cafe', differences: 12,
    tagline: 'Teapots, window seats and sleeping cats',
    sky: ['#5b3a4a', '#a86b7c'], far: '#6e4656', mid: '#59384a', ground: '#7a5240', groundDark: '#634233',
    accent: '#ffd9a0', celestial: 'none',
    colours: ['#ffd9a0', '#ff9ff3', '#5eead4', '#f9e784', '#ff6b6b', '#c4b5fd'],
    props: ['cat', 'teapot', 'candle', 'book', 'flower', 'clock', 'star', 'lantern', 'key', 'umbrella'],
  },
  {
    id: 'desert', name: 'Desert Caravan', kind: 'desert', differences: 13,
    tagline: 'Dunes, banners and a very patient camel road',
    sky: ['#f2a65a', '#f7d08a'], far: '#e08e4e', mid: '#c97a3f', ground: '#eec27f', groundDark: '#d9a95e',
    accent: '#b83a48', celestial: 'sun',
    colours: ['#b83a48', '#2a9d8f', '#f4f1de', '#e76f51', '#264653', '#e9c46a'],
    props: ['flag', 'house', 'lantern', 'star', 'bird', 'kite', 'teapot', 'cat', 'umbrella', 'key'],
  },
  {
    id: 'snow', name: 'Snow Village', kind: 'snow', differences: 14,
    tagline: 'Pine roofs, wood smoke and early stars',
    sky: ['#35507a', '#9db8d9'], far: '#5b7aa6', mid: '#46638c', ground: '#e8f1fa', groundDark: '#c9dcee',
    accent: '#ffb84d', celestial: 'moon',
    colours: ['#ff6b6b', '#ffb84d', '#5eead4', '#f9e784', '#ff9ff3', '#7bed9f'],
    props: ['house', 'tree', 'lantern', 'cat', 'star', 'candle', 'flag', 'bird', 'mushroom', 'kite'],
  },
  {
    id: 'reef', name: 'Coral Reef', kind: 'reef', differences: 15,
    tagline: 'Bubbles, shells and fish with somewhere to be',
    sky: ['#0b3d66', '#1b7f9e'], far: '#12557e', mid: '#0e4568', ground: '#e6cf9b', groundDark: '#cdb27e',
    accent: '#ff8fa3', celestial: 'none',
    colours: ['#ff8fa3', '#ffd166', '#5eead4', '#ff6b6b', '#c4b5fd', '#7bed9f'],
    props: ['fish', 'shell', 'star', 'cat', 'lantern', 'flower', 'key', 'boat', 'candle', 'bird'],
  },
  {
    id: 'market', name: 'Night Market', kind: 'market', differences: 15,
    tagline: 'Stalls, steam and a thousand small lights',
    sky: ['#241a4d', '#6b3a7d'], far: '#3a2a63', mid: '#2d2150', ground: '#4a3358', groundDark: '#3a2847',
    accent: '#ffd166', celestial: 'moon',
    colours: ['#ffd166', '#ff6b6b', '#5eead4', '#ff9ff3', '#f9e784', '#7bed9f'],
    props: ['lantern', 'umbrella', 'teapot', 'cat', 'flag', 'star', 'candle', 'flower', 'kite', 'book'],
  },
  {
    id: 'clockwork', name: 'Clockwork Town', kind: 'clockwork', differences: 16,
    tagline: 'Every tower tells a slightly different time',
    sky: ['#3a4a63', '#c9a86a'], far: '#4d5f7a', mid: '#3c4c63', ground: '#5a4a3a', groundDark: '#473a2e',
    accent: '#ffd166', celestial: 'sun',
    colours: ['#ffd166', '#e76f51', '#5eead4', '#f4f1de', '#ff9ff3', '#a7f3c9'],
    props: ['clock', 'house', 'key', 'lantern', 'cat', 'flag', 'star', 'bird', 'candle', 'book'],
  },
  {
    id: 'shrine', name: 'Bamboo Shrine', kind: 'shrine', differences: 17,
    tagline: 'Stone lanterns along a quiet green path',
    sky: ['#274e4a', '#7fb069'], far: '#35655e', mid: '#2a524c', ground: '#4a7a52', groundDark: '#3a6442',
    accent: '#ff8fa3', celestial: 'moon',
    colours: ['#ff8fa3', '#f9e784', '#e8f6ff', '#ffb84d', '#5eead4', '#ff6b6b'],
    props: ['lantern', 'tree', 'flower', 'cat', 'bird', 'flag', 'candle', 'star', 'mushroom', 'kite'],
  },
  {
    id: 'pirate', name: 'Pirate Cove', kind: 'pirate', differences: 18,
    tagline: 'Barrels, bunting and treasure just out of frame',
    sky: ['#1d3557', '#e8836b'], far: '#2a4a73', mid: '#213c5e', ground: '#d9b77c', groundDark: '#bd9a5e',
    accent: '#ffd166', celestial: 'sun',
    colours: ['#ffd166', '#ff6b6b', '#5eead4', '#f4f1de', '#ff9ff3', '#7bed9f'],
    props: ['boat', 'flag', 'cat', 'lantern', 'key', 'shell', 'star', 'bird', 'candle', 'fish'],
  },
  {
    id: 'balloons', name: 'Balloon Festival', kind: 'balloons', differences: 19,
    tagline: 'A sky full of slow, colourful arguments',
    sky: ['#7ec8e3', '#fde8c9'], far: '#a8d8ea', mid: '#8fc7dd', ground: '#8fbf6f', groundDark: '#74a357',
    accent: '#ff6b6b', celestial: 'sun',
    colours: ['#ff6b6b', '#ffb84d', '#5eead4', '#ff9ff3', '#c4b5fd', '#7bed9f'],
    props: ['balloon', 'kite', 'bird', 'cat', 'flag', 'star', 'house', 'tree', 'flower', 'umbrella'],
  },
  {
    id: 'observatory', name: 'Star Observatory', kind: 'observatory', differences: 20,
    tagline: 'The last picture, and the slyest twin of all',
    sky: ['#0d1330', '#2b3a6e'], far: '#1c2747', mid: '#16203c', ground: '#232f52', groundDark: '#1a2440',
    accent: '#f9e784', celestial: 'moon',
    colours: ['#f9e784', '#5eead4', '#ff9ff3', '#ffb84d', '#a7f3c9', '#ff8fa3'],
    props: ['star', 'moon', 'lantern', 'cat', 'clock', 'key', 'book', 'candle', 'bird', 'kite'],
  },
];

export const TOTAL_DIFFERENCES = WORLDS.reduce((sum, w) => sum + w.differences, 0); // 180
export const TOTAL_STARS = WORLDS.length * 3; // 36

export function worldByIndex(index) {
  return WORLDS[((index % WORLDS.length) + WORLDS.length) % WORLDS.length];
}
