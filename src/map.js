// Northern Iran, from Tehran to the Caspian, drawn in Neshan's day and night colours.
// Scene units: 1 unit = 15 km. Tehran is the origin, x points east, z points south.

const KM = 15;
const at = ([lon, lat]) => [(lon - 51.389) * 89.83 / KM, (35.689 - lat) * 110.95 / KM];

export const BOX = [-10, -13.5, 25, 22.5]; // west, north, width, height

export const COLOURS = {
  day: { land: '#eceee9', plain: '#e6eadb', forest: '#cde5cf', wood: '#bbdcc1', sea: '#a5d8f7', urban: '#dfddd8', street: '#ffffff', edge: '#d2d4cf',
         road: '#f3b19b', casing: '#ffffff', border: '#a9aca6', town: '#5d6b70', city: '#3f4c52', halo: '#f6f7f4', seaText: '#4f9fd0', dot: '#eb5e60' },
  night: { land: '#3d3f4b', plain: '#434653', forest: '#3a4a4d', wood: '#35464a', sea: '#263f73', urban: '#4b4d5a', street: '#6d6a68', edge: '#33353f',
           road: '#c98d5f', casing: '#2b2d37', border: '#676a78', town: '#a9b0c0', city: '#d5daea', halo: '#30323d', seaText: '#6d8fd0', dot: '#ffc98a' },
};

const COAST = [[49.2, 37.56], [49.431, 37.471], [49.618, 37.453], [49.805, 37.445], [49.912, 37.464], [49.945, 37.434], [50.062, 37.404], [50.179, 37.375], [50.216, 37.304],
  [50.249, 37.211], [50.282, 37.148], [50.366, 37.081], [50.459, 37.017], [50.585, 36.95], [50.646, 36.909], [50.786, 36.842], [50.926, 36.775], [51.067, 36.726],
  [51.207, 36.692], [51.347, 36.677], [51.412, 36.662], [51.534, 36.613], [51.674, 36.587], [51.838, 36.572], [51.996, 36.572], [52.118, 36.591], [52.258, 36.625],
  [52.422, 36.666], [52.539, 36.685], [52.655, 36.703], [52.749, 36.715], [52.912, 36.752], [53.123, 36.804], [53.31, 36.834], [53.581, 36.864], [54.3, 36.9]].map(at);

// Tehran to Babolsar by the Haraz road, around the foot of Damavand
const HARAZ = [[51.389, 35.689], [51.5, 35.735], [51.62, 35.755], [51.776, 35.741], [51.909, 35.737], [51.99, 35.76], [52.055, 35.8], [52.063, 35.846], [52.17, 35.872],
  [52.25, 35.92], [52.31, 35.985], [52.33, 36.07], [52.37, 36.15], [52.36, 36.25], [52.38, 36.35], [52.351, 36.47], [52.45, 36.5], [52.56, 36.535], [52.679, 36.551],
  [52.665, 36.596], [52.657, 36.683]].map(at);

