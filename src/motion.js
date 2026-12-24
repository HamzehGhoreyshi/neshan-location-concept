// The performance. Times follow the source clip beat for beat: look around, squat, fill, spin, celebrate, drain, sleep, wake.
// Every channel is a damped spring chasing eased targets, so nothing stops dead. Two laps are simulated and the second one is kept,
// which makes the loop seamless and every frame repeatable for the video export.

import { route, routeAt, damavand } from './map.js';

export const T = 1036 / 60; // seconds, same length as the source clip
const HZ = 240;
const DEG = Math.PI / 180;

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

// channel: [spring speed, damping, [from, to, value], ...]
const score = {
  // camera: from above the pin is Neshan's logo, from the front it is a character
  pitch: [9, 1, [.7, 1.9, 27 * DEG], [14.9, 16.4, 90 * DEG]],
  dist: [7, 1, [.7, 1.9, 16.6], [4.6, 5.6, 18.4], [9.3, 10, 15.6], [11.4, 12.6, 16.8], [14.9, 16.4, 13.6]],
  height: [7, 1, [.7, 1.9, 1.72], [9.7, 10.1, 2.2], [11, 11.6, 1.65], [14.9, 16.4, 1.72]],

  // body
  squash: [17, .42, [2.15, 2.4, .74], [2.85, 2.95, 1.17], [3.15, 3.4, 1], [4.85, 5, .88], [5.08, 5.2, 1.05], [5.5, 5.8, 1], [6.6, 6.82, .72], [6.93, 7.02, 1.22], [7.25, 7.5, 1],
    [7.75, 7.95, 1.08], [8.04, 8.08, .72], [8.3, 8.4, 1.06], [8.6, 8.8, 1], [9.55, 9.75, .82], [9.88, 9.98, 1.15], [10.2, 10.4, 1], [10.98, 11.04, .9], [11.15, 11.25, 1], [12, 12.6, .84], [15.3, 15.9, 1]],
  leanX: [11, .5, [1, 1.8, .13], [2.2, 2.5, .22], [2.85, 3, -.08], [3.3, 3.7, .08], [4.9, 5.05, -.08], [5.1, 5.4, .36], [6.4, 6.7, .1], [6.95, 7.2, .3], [7.8, 8.05, -.05], [8.3, 8.55, .2], [9.4, 9.7, 0],
    [9.9, 10.05, -.12], [10.4, 10.6, .1], [11.2, 11.4, 0], [11.9, 12.6, .55], [15.1, 16, 0]],
  leanY: [11, .5, [.9, 1.8, .16], [2.2, 2.4, .04], [2.85, 3, .24], [3.4, 3.8, .15], [6.6, 6.8, .02], [6.95, 7.15, .34], [8, 8.2, .05], [8.35, 8.6, .32], [9.4, 9.7, .15], [15, 16, 0]],
  yaw: [13, .7, [1.15, 1.35, -.8], [1.95, 2.1, 0], [4.35, 4.55, .55], [6.3, 6.5, .2], [6.9, 7, 0], [8.45, 8.6, .3], [9.3, 9.5, 0], [11.9, 12.4, -.3], [15.2, 16, 0]],
  nod: [13, .7, [.9, 1.3, .16], [1.6, 1.8, .03], [2.2, 2.4, -.24], [2.88, 3, .12], [3.4, 3.7, 0], [6.5, 6.7, .2], [7.4, 7.6, 0], [8.05, 8.15, -.1], [8.4, 8.6, 0], [12, 12.4, -.06], [15.2, 16, -.5]],
  lid: [26, .9, [9.76, 9.86, 1], [11.25, 11.35, 0], [12, 12.3, -1], [15.2, 15.6, 0]],
  fill: [14, .9, [2.9, 4.15, 1], [11.35, 12.4, 0]],
  wave: [8, 1, [2.8, 3, 1], [4.2, 5, .3], [11.2, 11.4, 1], [12.5, 13, 0]],
  mood: [12, 1, [5.5, 6.5, 1], [7.7, 8.6, 2], [9.6, 9.85, 3], [13, 13.1, 0]],

  // hat: a compass while searching, the logo while celebrating
  hatLift: [15, .62, [9.9, 10.1, 1.28], [10.75, 10.98, 0]],
  hatFlip: [13, .6, [9.92, 10.15, -62 * DEG], [10.7, 10.95, 0]],
  hatSpin: [9, .5, [.8, 1.7, 150 * DEG], [9.9, 10.15, 360 * DEG], [10.7, 10.95, 150 * DEG], [15, 16, 0]],
  hatSlide: [9, .6, [12.1, 12.7, 1], [15.1, 15.7, 0]],

  // journey: progress along the route, out by day and home by night
  drawn: [30, 1, [3.95, 4.9, 1], [11, 11.1, 0]],
  homeward: [30, 1, [12.2, 13, 1], [16.6, 16.7, 0]],
  gps: [18, .5, [2.9, 3.05, 1], [15.9, 16.2, 0]],
  dark: [12, 1, [11.6, 12.8, 1], [14.9, 16.2, 0]],
  lamp: [8, 1, [12.3, 13.2, 1], [14.9, 15.9, 0]],
};
const LEAP = [6.95, 8.05], FROM = .28, TO = .6;   // over Damavand instead of around it
const BLINKS = [1.62, 2.66, 5.35, 6.72, 8.12, 9.42];

