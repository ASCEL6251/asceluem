import { addCampusLighting, addMainFacadeLighting } from "./campus-lighting.js";
import { addGate } from "./gate.js";
import { addBrandFloat, addBrandHalo } from "./brand-float.js";
import { addHighway, addHighwayTraffic, roadCenter } from "./highway.js";

(function () {
  let e = /* @__PURE__ */ new Float32Array(1048576),
    t = 0,
    n = 14,
    r = () => (n = (Math.imul(1664525, n) + 0x3c6ef35f) >>> 0) / 4294967296,
    i = (e) => e[Math.floor(r() * e.length)],
    a = 0xe1dbc2,
    o = 0xeeeae0,
    s = 0xa1322c,
    c = 2635579,
    l = 4671814;
  function u(n, r, i = 1, a = 0, o = 0, s = 0, c = 0, l = 0) {
    if (t + 11 > e.length) {
      let t = new Float32Array(e.length * 2);
      (t.set(e), (e = t));
    }
    ((e[t++] = n[0]),
      (e[t++] = n[1]),
      (e[t++] = n[2]),
      (e[t++] = ((r >> 16) * i) / 255),
      (e[t++] = (((r >> 8) & 255) * i) / 255),
      (e[t++] = ((r & 255) * i + 18 * (1 - i)) / 255),
      (e[t++] = a),
      (e[t++] = o),
      (e[t++] = s),
      (e[t++] = c),
      (e[t++] = l));
  }
  function d(e, t, n, r, i, a = 1, o = 0) {
    (u(e, i, a, o, 0, 1),
      u(t, i, a, o, 1, 1),
      u(n, i, a, o, 1, 0),
      u(n, i, a, o, 1, 0),
      u(r, i, a, o, 0, 0),
      u(e, i, a, o, 0, 1));
  }
  function f(e, t, n, r, i, a, o, s = 0) {
    let c = e - r / 2,
      l = e + r / 2,
      u = n + a / 2,
      f = n - a / 2,
      p = [
        [c, t, u],
        [l, t, u],
        [l, t, f],
        [c, t, f],
      ],
      m = p.map(([e, t, n]) => [e, t + i, n]);
    for (let e = 0; e < 4; e++) {
      let t = (e + 1) % 4;
      d(p[e], p[t], m[t], m[e], o, [0.9, 1, 0.74, 0.78][e], s);
    }
    (d(...m, o, 1.04, s), t > 1 && d(...p, o, 0.58, s === 23 ? 23 : 0));
  }
  function p(e, t, n, r, i, a = 0.02, o = 2) {
    d(
      [e - n / 2, a, t + r / 2],
      [e + n / 2, a, t + r / 2],
      [e + n / 2, a, t - r / 2],
      [e - n / 2, a, t - r / 2],
      i,
      1,
      o,
    );
  }
  function m(e, t, n, r, i, a, o = 0) {
    d(
      [e - r / 2, t, n],
      [e + r / 2, t, n],
      [e + r / 2, t + i, n],
      [e - r / 2, t + i, n],
      a,
      1,
      o,
    );
  }
  function h(e, t, n, r, i, a) {
    let o = (Math.PI * 2) / 16;
    for (let s = 0; s < 16; s++)
      for (let [c, l] of [
        [s, t],
        [s + 1, t],
        [s + 1, t + i],
        [s + 1, t + i],
        [s, t + i],
        [s, t],
      ])
        u(
          [e + r * Math.cos(c * o), l, n + r * Math.sin(c * o)],
          a,
          0.8 + 0.2 * Math.cos((c - 2) * o),
          12,
        );
  }
  function g(e, t, n, r, a, o) {
    (f(e, t - 0.13, n, r + 0.26, 0.1, 0.37, 0xbeb7a0, 12),
      m(e, t - 0.03, n, r + 0.1, a + 0.09, 0xbdbeb5),
      m(e, t, n + o * 0.035, r, a, i([c, 4609108, 3360327]), 13),
      m(e, t, n + o * 0.07, 0.07, a, 0xc9cac0),
      m(e, t + a * 0.78, n + o * 0.07, r, 0.06, 0xc9cac0));
  }
  function _(e, t, n, r, i, s = !1) {
    let u = i * 3.45 + 0.8;
    (f(e, 0, t, n, u, r, a, 12),
      f(e, 0, t, n + 0.4, 0.58, r + 0.4, 0x9b9583, 12));
    for (let a of [-1, 1]) {
      let l = t + a * (r / 2 + 0.035),
        d = Math.round(n / 3.4);
      for (let t = 0; t < d; t++) {
        let r = e + n * ((t + 0.5) / d - 0.5);
        for (let e = 0; e < i; e++) {
          let n = s && e === 0 && t % 8 == 3;
          (g(
            r,
            (n ? 0.19 : 1.35) + 3.45 * e,
            l,
            n ? 1.78 : 1.42,
            n ? 2.54 : 1.49,
            a,
          ),
            s &&
              t % 4 == 2 &&
              e > 0 &&
              f(r, 3.45 * e + 2.99, l, 2.06, 0.1, 0.77, 0xc1c0ac, 12));
        }
      }
      for (let o = 0; o < i; o++)
        for (let i = -1; i <= 1; i++) {
          let s = e + (a * n) / 2,
            l = t + i * r * 0.28,
            u = 1.35 + 3.45 * o;
          (f(s, u - 0.07, l, 0.13, 1.61, 1.48, 0xceccba),
            f(s + a * 0.065, u, l, 0.029, 1.49, 1.27, c, 13),
            f(s + a * 0.085, u, l, 0.035, 1.49, 0.065, 0xc5c8bf));
        }
      for (let t = 1; t <= i; t++)
        f(
          e,
          3.45 * t + 0.18,
          l,
          n + 0.28,
          0.15,
          s ? 0.49 : 0.35,
          s ? 9122605 : 0xc5c0ae,
          12,
        );
      (f(e, u, l, n + 0.28, 0.77, 0.27, o),
        f(e + (a * n) / 2, u, t, 0.27, 0.77, r, o));
    }
    if ((p(e, t, n - 0.35, r - 0.35, 0xa79582, u + 0.014), !s)) {
      for (let s = -1; s <= 1; s++) {
        let c = e + s * n * 0.32;
        (f(c, u, t, 3, 2.2, 3, o),
          f(c, u + 2.2, t, 3.2, 0.18, 3.2, a),
          f(c + 2.35, u, t, 1.4, 1.65, 1.4, 3358277),
          f(c + 0.26, 0, t + r / 2 + 0.49, 2.15, u, 1.44, 0xcecbbc, 12));
        for (let e = 0; e < i; e++)
          g(c + 0.2, 1.2 + 3.45 * e, t + r / 2 + 1.23, 1.08, 1.8, 1);
      }
      return;
    }
    for (let i = -n / 2 + 1; i < n / 2; i += 5)
      for (let a of [-1, 1]) {
        let o = t + a * (r / 2 - 0.42);
        (f(e + i, u, o, 0.11, 2.7, 0.14, l),
          i + 4.8 < n / 2 &&
            d(
              [e + i, u + 0.84, o],
              [e + i + 4.8, u + 2.69, o],
              [e + i + 4.8, u + 2.8, o],
              [e + i, u + 0.95, o],
              4145984,
            ));
      }
    let m = u + 2.79;
    for (let i of [-1, 1])
      f(e, m - 0.16, t + i * (r / 2 + 0.98), n + 2, 0.22, 0.16, 2519456);
    f(e, m - 0.06, t, n + 2, 0.11, r + 2, 2964287);
    for (let i of [-1, 1]) {
      let a = t + i * (r / 2 + 1);
      d(
        [e - n / 2 - 1, m, a],
        [e + n / 2 + 1, m, a],
        [e + n / 2 + 1, m + 0.68, t],
        [e - n / 2 - 1, m + 0.68, t],
        i > 0 ? 5483736 : 4889291,
        1,
        3,
      );
    }
    f(e, m + 0.65, t, n + 2, 0.1, 0.17, 7913443);
  }
  function v(e, t) {
    let n = t ? 22 : 11,
      r = t ? 13.9 : 12.8;
    f(e, 0, 9.7, n + 1, 14.4, 3.15, o, 12);
    for (let t = 0; t < 6; t++)
      f(e, t * 0.12, r - 0.96, n - t * 0.2, 0.13, 5.5 - t * 0.54, 0xbbb6a3, 12);
    for (let r = 0; r < 4; r++) {
      let i = 0.66 + 3.45 * r;
      for (let t of [-1, 1])
        g(e + t * n * 0.29, i + 0.93, 11.32, 1.66, 1.64, 1);
      g(e, i, 11.32, r ? 1.63 : 3.1, r ? 2.38 : 2.61, 1);
      let a = 3.45 * (r + 1) - 0.38;
      if ((f(e, a, 11.83, n * 0.87, 0.42, 1.44, s), r < 3 && t)) {
        let t = a + 0.42;
        (f(e, t + 0.77, 12.53, n * 0.87, 0.05, 0.055, l),
          f(e, t + 0.49, 12.53, n * 0.87, 0.025, 0.028, l));
        for (let r = -n * 0.415; r < n * 0.43; r += 0.7)
          f(e + r, t, 12.53, 0.028, 0.77, 0.028, l);
      }
    }
    let i = t ? 6 : 4;
    for (let a = 0; a < i; a++) {
      let s = e + n * 0.93 * (a / (i - 1) - 0.5);
      (h(s, 0.68, r, t ? 0.43 : 0.31, 12.7, o),
        f(s, 0.65, r, 0.94, 0.25, 0.94, o, 12));
    }
    if (
      (f(e, 13.37, r - 1.45, n + 1, 1.3, 4.3, t ? s : 1322595),
      m(e, 13.4, r + 0.73, n + 0.85, 1.25, o, t ? 4 : 5),
      t)
    ) {
      (u([e - n / 2 - 0.5, 14.65, r + 0.7], s),
        u([e, 15.65, r + 0.7], s),
        u([e + n / 2 + 0.5, 14.65, r + 0.7], s),
        m(e, 14.71, r + 0.74, 1.5, 0.75, 0xffffff, 16),
        f(e, 15.56, r + 0.34, 0.045, 4.45, 0.045, l));
      for (let t of [-1, 1])
        (m(e + t * 2.67, 1.11, 11.35, 0.71, 0.79, t < 0 ? 0x99312a : 5536100),
          f(e + t * 4.27, 0.07, 15.05, 0.7, 0.65, 0.7, 0xc39067, 12));
    }
    f(e, 16.4, 10, n + 2, 0.16, 4, 4824267, 3);
  }
  _(0, 0, 94, 17, 4, !0);
  addMainFacadeLighting(f, d);
  for (let e of [-36, 0, 36]) v(e, e === 0);
  for (let e of [-28, -13, 13, 28]) {
    f(e, 0, 9.3, 4.1, 14.9, 2.2, a);
    for (let t = 0; t < 4; t++) g(e, 1.35 + t * 3.45, 10.45, 1.55, 1.56, 1);
  }
  (_(-25, -57, 46, 17, 4, !0), _(-41, -29, 12, 43, 3, !0));
  for (let e of [-145, -184]) for (let t of [-22, 16]) _(t, e, 32, 12, 4);
  (_(-67, -150, 23, 15, 3),
    p(0, 0, 5200, 5200, 0xe3bd83, -0.21, 7),
    p(0, -92, 190, 248, 0xd8af71, -0.1),
    p(-3, -19, 110, 91, 0xa7a278, 0),
    p(-11, -30, 50, 37, 0xcb8062),
    p(-11, -30, 43, 29, 0xf2c898, 0.04),
    p(-11, -30, 41, 27, 0xb2a697, 0.06, 14),
    p(0, 18.8, 116, 5, 0xe1c69b, 0.07));
  for (let e of [-54, 53]) p(e, -86, 5, 233, 0xe1c69b, 0.08);
  for (let e of [-77, -131, -165]) p(0, e, 108, 5, 0xe3c69f, 0.09);
  (p(-3, -163, 4, 71, 0xe1c69b, 0.075), p(-38, 25, 9, 15, 0xd5bd99, 0.06));
  function b(e, t, n, r, i, a, o = 0) {
    let s = roadCenter(e) + n,
      c = roadCenter(t) + n,
      l = r / 2;
    d([e, a, s + l], [t, a, c + l], [t, a, c - l], [e, a, s - l], i, 1, o);
  }
  addHighway(b, f);
  p(-5, 37, 183, 8.7, 0xd4b480, -0.03, 2);
  for (let [e, t] of [
    [-93, -44],
    [-32, 95],
  ]) {
    (f((e + t) / 2, 0, 30, t - e, 1.32, 0.35, 0xb7b0a0, 12),
      f((e + t) / 2, 1.32, 30, t - e, 0.12, 0.49, 0xe4e4d8));
    for (let n = e; n < t; n += 5) f(n, 0, 30, 0.32, 1.38, 0.46, 0xacaaa0, 12);
  }
  addGate(f, m, d, p, u);
  addCampusLighting(f);
  addBrandFloat(u);
  for (let e of [-25, -11, 3])
    (f(e, 0.08, -45, 3, 0.44, 0.45, 8865842),
      f(e, 0.49, -45.21, 3, 0.4, 0.1, 0xad5b37));
  p(20, -108, 34, 20, o, 0.12, 6);
  for (let e of [-1, 1]) {
    (f(20 + 15 * e, 0, -108, 0.14, 3.4, 0.14, l),
      f(20 + 14 * e, 3.35, -108, 2, 0.12, 0.12, l),
      f(20 + 13 * e, 2.87, -108, 0.08, 1.04, 1.8, o));
    for (let t = 0; t < 16; t++) {
      let n = (t) => [
          20 + 12.7 * e + 0.26 * Math.cos(t),
          3,
          -108 + 0.26 * Math.sin(t),
        ],
        r = n((t * Math.PI) / 8),
        i = n(((t + 1) * Math.PI) / 8);
      (d(r, i, [i[0], 3.06, i[2]], [r[0], 3.06, r[2]], s),
        f(r[0], 2.62, r[2], 0.012, 0.38, 0.012, o));
    }
  }
  p(74, -106, 32, 67, 0xb9aa53);
  for (let e of [59, 89]) p(e, -106, 0.1, 64, o, 0.06);
  for (let e of [-74, -106, -138]) p(74, e, 30, 0.1, o, 0.06);
  for (let e of [-74, -138]) {
    for (let t of [71, 77]) f(t, 0, e, 0.12, 2.4, 0.12, o);
    f(74, 2.4, e, 6, 0.12, 0.12, o);
  }
  function x(e, t, n, i, a, o) {
    let s = r() * 6,
      c = (o, c) => {
        let l = o * 1.2566 + s + 0.314 * c,
          u = Math.cos(l),
          d = Math.sin(l),
          f = 0.8 + r() * 0.27;
        return [
          [e + i * u * f, t + a * (c * 0.43 + r() * 0.22), n + i * d * f],
          0.75 + c * 0.18 - u * 0.22 + d * 0.1 + r() * 0.08,
        ];
      },
      l = [],
      d = [];
    for (let e = 0; e < 5; e++) (l.push(c(e, -1)), d.push(c(e, 1)));
    for (let r = 0; r < 5; r++) {
      let i = (r + 1) % 5;
      for (let [s, c] of [
        l[r],
        l[i],
        [[e, t - a, n], 0.33],
        l[r],
        l[i],
        d[r],
        d[r],
        d[i],
        l[i],
        d[r],
        d[i],
        [[e, t + a, n], 1.35],
      ])
        u(s, o, c, 1);
    }
  }
  function S(e, t, n, r, i, a, o = 0xf5ffe9) {
    let s = (a + 0.012) / 4,
      c = (a + 0.988) / 4;
    for (let [a, l, d, f] of [
      [-1, -1, s, 0.494],
      [1, -1, c, 0.494],
      [1, 1, c, 0.006],
      [1, 1, c, 0.006],
      [-1, 1, s, 0.006],
      [-1, -1, s, 0.494],
    ])
      u([e, t, n], o, 1, 11, d, f, a * r, l * i);
  }
  function C(e, t, n = 5 + r() * 6) {
    let a = i([0xd6cdbd, 0xe4d7c1, 0xc9cab5, 0xdfd5c9]),
      o = Math.floor(r() * 4),
      s = n * (0.58 + r() * 0.12),
      c = n * 0.64;
    for (let [r, i] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [1, 1],
      [-1, 1],
      [-1, -1],
    ]) {
      let l = (o + (r < 0 ? 0.002 : 0.998)) / 4,
        d = i < 0 ? 0.998 : 0.002;
      u([e, n * 0.5, t], a, 1, 17, l, d, r * s, i * c);
    }
  }
  for (let [e, t, n] of [
    [-48, 15, 10],
    [-31, 19, 7],
    [-23, 14, 9],
    [-13, 16, 4.4],
    [11.5, 16, 5.8],
    [20, 12.8, 7],
    [30, 13.4, 9],
    [43, 16.5, 7],
    [48, 14, 9],
  ])
    C(e, t, n);
  for (let e = -90; e < 90; e += 10 + r() * 5)
    Math.abs(e + 38) > 10 &&
      Math.abs(e) > 8 &&
      C(e, 25 + r() * 3, 3.7 + r() * 3.1);
  for (let e = -52; e < 52; e += 1.4)
    Math.abs(e + 38) > 5 &&
      r() > 0.16 &&
      S(e + r() * 0.4, 0.54, 23, 0.91, 0.77, e % 4 == 0 ? 3 : 1);
  for (let e = -450; e < 290; e += 2.9 + r() * 2)
    x(
      e,
      0.35,
      roadCenter(e),
      0.68 + r() * 0.33,
      0.44,
      i([8077648, 9318470, 6708290, 7813197, 6187315]),
    );
  for (let e = 0; e < 390; e++) {
    let e = 25 - r() * 238,
      t = r() * 183 - 91;
    Math.abs(Math.abs(t) - 54) < 4 ||
      (e > -14 && Math.abs(t) < 55) ||
      (e > -70 && e < -10 && t > -52 && t < 15) ||
      (t > 56 && e < -69 && e > -144) ||
      (t > -2 && t < 42 && Math.abs(e + 108) < 15) ||
      (Math.abs(e + 150) < 13 && Math.abs(t + 67) < 16) ||
      (Math.abs(t) < 50 &&
        ([-77, -131, -165].some((t) => Math.abs(t - e) < 3) ||
          (Math.abs(t + 3) < 40 &&
            (Math.abs(e + 145) < 11 ||
              Math.abs(e + 184) < 11 ||
              (Math.abs(t + 3) < 4 && e < -131))))) ||
      C(t, e);
  }
  for (let e of [-31, 9])
    for (let t = 0; t < 4; t++)
      (f(e, 0, -42 + t * 8, 2, 0.47, 2, o), C(e, -42 + t * 8, 4.7 + r() * 1.2));
  // Houses in the villages round the campus: flat-roofed, one to three
  // storeys, plastered in local earth tones, with a parapet, a stair room and
  // a water tank on the roof, and windows on every side that light at night.
  const townWalls = [
    0xd8c3a1, 0xcdae86, 0xe0d2bc, 0xc79c80, 0xbdb4a4, 0xd3b996,
  ];
  let townSeed = 91;
  const townRandom = () =>
    (townSeed = (Math.imul(1664525, townSeed) + 0x3c6ef35f) >>> 0) / 4294967296;
  function addTownHouse(x, z, floors, wall) {
    const width = 6 + townRandom() * 5;
    const depth = 6 + townRandom() * 4;
    const storey = 3.1;
    const height = floors * storey + 0.3;
    const trim = wall - 0x141414;
    f(x, 0, z, width, height, depth, wall);
    // Parapet round the flat roof.
    f(x, height, z + depth / 2 - 0.1, width, 0.7, 0.2, trim);
    f(x, height, z - depth / 2 + 0.1, width, 0.7, 0.2, trim);
    f(x + width / 2 - 0.1, height, z, 0.2, 0.7, depth - 0.4, trim);
    f(x - width / 2 + 0.1, height, z, 0.2, 0.7, depth - 0.4, trim);
    let roof = height;
    const roomX = x + (townRandom() - 0.5) * (width - 3);
    const roomZ = z + (townRandom() - 0.5) * (depth - 3);
    if (townRandom() < 0.65) {
      f(roomX, height, roomZ, 2.3, 2.5, 2.3, wall);
      roof = height + 2.5;
    }
    if (townRandom() < 0.75) f(roomX, roof, roomZ, 1.1, 1.2, 1.1, 0x2b2e31);
    // The sides run round the house the same way f() builds them.
    const corners = [
      [x - width / 2, z + depth / 2],
      [x + width / 2, z + depth / 2],
      [x + width / 2, z - depth / 2],
      [x - width / 2, z - depth / 2],
    ];
    for (let side = 0; side < 4; side++) {
      const [ax, az] = corners[side];
      const [bx, bz] = corners[(side + 1) % 4];
      const length = Math.hypot(bx - ax, bz - az);
      const [dx, dz] = [(bx - ax) / length, (bz - az) / length];
      // Outward is to the left of the direction of travel.
      const [ox, oz] = [-dz * 0.05, dx * 0.05];
      const count = Math.max(1, Math.floor(length / 3.3));
      for (let floor = 0; floor < floors; floor++) {
        const y = floor * storey + 1.05;
        for (let k = 0; k < count; k++) {
          if (townRandom() < 0.2) continue;
          const mid = (k + 0.5) * (length / count);
          const [cx, cz] = [ax + dx * mid + ox, az + dz * mid + oz];
          const [hx, hz] = [dx * 0.55, dz * 0.55];
          d(
            [cx - hx, y, cz - hz],
            [cx + hx, y, cz + hz],
            [cx + hx, y + 1.35, cz + hz],
            [cx - hx, y + 1.35, cz - hz],
            c,
            1,
            13,
          );
        }
      }
    }
  }
  for (let e = 0; e < 1450; e++) {
    let e = r() * 6.28,
      t = 100 + r() ** 1.4 * 630,
      n = t * Math.cos(e),
      s = t * Math.sin(e) - 72;
    if (!(
      (Math.abs(n) < 99 && s < 42 && s > -218) ||
      (s > roadCenter(n) - 13 && s < roadCenter(n) + 19) ||
      (Math.abs(n) < 76 && s > 62 && s < 97)
    )) {
      if (r() > 0.83) {
        const pick = r();
        const floors = pick < 0.45 ? 1 : pick < 0.85 ? 2 : 3;
        addTownHouse(n, s, floors, i(townWalls));
      } else {
        // Every tree round the campus is the same realistic tree. Like the
        // sprites it replaces, it takes four random draws, so the rest of the
        // scene keeps its layout.
        const size = 4 + r() * 6;
        C(n, s, t < 230 ? size : size * 0.85);
      }
    }
  }
  for (let e = 0; e < 13; e++) {
    let t = e * 2.35,
      n = 1.76 - e * 0.1,
      r = e % 4 < 2 ? 0xa18876 : 0xd7d3c5;
    for (let e of [-1, 1])
      (f(141 + (e * n) / 2, t, -123 + (e * n) / 2, 0.095, 2.35, 0.095, r),
        f(141 + (e * n) / 2, t, -123 - (e * n) / 2, 0.095, 2.35, 0.095, r),
        f(141, t, -123 + (e * n) / 2, n, 0.07, 0.065, r),
        d(
          [141 - n / 2, t, -123 + (e * n) / 2],
          [141 + n / 2, t + 2.31, -123 + (e * n) / 2],
          [141 + n / 2, t + 2.35, -123 + (e * n) / 2],
          [141 - n / 2, t + 0.04, -123 + (e * n) / 2],
          r,
        ));
  }
  for (let e of [140.65, 141.4]) f(e, 28.6, -123, 0.21, 2.9, 0.19, 0xddd6c9);
  for (let e = 0; e < 123; e++) {
    let t = e < 9,
      n = e >= 9 && e < 105,
      i = (e - 9) % 8,
      a = t
        ? 10 + r() * 19
        : n
          ? -20 + 2 * i + (i >= 4 ? 3 : 0) + r() * 0.34
          : r() * 68 - 34,
      l = t
        ? -114 + r() * 11
        : n
          ? -39 + Math.floor((e - 9) / 8) * 1.62 + r() * 0.31
          : 18 + r() * 2;
    // Kind 23 marks the morning assembly, which the renderer hides at night.
    const k = n ? 23 : 0;
    for (let e of [-1, 1])
      f(a + e * 0.105, 0.12, l + e * 0.06, 0.14, 0.75, 0.18, c, k);
    f(a, 0.84, l, 0.39, 0.59, 0.24, t ? (e % 2 ? s : 2251948) : o, k);
    for (let e of [-1, 1])
      f(a + e * 0.236, 0.82, l, 0.085, 0.53, 0.11, 0xa46745, k);
    (f(a, 1.43, l, 0.23, 0.27, 0.21, 9920059, k),
      f(a, 1.63, l, 0.25, 0.11, 0.24, 3944498, k));
  }
  for (let [e, t] of [
    [-58, 25],
    [-72, 25],
    [64, 24],
  ]) {
    (f(e, 0.5, t, 10, 2.6, 2.5, 0xffb12a), f(e, 3.07, t, 10, 0.12, 2.5, o));
    for (let n = 0; n < 9; n++) f(e - 4.4 + n * 1.09, 1.7, t, 0.94, 1, 2.54, c);
    for (let n of [-1, 1]) f(e + n * 3, 0.04, t, 0.87, 0.8, 2.6, l);
  }
  for (let e of [-1, 1])
    (f(27, 0.12, -105 + e * 0.11, 0.18, 0.79, 0.14, c),
      f(27.18, 1.26, -105 + e * 0.17, 0.1, 0.65, 0.1, 0x9e6142));
  (f(27, 0.88, -105, 0.25, 0.55, 0.41, s),
    f(27, 1.43, -105, 0.21, 0.26, 0.24, 9720373),
    f(27, 1.65, -105, 0.23, 0.09, 0.25, 4402475));
  let w = t / 11,
    T = t;
  x(27.21, 1.96, -105, 0.15, 0.14, 0xff833a);
  for (let n = T + 6; n < t; n += 11) e[n] = 10;
  const cars = addHighwayTraffic(u);
  for (let e = 0; e < 16; e++) {
    let t = (e % 2 ? 1 : -1) * e * 2.4 + 24,
      n = 34 + r() * 3,
      i = -12 - e * 3;
    for (let r of [-1, 1])
      (u([t, n, i], 3295577, 1, 9, 0, e),
        u([t + 0.18, n, i - 0.18], 3295577, 1, 9, 0, e),
        u([t + 0.78 * r, n + 0.22, i + 0.32 * r], 3295577, 1, 9, 1, e));
  }
  // The logo's halo goes last: it is drawn on its own, with additive blending.
  const haloStart = t / 11;
  addBrandHalo(u);
  let E = e.slice(0, t);
  (postMessage({ vertices: E, staticCount: w, cars, haloStart }, [E.buffer]),
    close());
})();