const ROADS = [
  [[51.417, 36.655], [51.53, 36.6], [51.7, 36.575], [52.014, 36.56], [52.15, 36.53], [52.351, 36.47]],                                             // Chalus – Nur – Amol
  [[51.417, 36.655], [51.207, 36.68], [50.93, 36.76], [50.79, 36.825], [50.65, 36.9], [50.46, 37.0], [50.29, 37.13], [50.15, 37.2], [50.0, 37.21], [49.75, 37.25], [49.58, 37.28], [49.3, 37.4]], // coast west
  [[52.679, 36.551], [52.77, 36.5], [52.86, 36.463], [53.06, 36.563], [53.3, 36.65], [53.55, 36.69], [54.2, 36.8]],                                // Babol – Sari – east
  [[52.263, 36.61], [52.33, 36.55], [52.351, 36.47]], [[52.263, 36.61], [52.42, 36.65], [52.5225, 36.67], [52.657, 36.683], [52.9, 36.735]],       // Mahmudabad, coast east
  [[51.776, 35.741], [52.0, 35.7], [52.28, 35.71], [52.52, 35.725], [52.774, 35.757], [52.85, 35.85], [53.0, 35.96], [53.06, 36.07], [53.0, 36.16], [52.87, 36.26], [52.86, 36.463]], // Firuzkuh
  [[51.38, 35.72], [51.217, 35.72], [51.05, 35.79], [50.939, 35.84], [50.74, 35.95], [50.44, 36.07], [50.18, 36.22], [50.0, 36.27], [49.7, 36.35], [49.51, 36.5], [49.5, 36.63], [49.4, 36.76], [49.58, 37.0], [49.58, 37.28]], // Qazvin – Rasht
  [[50.0, 36.27], [49.6, 36.2], [49.1, 36.35]],
  [[50.97, 35.84], [51.03, 35.93], [51.12, 35.98], [51.2, 36.07], [51.32, 36.12], [51.32, 36.2], [51.25, 36.28], [51.29, 36.38], [51.3, 36.45], [51.36, 36.55], [51.417, 36.655]], // Chalus road
  [[51.25, 35.76], [51.258, 35.718], [51.234, 35.686], [51.245, 35.664], [51.302, 35.642], [51.326, 35.624], [51.39, 35.619], [51.464, 35.637], [51.519, 35.672], [51.489, 35.695], [51.501, 35.757]], // Tehran ring
  [[51.217, 35.758], [51.293, 35.755], [51.373, 35.751], [51.438, 35.75], [51.501, 35.757]], [[51.259, 35.742], [51.401, 35.745], [51.481, 35.739], [51.537, 35.727]],
  [[51.415, 35.792], [51.384, 35.75], [51.38, 35.72], [51.383, 35.658], [51.39, 35.587], [51.2, 35.38], [51.03, 35.08], [50.95, 34.84], [50.876, 34.641], [50.7, 34.4]], [[51.482, 35.758], [51.458, 35.718], [51.457, 35.676], [51.464, 35.637], [51.6, 35.55], [51.9, 35.4], [52.4, 35.25], [53.2, 35.5], [54.2, 35.8]],
  [[51.339, 35.702], [51.342, 35.667], [51.326, 35.624], [51.05, 35.5], [50.7, 35.3], [50.3, 35.1]], [[51.326, 35.667], [51.393, 35.651], [51.461, 35.648]],
];

const LANES = [ // smaller roads
  [[52.351, 36.47], [52.5, 36.44], [52.679, 36.42], [52.86, 36.463]], [[52.679, 36.551], [52.7, 36.42], [52.68, 36.3]], [[52.5225, 36.67], [52.55, 36.6], [52.56, 36.535]],
  [[53.06, 36.563], [53.05, 36.7], [53.02, 36.77]], [[53.06, 36.563], [53.12, 36.4], [53.2, 36.25], [53.4, 36.15]], [[52.014, 36.56], [51.95, 36.42], [51.8, 36.3], [51.75, 36.2]],
  [[52.35, 36.35], [52.1, 36.27], [51.8, 36.2], [51.55, 36.22], [51.32, 36.2]], [[51.3, 36.45], [51.15, 36.5], [51.1, 36.62], [51.11, 36.72]], [[50.658, 36.9], [50.6, 36.8], [50.5, 36.7]],
  [[51.05, 35.66], [51.2, 35.65], [51.326, 35.667]], [[50.939, 35.84], [50.97, 35.7], [51.05, 35.66], [51.05, 35.5]], [[51.44, 35.6], [51.65, 35.33], [51.68, 35.209]],
  [[51.6, 35.72], [51.65, 35.58], [51.7, 35.46]], [[52.063, 35.846], [51.95, 35.9], [51.85, 35.93]], [[52.06, 35.72], [52.05, 35.6], [52.0, 35.48], [51.93, 35.388]], [[50.74, 35.95], [50.5, 35.85], [50.2, 35.8]],
  [[52.774, 35.757], [53.0, 35.72], [53.39, 35.577]], [[50.0, 37.21], [49.95, 37.4]], [[50.15, 37.2], [50.0, 37.05], [49.9, 36.95]], [[52.31, 35.985], [52.5, 36.0], [52.7, 35.95]],
];

