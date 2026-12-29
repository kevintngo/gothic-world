// The film, shot by shot. Nothing pans or zooms: every shot is one still view of the page, cut on the first beat of a bar.
// A bar of the music lasts two and a half seconds, which is thirty drawings.
//
//   bars   how long the shot is            x, y   what lies in the middle of the view, in dots of the sheet
//   zoom   how close, in a 4K frame        from   the drawing it starts with
//   grow   how far room `n` has drawn itself at drawing `k` of the shot, from 0 to 1: up to 0.45 it is lines, then the colors come
export const BAR = 30

// The last shot: every room grows as a line drawing while the harp runs up. On the major chord color spreads from the court in
// the middle to the rooms around it. How many steps from the middle a room lies, in the order of page/rooms.js:
const STEPS = [2, 1, 1, 2, 2, 0, 1, 1, 2]
const lines = (k, n) => 0.10 + 0.34 * Math.min(1, Math.max(0, (k + 1 - 3 * STEPS[n]) / 22))
const colors = (k, n) => 0.45 + 0.55 * (k + 4 - 5 * STEPS[n]) / 16

export const shots = [
  // The first frame is what X and others show as the cover, so the film opens on finished rooms for one beat of the music.
  { name: 'cover', bars: 1 / 3, x: 0, y: 1650, zoom: 0.48, from: 66 },
  { name: 'garden draws itself', bars: 5 / 3, x: -2481, y: 1160, zoom: 0.95, from: 0, grow: k => 0.26 + 0.74 * k / 34 },
  { name: 'boat', bars: 1, x: -2680, y: 1470, zoom: 1.75, from: 160 },
  { name: 'ship', bars: 1, x: -5080, y: 2470, zoom: 1.36, from: 175 },
  { name: 'dolphins', bars: 1, x: -5060, y: 3130, zoom: 1.9, from: 5 },
  { name: 'tavern', bars: 1, x: -4230, y: 2660, zoom: 2.2, from: 170 },
  { name: 'cathedral', bars: 1, x: -20, y: -1175, zoom: 0.72, from: 240 },
  { name: 'cathedral doors', bars: 1, x: -130, y: 70, zoom: 1.65, from: 5 },
  { name: 'library', bars: 2, x: 2500, y: 1230, zoom: 1.65, from: 0 },
  { name: 'market', bars: 1, x: 4964, y: 2310, zoom: 0.95, from: 185 },
  { name: 'carousel', bars: 1, x: 4960, y: 2950, zoom: 2.15, from: 5 },
  { name: 'statue', bars: 1, x: 0, y: 1990, zoom: 1.16, from: 50 },
  { name: 'painters', bars: 1, x: 0, y: 2810, zoom: 1.75, from: 130 },
  { name: 'opera', bars: 1, x: 2900, y: 3760, zoom: 1.6, from: 175 },
  { name: 'singers', bars: 1, x: 3080, y: 3850, zoom: 2.6, from: 95 },
  { name: 'glasshouse', bars: 1, x: -2481, y: 3900, zoom: 1.6, from: 5 },
  { name: 'telescope', bars: 1, x: 0, y: 4880, zoom: 1.35, from: 10 },
  { name: 'clockwork', bars: 1, x: -170, y: 5700, zoom: 1.8, from: 45 },
  { name: 'everything', bars: 6.6, x: 0, y: 2114, zoom: 0.2157, from: 0, grow: (k, n) => k < BAR ? lines(k, n) : Math.max(0.44, colors(k - BAR, n)) }
]
