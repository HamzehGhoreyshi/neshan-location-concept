#version 300 es
// The whole picture: the ground (a relief map), the pin with its hat, and the sparkles.
// Every shape is a distance function, so there are no models. All motion arrives as uniforms from motion.js.
precision highp float;

uniform vec2 res;
uniform float phase;              // 0 to 2π over one loop. Idle motion uses whole multiples of it, so the loop closes
uniform sampler2D day, night, land;
uniform vec4 box;
uniform vec2 peak;

uniform vec3 focus;               // camera
uniform float pitch, dist;

uniform vec3 pos;                 // pin
uniform vec2 lean, curl, slosh;
uniform float squash, yaw, nod, open, lid, fill, wave;
uniform vec3 pal[4];

uniform vec3 hat;                 // hat: slide and lift
uniform vec2 hatLean;
uniform float hatSpin;

uniform vec2 lit;                 // lit part of the route, from and to
uniform float dark, lamp, ping, dot_, burst;

out vec4 o;

const float FOV = .425, TIP = 1.7;
const vec3 KEY = normalize(vec3(-.55, .8, .5)), SUN = normalize(vec3(-.10, 1., .06));
const float A = .9, B = .64;      // the logo ring: outer and inner radius

vec3 stretch;
vec2 csLeanX, csLeanY, csHatX, csHatY, csSpin, csYaw;