// name, place, size, kind, optional [dx, dy] of the label from the dot in units
const PLACES = [
  ['تهران', [51.389, 35.689], .36, 'city', [0, 1.62], 1], ['کرج', [50.939, 35.84], .25, 'town'], ['شهریار', [51.059, 35.66], .19, 'town'], ['پردیس', [51.776, 35.741], .2, 'town', [0, .34]],
  ['دماوند', [52.065, 35.718], .2, 'town', [0, .4]], ['فیروزکوه', [52.774, 35.757], .22, 'town'], ['آمل', [52.351, 36.47], .27, 'town', [-.42, .12]], ['بابل', [52.679, 36.551], .27, 'town', [.45, .1]],
  ['امیرکلا', [52.665, 36.596], .18, 'town', [-.48, 0]], ['بابلسر', [52.657, 36.69], .24, 'town', [.62, .2]], ['محمودآباد', [52.263, 36.62], .2, 'town', [0, .38]], ['نور', [52.014, 36.565], .22, 'town'],
  ['ساری', [53.06, 36.563], .28, 'town'], ['قائم‌شهر', [52.86, 36.463], .22, 'town', [.1, .42]], ['چالوس', [51.417, 36.65], .24, 'town'], ['رامسر', [50.658, 36.9], .22, 'town'], ['تنکابن', [50.874, 36.8], .2, 'town'],
  ['لاهیجان', [50.004, 37.207], .2, 'town'], ['قزوین', [50.004, 36.269], .26, 'town'], ['ورامین', [51.65, 35.325], .2, 'town'], ['جوادآباد', [51.68, 35.209], .18, 'town'], ['گرمسار', [52.341, 35.218], .22, 'town'], ['قم', [50.876, 34.641], .3, 'town'],
  ['مازندران', [52.02, 36.36], .3, 'area'], ['البرز', [50.9, 36.13], .3, 'area'], ['دریای خزر', [52.18, 37.12], .6, 'sea'],
];

const SETTLED = [ // built-up areas: place, half width, half height
  [[51.37, 35.7], 1.22, .62], [[50.95, 35.83], .42, .26], [[51.06, 35.66], .22, .16], [[51.79, 35.735], .16, .1], [[52.351, 36.47], .22, .17], [[52.679, 36.551], .24, .19], [[52.657, 36.69], .2, .09],
  [[52.86, 36.463], .2, .15], [[53.06, 36.563], .26, .19], [[51.42, 36.65], .2, .1], [[52.014, 36.565], .15, .08], [[50.004, 36.269], .24, .17], [[50.65, 36.9], .16, .08], [[52.263, 36.62], .15, .08], [[51.65, 35.33], .2, .14], [[52.341, 35.225], .18, .1], [[50.876, 34.641], .4, .28],
];

const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const randomFrom = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ragged = x => Math.sin(x * 2.1) * .4 + Math.sin(x * 5.3 + 1) * .27 + Math.sin(x * 11.7 + 2) * .19 + Math.sin(x * 27 + 4) * .13 + Math.sin(x * 61) * .08;