// From, to and the colours of what the pin is filled with: city, mountain, sea, arrival
const MOODS = [['#1669cf', '#33bdf2', '#7be8c6', '#ecf7a0'], ['#0b6b58', '#10b990', '#9fe48d', '#fff6cf'], ['#173f58', '#1976d2', '#38b9f3', '#c9f7ff'], ['#c93b57', '#ee6361', '#ffa06c', '#ffeba8']]
  .map(m => m.flatMap(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)));

const target = (keys, t) => keys.reduce((v, [from, to, next]) => t > from ? lerp(v, next, ease(from, to, t)) : v, keys.at(-1)[2]);

function place(t) { // where the pin stands on the map, and how far along the route it is
  if (t > LEAP[0] && t < LEAP[1]) {
    const u = (t - LEAP[0]) / (LEAP[1] - LEAP[0]), [a, b] = [routeAt(FROM), routeAt(TO)];
    const xz = [0, 1].map(k => { const c = 2 * damavand[k] - (a[k] + b[k]) / 2; return (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * c + u * u * b[k]; });
    return { xz, s: lerp(FROM, TO, u), air: 2.15 * 4 * u * (1 - u) };
  }
  const s = target([[5.02, 6.8, FROM], [LEAP[1], LEAP[1] + .01, TO], [8.3, 9.75, 1], [12.7, 16, 0]], t);
  return { xz: routeAt(s), s, air: .55 * ease(13.4, 14, t) * ease(15.6, 15, t) };
}

function bake() {
  const names = Object.keys(score), x = {}, v = {}, frames = [], dt = 1 / HZ, steps = Math.round(T * HZ);
  const spring = (n, to, speed, damping) => {
    x[n] ??= to; v[n] ??= 0;
    v[n] += ((to - x[n]) * speed * speed - 2 * damping * speed * v[n]) * dt;
    return x[n] += v[n] * dt;
  };

  for (let i = 0; i < steps * 2; i++) {
    const t = i % steps / HZ, phase = t / T * 2 * Math.PI;
    for (const n of names) spring(n, target(score[n].slice(2), t), score[n][0], score[n][1]);

    const { xz, s, air } = place(t);
    const px = spring('px', xz[0], 24, 1), pz = spring('pz', xz[1], 24, 1);
    const asleep = Math.max(0, -x.lid), awake = 1 - asleep;
    const squash = x.squash * (1 + .022 * asleep * Math.sin(6 * phase) + .008 * awake * Math.sin(8 * phase));
    const hover = .4 + air + .05 * Math.sin(8 * phase) + .1 * asleep;
    const y = hover + 1.25 * squash;

    // things that trail behind: tail, liquid, hat, camera
    const tail = [spring('tx', -v.px * .035, 13, .35), spring('tz', -v.pz * .035, 13, .35)];
    const slosh = [spring('sx', v.leanX * .1 - v.px * .03, 9, .22), spring('sz', -v.pz * .03, 9, .22)];
    const swing = [spring('hx', x.leanX, 14, .3) - x.leanX, spring('hz', x.leanY, 14, .3) - x.leanY];
    const hop = Math.min(.35, Math.max(0, spring('hy', y + squash, 26, .5) - y - squash));
    const focus = [spring('fx', xz[0], 5, 1), x.height + .6 * air, spring('fz', xz[1], 5, 1)];

    if (i < steps) continue;
    const blink = BLINKS.reduce((o, b) => Math.min(o, Math.abs(t - b) / .085), 1);
    const m = Math.min(2.9999, Math.max(0, x.mood)), k = Math.floor(m);
    frames.push({
      phase, focus, pitch: x.pitch, dist: x.dist,
      pos: [px, y, pz], lean: [x.leanX, x.leanY], curl: tail, slosh, squash,
      yaw: (x.yaw + 2 * Math.PI * ease(LEAP[0] - .02, LEAP[1] + .05, t)), nod: x.nod, open: blink * blink, lid: x.lid,
      fill: Math.min(1, Math.max(0, x.fill)), wave: x.wave, pal: MOODS[k].map((c, j) => lerp(c, MOODS[k + 1][j], m - k)),
      hat: [.13 * x.hatSlide, Math.max(0, x.hatLift) + hop, .05 * x.hatSlide],
      hatLean: [swing[0] * .9 + .2 * x.hatSlide, x.hatFlip + swing[1] * .9 - .06 * x.hatSlide], hatSpin: x.hatSpin,
      lit: t < 11 ? [s, x.drawn] : [1 - x.homeward, s],
      dark: Math.min(1, Math.max(0, x.dark)), lamp: x.lamp * (.8 + .2 * Math.sin(6 * phase)), dot_: Math.max(0, x.gps) * Math.max(0, 1 - air * 1.5),
      ping: t > 9 ? ease(9.7, 9.71, t) * Math.min(1, (t - 9.7) / 1.5) % 1 : t > 2.2 ? Math.min(1, (t - 2.2) / 1.6) % 1 : 0,
      burst: Math.min(1, Math.max(0, (t - 9.92) / 1.25)),
    });
  }
  return frames;
}

const frames = bake();
export const stateAt = t => frames[Math.floor(t % T * HZ + 1e-6) % frames.length];
