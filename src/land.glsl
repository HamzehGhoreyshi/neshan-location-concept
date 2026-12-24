#version 300 es
// Runs once at start. What the scene needs to know about the ground, as one texture:
// r = height, g = distance to the coast (land +, sea -), b = distance to the route, a = how far along the route (0 to 1).
precision highp float;

uniform vec2 size;
uniform vec4 box;                 // west, north, width, height
uniform vec2 coast[36], route[64], foot[51];
uniform vec2 peak;                // Damavand
out vec4 o;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float ridges(vec2 p) {
  float sum = 0., amp = .62;
  for (int i = 0; i < 4; i++) {
    float n = 2. * noise(p) - 1.;
    n = 1. - sqrt(n * n + .012);    // rounded crests
    sum += amp * n * n;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    amp *= .33;
  }
  return sum;
}
vec2 toSegment(vec2 p, vec2 a, vec2 b) { // distance, position along it
  vec2 d = b - a;
  float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.);
  return vec2(length(p - a - d * t), t);
}

void main() {
  vec2 p = box.xy + gl_FragCoord.xy / size * box.zw;

  float shore = 1e3, side = 1.;
  for (int i = 0; i < 35; i++) {
    vec2 a = coast[i], b = coast[i + 1];
    shore = min(shore, toSegment(p, a, b).x);
    if (p.x >= a.x && p.x < b.x) side = p.y > mix(a.y, b.y, (p.x - a.x) / (b.x - a.x)) ? 1. : -1.;
  }
  shore *= side;

  vec2 way = vec2(1e3, 0.);
  for (int i = 0; i < 63; i++) {
    vec2 s = toSegment(p, route[i], route[i + 1]);
    if (s.x < way.x) way = vec2(s.x, (float(i) + s.y) / 63.);
  }

  // The Alborz range between its two feet, cut by the valley the road runs in
  float x = clamp((p.x - box.x) * 2., 0., 49.99);
  vec2 f = mix(foot[int(x)], foot[int(x) + 1], fract(x));
  float range = smoothstep(0., 1.1, f.y - p.y) * smoothstep(0., 2., p.y - f.x);
  float h = range * (.04 + .62 * ridges(p * .75 + 2.));
  float r = length(p - peak);
  float a = atan(p.y - peak.y, p.x - peak.x);
  float cone = 1.5 * pow(max(0., 1. - r / 1.3), 1.35);
  cone += .035 * sin(a * 9. + 4. * noise(p * 3.)) * smoothstep(0., .5, r) * smoothstep(1.3, .5, r);
  h = max(h * smoothstep(.3, 1.3, r), cone);
  h *= mix(.12, 1., smoothstep(.06, .6, way.x));
  h = mix(-.09, h + .012, smoothstep(-.1, .03, shore));

  o = vec4(h, shore, way);
}