// n evenly spaced points on a smooth curve through pts
function curve(pts, n) {
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    for (let t = 0; t < 1; t += .05)
      dense.push([0, 1].map(k => b[k] + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))));
  }
  dense.push(pts.at(-1));
  const run = [0];
  for (let i = 1; i < dense.length; i++) run.push(run[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  let j = 1;
  return Array.from({ length: n }, (_, k) => {
    const want = run.at(-1) * k / (n - 1);
    while (j < run.length - 1 && run[j] < want) j++;
    const t = (want - run[j - 1]) / (run[j] - run[j - 1]);
    return [0, 1].map(i => lerp(dense[j - 1][i], dense[j][i], t));
  });
}

export const coast = COAST;
export const route = curve(HARAZ, 64);
export const routeAt = s => {
  const x = Math.min(.99999, Math.max(0, s)) * (route.length - 1), i = Math.floor(x);
  return [0, 1].map(k => lerp(route[i][k], route[i + 1][k], x - i));
};
export const damavand = at([52.109, 35.9515]);

// Where the Alborz range begins and ends, every half unit from the west: [north foot, south foot]
const coastZ = x => { const i = Math.max(1, COAST.findIndex(p => p[0] > x)); const [a, b] = [COAST[i - 1], COAST[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };
const northFoot = x => coastZ(x) + .35 + 2 * smoothstep(2, 7, x);
const southFoot = x => -.95 + 1.3 * smoothstep(.5, 4, x) + .6 * Math.min(0, x + 2.2);
export const foot = Array.from({ length: BOX[2] * 2 + 1 }, (_, i) => [northFoot(BOX[0] + i / 2), southFoot(BOX[0] + i / 2)]);

export function paint(c) {
  const PX = 4096 / BOX[2];
  const canvas = Object.assign(document.createElement('canvas'), { width: 4096, height: Math.round(BOX[3] * PX) });
  const g = canvas.getContext('2d');
  const random = randomFrom(7);
  const units = () => g.setTransform(PX, 0, 0, PX, -BOX[0] * PX, -BOX[1] * PX);
  const line = (pts, width, colour, dash = []) => {
    Object.assign(g, { lineWidth: width, strokeStyle: colour }); g.setLineDash(dash);
    g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke();
  };
  const shape = (pts, colour) => { g.fillStyle = colour; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); };
  const blob = ([x, y], w, h, seed) => Array.from({ length: 72 }, (_, i) => {
    const a = i / 72 * Math.PI * 2, r = 1 + .16 * Math.sin(a * 3 + seed) + .1 * Math.sin(a * 5 + seed * 2) + .07 * Math.sin(a * 11 + seed * 3);
    return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r];
  });
  const across = f => Array.from({ length: BOX[2] * 40 + 1 }, (_, i) => { const x = BOX[0] + i / 40; return [x, f(x)]; });

  units();
  Object.assign(g, { lineCap: 'round', lineJoin: 'round' });
  g.fillStyle = c.land; g.fillRect(...BOX);

  // Fields on both sides of the range, then the Hyrcanian forest on its northern slope
  for (let i = 0; i < 90; i++) {
    const x = BOX[0] + random() * BOX[2], north = i % 2;
    shape(blob([x, north ? lerp(coastZ(x), northFoot(x), random()) : southFoot(x) + .5 + random() * 5], .15 + random() * .5, .08 + random() * .25, i), c.plain);
  }
  const belt = (top, depth, seed) => [...across(x => northFoot(x) + top + .16 * ragged(x * 1.3 + seed)), ...across(x => northFoot(x) + depth + .55 * ragged(x + seed)).reverse()];
  shape(belt(-.1, 1.75, 0), c.forest);
  shape(belt(.35, 1.1, 9), c.wood);

  shape([...COAST, [BOX[0] + BOX[2], BOX[1]], [BOX[0], BOX[1]]], c.sea);

  // Towns with their street grids
  SETTLED.forEach(([place, w, h], i) => {
    const area = blob(at(place), w, h, i);
    shape(area, c.urban);
    g.save(); g.clip();
    const [x, y] = at(place), turn = .12 * Math.sin(i * 7);
    for (let d = -2; d <= 2; d += .085) {
      line([[x + d - 2 * turn, y - 2], [x + d + 2 * turn, y + 2]], .012, c.street);
      line([[x - 2, y + d + 2 * turn], [x + 2, y + d - 2 * turn]], .012, c.street);
    }
    g.restore();
  });

  line(across(x => lerp(northFoot(x), southFoot(x), .62) + .3 * ragged(x * .8)), .022, c.border, [.12, .1]);
  for (const r of LANES) line(curve(r.map(at), 80), .05, c.edge);
  for (const r of LANES) line(curve(r.map(at), 80), .032, c.street);
  const main = [HARAZ, ...ROADS.map(r => r.map(at))].map(r => curve(r, 160));
  for (const r of main) line(r, .085, c.casing);
  for (const r of main) line(r, .055, c.road);

  // Labels are drawn taller than normal: the camera sees them lying down. Tehran is seen from above, so it stays true.
  g.setTransform(1, 0, 0, 1, 0, 0); g.setLineDash([]);
  Object.assign(g, { textAlign: 'center', textBaseline: 'middle', direction: 'rtl' });
  for (const [name, place, size, kind, [dx, dy] = [0, .36], tall = 1.45] of PLACES) {
    const [x, y] = at(place), flat = kind === 'sea' || kind === 'area';
    if (!flat) {
      g.beginPath(); g.arc((x - BOX[0]) * PX, (y - BOX[1]) * PX, .055 * PX, 0, 7);
      Object.assign(g, { fillStyle: c.dot, strokeStyle: c.halo, lineWidth: .03 * PX }); g.stroke(); g.fill();
    }
    g.setTransform(1, 0, 0, tall, (x + (flat ? 0 : dx) - BOX[0]) * PX, (y + (flat ? 0 : dy) - BOX[1]) * PX);
    g.font = `${size * PX}px Ravi, sans-serif`;
    g.lineWidth = size * PX * .22; g.strokeStyle = c.halo; g.fillStyle = { sea: c.seaText, area: c.border, city: c.city, town: c.town }[kind];
    if (!flat) g.strokeText(name, 0, 0);
    g.fillText(name, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  return canvas;
}