vec2 cs(float a) { return vec2(cos(a), sin(a)); }
vec2 turn(vec2 v, vec2 c) { return vec2(c.x * v.x - c.y * v.y, c.y * v.x + c.x * v.y); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// ---------------------------------------------------------------- pin

vec3 toBody(vec3 p) {             // origin at the middle of the head, tip at -TIP
  p = (p - pos) / stretch;
  p.xy = turn(p.xy, csLeanX);
  p.yz = turn(p.yz, csLeanY);
  p.y -= .45;
  float below = max(0., .2 - p.y);
  p.xz -= curl * below * below;
  return p;
}
vec3 toHat(vec3 p) {
  p -= vec3(hat.x, .6 + hat.y, hat.z);
  p.xy = turn(p.xy, csHatX);
  p.yz = turn(p.yz, csHatY);
  return p;
}
vec2 toLogo(vec3 p) { return turn(vec2(p.x, -p.z), csSpin); } // seen from above, coral point up

float pin(vec3 p) {
  float r = length(p.xz), t = max(-p.y, 0.) / TIP;
  float d = p.y > 0. ? length(p) - 1. : (r - 1. + pow(t, 1.5)) / sqrt(1. + 2.25 * t / (TIP * TIP));
  return smax(d, -p.y - TIP * .93, .22);
}
float drop(vec2 p, float r) {     // a circle pulled out to a point towards +y: the angle is the one in Neshan's logo
  p.x = abs(p.x);
  return p.y * .573 > p.x * .820 ? dot(p, vec2(.573, .820)) - r : length(p) - r;
}
float ring(vec3 p) {
  vec2 u = toLogo(p);
  float outer = drop(vec2(u.x, abs(u.y)), A);
  outer = min(outer, (abs(abs(u.x) - A) * .11 + abs(u.y) * .17 - .0187 * A) / .2025); // the two small side points
  float band = max(outer, -drop(-u, B));
  vec2 w = vec2(band, abs(p.y) - .19) + .115;
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .115;
}
float dome(vec3 p) {
  vec3 r = vec3(.72, .4, .72);
  float k = length(p / r);
  return k * (k - 1.) / length(p / (r * r));
}
float core(vec3 p) {              // the green heart of the logo: a square with a round petal on each side
  vec2 u = abs(toLogo(p));
  if (u.x < u.y) u = u.yx;
  p.y -= .40 - .30 * dot(u, u);   // bent over the dome
  vec2 q = u - .331;
  float flat_ = min(length(u - vec2(.171, 0)) - .252, length(max(q, 0.)) + min(max(q.x, q.y), 0.));
  vec2 w = vec2(flat_, abs(p.y) - .13) + .075;
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .075;
}

int part;
float scene(vec3 p) {
  vec3 b = toBody(p), h = toHat(b);
  float d = pin(b), r = ring(h), m = dome(h), c = core(h);
  part = 1;
  if (r < d) d = r, part = 2;
  if (m < d) d = m, part = 3;
  if (c < d) d = c, part = 4;
  return d * min(stretch.x, stretch.y);
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(1, -1) * .0025;
  return normalize(e.xyy * scene(p + e.xyy) + e.yyx * scene(p + e.yyx) + e.yxy * scene(p + e.yxy) + e.xxx * scene(p + e.xxx));
}

// ---------------------------------------------------------------- what fills the pin

float terrain(vec3 q) {           // folded, slowly drifting height field
  q *= 1.1;
  q += .6 * sin(q.yzx * 1.5 + vec3(0, 2, 4) + phase * vec3(3, 2, 4));
  q += .3 * sin(q.zxy * 2.7 + vec3(1, 5, 3) - phase * vec3(4, 3, 5));
  return .5 + .5 * sin(q.x * 1.3 + q.y * 1.9 + q.z * .8 + phase * 2.);
}
vec3 ramp(float h) {
  h *= 3.;
  vec3 c = mix(pal[0], pal[1], smoothstep(0., 1., h));
  c = mix(c, pal[2], smoothstep(1., 2., h));
  return mix(c, pal[3], smoothstep(2.1, 3., h));
}
vec3 atlas(vec3 q, float px) {    // coloured by height, with contour lines, like a relief map
  float h = terrain(q);
  vec2 slope = vec2(terrain(q + vec3(px, 0, 0)) - h, terrain(q + vec3(0, px, 0)) - h);
  float steps = 8., w = max(length(slope) * steps, 1e-4) * 1.2;
  float line = abs(fract(h * steps) - .5);
  line = 1. - smoothstep(w * .4, w * 1.4, .5 - line);
  float major = step(.5, fract(floor(h * steps + .5) / 4. + .1) * 4. < 1. ? 1. : 0.);
  vec3 c = ramp(h);
  return mix(c, vec3(1), line * mix(.26, .62, major) * smoothstep(1., .25, w));
}

float eyes(vec3 q, float px, out float gloss) {
  vec2 a = vec2(atan(q.x, q.z), asin(clamp(normalize(q).y, -1., 1.)) - .10 - nod);
  a.x = (abs(a.x) - .175) * cos(a.y);
  vec2 r = vec2(.105, .135);
  float shut = abs(lid);
  r.y *= mix(max(open, .06), .75, shut);
  r.x *= 1. + .18 * shut;
  float d = (length(a / r) - 1.) * min(r.x, r.y);
  float cut = mix(2.6, .42, shut) * r.y * sign(lid + 1e-4);     // the lid slides over: from below when happy, from above when asleep
  d = max(d, -(length((a + vec2(0, cut)) / (r * vec2(1.12, 1.))) - 1.) * min(r.x, r.y));
  vec2 g = (a - vec2(-.03, .045)) / r;
  gloss = smoothstep(1.1, 0., length(g * vec2(1.3, 1.5))) * (1. - shut) * open;
  return 1. - smoothstep(-px, px, d);
}

vec3 paintPin(vec3 p, vec3 rd, float px, vec3 under) {
  scene(p);
  int id = part;
  vec3 n = normalAt(p), b = toBody(p), m = reflect(rd, n);
  float key = dot(n, KEY) * .5 + .5, rim = pow(clamp(1. + dot(n, rd), 0., 1.), 3.);
  float softbox = smoothstep(.70, .96, dot(m, normalize(vec3(-.5, .75, .45))));
  float strip = smoothstep(.86, .97, dot(m, normalize(vec3(.75, .45, .4))));
  float ao = clamp(scene(p + n * .16) / (.16 * min(stretch.x, stretch.y)), 0., 1.);
  float up = n.y * .5 + .5;

  // glazed porcelain: cool shade, warm light, the ground's colour coming back from below
  vec3 white = mix(vec3(.56, .62, .78), vec3(.955, .96, .972), smoothstep(.16, .80, key));
  white = mix(white, under * 1.04, .46 * pow(1. - up, 1.5));
  white += .075 * softbox + .05 * strip;
  vec3 col = white;

  if (id == 2) {
    vec2 u = toLogo(toHat(b));
    vec3 coral = mix(vec3(.922, .369, .376), vec3(.80, .29, .31), smoothstep(-.02, .02, u.x));
    vec3 navy = mix(vec3(.137, .302, .412), vec3(.075, .225, .325), smoothstep(-.02, .02, u.x));
    col = mix(navy, coral, smoothstep(-.012, .012, u.y));
    col = col * mix(.72, 1.14, smoothstep(.1, .95, key)) + softbox * .20 + strip * .08 + rim * vec3(.20, .22, .26);
  } else if (id == 4) {
    col = vec3(.063, .725, .565) * mix(.62, 1.15, smoothstep(.1, .95, key)) + softbox * .22 + strip * .08 + rim * vec3(.16, .25, .22);
  } else if (id == 1) {
    vec3 q = b;
    q.xz = turn(q.xz, csYaw);
    float level = mix(-1.45, 1.85, fill) - (p.y - pos.y) / stretch.y + dot(slosh, (p - pos).xz)
      + wave * (.085 * sin(p.x * 3.2 + 22. * phase) + .055 * sin(p.z * 4.1 + p.x * 2.3 - 17. * phase));
    float wet = smoothstep(-px, px, level);
    if (wet > 0.) {
      vec3 ink = atlas(q, px) * mix(.80, 1.06, smoothstep(.1, .8, key));
      // glints: towns seen from high up
      float around = atan(q.x, q.z);
      for (int i = 0; i < 9; i++) {
        float f = float(i);
        vec2 g = abs(vec2(mod(around - hash(f) * 6.283 + 3.1416, 6.2832) - 3.1416, q.y - mix(-1.1, .75, hash(f + 20.))) * vec2(max(length(q.xz), .2), 1.));
        float on = pow(.5 + .5 * sin(phase * floor(5. + 6. * hash(f + 40.)) + f * 2.), 5.);
        ink += on * (.9 * exp(-g.x * 70. - g.y * 14.) + .9 * exp(-g.y * 70. - g.x * 14.) + .5 * exp(-dot(g, g) * 900.));
      }
      ink = mix(ink, vec3(.93, .96, 1.), rim * .75) + softbox * .22 + strip * .10;   // glass around it
      col = mix(col, ink, wet);
    }
    float skin = smoothstep(.0, .04, fill) * smoothstep(1., .93, fill);
    col = mix(col, mix(pal[3], vec3(1), .6), skin * (exp(-abs(level) * 34.) + .35 * exp(-abs(level) * 9.) * (1. - wet)));

    float gloss, e = eyes(q, px / length(q), gloss) * step(0., q.z);
    col = mix(col, vec3(.05, .06, .085) + gloss * .36, e);
  }
  if (id == 1 || id == 3) col = mix(col, white + .10, rim * .22 * (1. - fill));
  col *= mix(vec3(.60, .62, .74), vec3(1), smoothstep(0., 1., ao));

  // night: moonlight outside, a warm lamp inside the porcelain
  vec3 moon = col * mix(vec3(.20, .25, .47), vec3(.50, .58, .88), smoothstep(.15, .95, key));
  if (id == 1 && fill < .5) {
    float glow = lamp * smoothstep(1.5, .1, length(b + vec3(0, .55, 0))) * smoothstep(.03, .3, dot(col, vec3(.33)));
    moon = mix(moon, mix(vec3(.98, .62, .36), vec3(1., .90, .68), glow), glow * .92);
  }
  return mix(col, moon, dark);
}

// ---------------------------------------------------------------- ground

vec4 landAt(vec2 p) { return textureLod(land, (p - box.xy) / box.zw, 0.); }

float shadow(vec3 p) {
  float s = 1., t = .1;
  for (int i = 0; i < 22; i++) {
    float d = scene(p + SUN * t);
    s = min(s, .5 + 1.9 * d / t);
    t += clamp(d * .8, .1, .6);
    if (s < 0. || t > 6.5) break;
  }
  s = clamp(s, 0., 1.);
  return s * s * (3. - 2. * s);
}

vec3 mapAt(vec2 p, float lod) {
  vec2 uv = (p - box.xy) / box.zw;
  return mix(textureLod(day, uv, lod).rgb, textureLod(night, uv, lod).rgb, dark);
}

vec3 paintGround(vec3 p, float px) {
  vec4 g = landAt(p.xz);
  vec2 e = vec2(.022, 0);
  vec3 n = normalize(vec3(landAt(p.xz - e).r - landAt(p.xz + e).r, e.x * 2., landAt(p.xz - e.yx).r - landAt(p.xz + e.yx).r));
  float away = length((p.xz - focus.xz) * vec2(1., .82));

  float texel = box.z / 4096.;
  float blur = smoothstep(3.5, 11., away) * 2.2;                       // out of focus far away, like a model
  vec3 col = mapAt(p.xz, max(0., log2(px / texel) - .35) + blur);

  float height = max(g.r, 0.);
  col = mix(col, col * vec3(.945, .95, .93), smoothstep(.03, .4, height));
  float snow = smoothstep(.80, .98, height + .10 * sin(atan(p.x - peak.x, p.z - peak.y) * 7.));
  col = mix(col, mix(vec3(1), vec3(.62, .70, .92), dark), snow);
  float sun = dot(n, KEY) / KEY.y;                                     // 1 on flat ground
  vec3 shade = mix(vec3(.70, .75, .86), vec3(1), smoothstep(.1, 1., sun)) * mix(1., 1.06, smoothstep(1., 1.35, sun));
  col *= mix(vec3(1), shade, smoothstep(.0, .08, height));

  // sea: shallow water, foam rolling in, slow glitter
  float sea = smoothstep(.02, -.02, g.g), off = -g.g;
  vec3 shallow = mix(vec3(.74, .93, .95), vec3(.20, .36, .62), dark);
  col = mix(col, shallow, sea * .75 * exp(-off * 2.6));
  float roll = sin(off * 15. + 24. * phase + 1.6 * sin(p.x * 1.7) + sin(p.x * 4.3 + 6. * phase));
  col += sea * smoothstep(.80, .99, roll) * exp(-off * 2.2) * mix(.26, .12, dark);
  float swell = sin(p.x * 5. + p.z * 11. + 9. * phase) * sin(p.x * 3.1 - p.z * 7. - 7. * phase);
  col += sea * .010 * swell * smoothstep(9., 3., away);

  // route: Neshan blue in a white casing, brighter pulses running ahead
  float on = smoothstep(lit.x - .003, lit.x + .003, g.a) * smoothstep(lit.y + .003, lit.y - .003, g.a);
  float w = max(px, .004);
  col = mix(col, mix(vec3(1), vec3(.10, .20, .42), dark), on * smoothstep(.115 + w, .115 - w, g.b));
  vec3 blue = mix(vec3(.098, .463, .824), vec3(.30, .68, 1.), dark);
  blue = mix(blue, vec3(.55, .86, 1.), .75 * smoothstep(.55, 1., sin(g.a * 150. - 60. * phase * (1. - 2. * step(.5, dark)))));
  col = mix(col, blue, on * smoothstep(.072 + w, .072 - w, g.b));
  col += dark * on * vec3(.10, .26, .55) * exp(-g.b * 7.);

  // location dot and the rings it sends out
  float r = length(p.xz - pos.xz);
  for (int i = 0; i < 3; i++) {
    float k = clamp(ping * 1.7 - float(i) * .35, 0., 1.);
    float edge = k * 2.9;
    float disc = smoothstep(edge + w, edge - w, r), rim = disc * smoothstep(edge - .05 - w, edge - .05 + w, r);
    col = mix(col, vec3(.098, .463, .824), (disc * .13 + rim * .75) * (1. - k) * step(.001, k));
  }
  col = mix(col, vec3(1), smoothstep(.20 * dot_ + w, .20 * dot_ - w, r) * step(.01, dot_));
  col = mix(col, vec3(.098, .463, .824), smoothstep(.13 * dot_ + w, .13 * dot_ - w, r) * step(.01, dot_));

  // the pin's shadow by day, its lamplight by night
  vec3 q = p - vec3(pos.x, 0, pos.z);
  if (dot(q.xz, q.xz) < 16.) {
    float s = shadow(p + vec3(0, .02, 0));
    col *= mix(mix(vec3(.60, .66, .80), vec3(.45, .48, .62), dark), vec3(1), s);
  }
  vec3 moonlit = col * vec3(.80, .86, 1.06);
  moonlit += lamp * mapAt(p.xz, 2.) * vec3(1.5, .95, .45) * exp(-dot(q.xz, q.xz) * .32) * 1.15;
  col = mix(col, moonlit, dark);

  vec3 haze = mix(vec3(.955, .966, .976), vec3(.085, .108, .19), dark);
  return mix(col, haze, smoothstep(5.5, 15., away) * .96);
}

float hitGround(vec3 ro, vec3 rd) {
  float t = (1.6 - ro.y) / rd.y;
  for (int i = 0; i < 80; i++) {
    vec3 p = ro + rd * t;
    float d = p.y - landAt(p.xz).r;
    if (d < .0015 * t * .1) break;
    t += d * .6;
  }
  return t;
}

// ---------------------------------------------------------------- picture

void main() {
  csLeanX = cs(lean.x); csLeanY = cs(lean.y); csHatX = cs(hatLean.x); csHatY = cs(hatLean.y);
  csSpin = cs(hatSpin + .5236); csYaw = cs(yaw);
  stretch = vec3(1. / sqrt(squash), squash, 1. / sqrt(squash));

  vec2 uv = (gl_FragCoord.xy - .5 * res) / min(res.x, res.y);
  vec3 back = vec3(0, sin(pitch), cos(pitch)), top = vec3(0, cos(pitch), -sin(pitch));
  vec3 ro = focus + back * dist, rd = normalize(vec3(uv.x * FOV, 0, 0) + top * uv.y * FOV - back);
  float pixel = FOV / min(res.x, res.y);

  float tg = hitGround(ro, rd);
  vec3 col = paintGround(ro + rd * tg, pixel * tg);

  // pin: only inside its bounding ball. Near misses fade the edge, so it stays smooth without extra samples
  vec3 c = ro - pos - vec3(0, .4 + hat.y * .5, 0);
  float hb = dot(c, rd), hc = dot(c, c) - pow(2.55 + hat.y * .5, 2.), disc = hb * hb - hc;
  if (disc > 0.) {
    float t = max(0., -hb - sqrt(disc)), end = min(-hb + sqrt(disc), tg), best = 1e3, bestT = t;
    for (int i = 0; i < 90 && t < end; i++) {
      float d = scene(ro + rd * t) / (pixel * t);
      if (d < best) best = d, bestT = t;
      if (d < .15) break;
      t += d * pixel * t * .85;
    }
    if (best < 1.) {
      vec3 under = mapAt(pos.xz, 7.);
      col = mix(col, paintPin(ro + rd * bestT, rd, pixel * bestT, under), smoothstep(1., .2, best));
    }
  }

  // sparkles: the four-point star of a compass
  if (burst > 0. && burst < 1.) for (int i = 0; i < 12; i++) {
    float f = float(i), a = f * .5236 + hash(f) * .5, far = 1.55 + 1.15 * hash(f + 9.);
    float go = 1. - pow(1. - clamp(burst * 1.25 - hash(f + 3.) * .25, 0., 1.), 3.);
    vec3 v = pos + vec3(0, .5, 0) + (vec3(1, 0, 0) * cos(a) + top * sin(a)) * far * mix(.6, 1.25, go) - ro;
    vec2 q = abs(uv - vec2(v.x, dot(v, top)) / (-dot(v, back) * FOV));
    float size = (.018 + .022 * hash(f + 5.)) * sin(3.1416 * go) * (.8 + .2 * sin(phase * 90. + f));
    float star = sqrt(q.x) + sqrt(q.y) - sqrt(max(size, 1e-5));
    vec3 tint = i % 3 == 0 ? vec3(1., .80, .36) : i % 3 == 1 ? vec3(.063, .725, .565) : vec3(.96, .42, .42);
    col = mix(col, tint, smoothstep(.012, -.012, star) * step(.001, size));
  }

  col *= 1. - .10 * dot(uv, uv) * mix(1., 2.6, dark);
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  o = vec4(col, 1);
}
