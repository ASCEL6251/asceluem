// The AscelStack "Layered A" floating over the courtyard behind the main
// building. The strata and colours follow the 3D logo in the hero of
// ascelstack.com (ascelstack-web/src/scripts/stack-scene.ts): the logo's SVG
// paths extruded into slabs. By day it is the plain brand mark; at night it
// glows like a neon sign, with a soft halo drawn in a separate additive pass.

export const brandFloat = {
  x: -11,
  y: 25,
  z: -30,
  // Height of the mark, in world units.
  size: 10.5,
  kind: 25,
  haloKind: 27,
};

// Top to bottom: the light tip, the chevron, the two feet.
const layers = [
  {
    color: 0x94bce3,
    polygons: [
      [
        [50, 6],
        [66, 38],
        [34, 38],
      ],
    ],
  },
  {
    color: 0x5980a6,
    polygons: [
      [
        [32, 42],
        [68, 42],
        [70, 46],
        [80, 66],
        [60, 66],
        [50, 46],
        [40, 66],
        [20, 66],
        [30, 46],
      ],
    ],
  },
  {
    color: 0x1d2d3d,
    polygons: [
      [
        [18, 70],
        [38, 70],
        [26, 94],
        [6, 94],
      ],
      [
        [82, 70],
        [62, 70],
        [74, 94],
        [94, 94],
      ],
    ],
  },
];

// The hero extrudes 0.7 units at 0.045 units per SVG unit.
const depthInSvg = 0.7 / 0.045;
const haloMargin = 34;
export const brandHaloExtent = [6 - haloMargin, 94 + haloMargin];

// Gentle bob as the tour scrolls.
export function brandFloatBob(progress) {
  return Math.sin(progress * 1.7) * 0.5;
}

// Signed distance (in SVG units, negative inside) from a point in the logo's
// SVG space to each layer: x the tip, y the chevron, z the feet.
export const brandDistanceGlsl = (() => {
  const array = (polygon) =>
    `vec2[9](${Array.from({ length: 9 }, (_, i) => {
      const [px, py] = polygon[i] ?? [0, 0];
      return `vec2(${px}.,${py}.)`;
    }).join(",")})`;
  const [tip, chevron, feet] = layers.map((layer) => layer.polygons);
  return `
float logoPolygon(vec2 p, vec2 v[9], int n){
  float d=dot(p-v[0],p-v[0]);
  float s=1.;
  for(int i=0, j=n-1; i<n; j=i, i++){
    vec2 e=v[j]-v[i];
    vec2 w=p-v[i];
    vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y, p.y<v[j].y, e.x*w.y>e.y*w.x);
    if(all(c) || all(not(c))) s*=-1.;
  }
  return s*sqrt(d);
}
vec3 logoDistances(vec2 p){
  return vec3(
    logoPolygon(p, ${array(tip[0])}, ${tip[0].length}),
    logoPolygon(p, ${array(chevron[0])}, ${chevron[0].length}),
    min(logoPolygon(p, ${array(feet[0])}, ${feet[0].length}),
        logoPolygon(p, ${array(feet[1])}, ${feet[1].length})));
}`;
})();

// Ear clipping for the small, simple polygons above.
function triangulate(points) {
  const area = points.reduce((sum, [x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length];
    return sum + x0 * y1 - x1 * y0;
  }, 0);
  const order = points.map((_, i) => i);
  if (area < 0) order.reverse();
  const cross = (a, b, c) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p, a, b, c) =>
    cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
  const triangles = [];
  while (order.length > 3) {
    let clipped = false;
    for (let i = 0; i < order.length; i++) {
      const [ia, ib, ic] = [
        order[(i + order.length - 1) % order.length],
        order[i],
        order[(i + 1) % order.length],
      ];
      const [a, b, c] = [points[ia], points[ib], points[ic]];
      if (cross(a, b, c) <= 0) continue;
      if (
        order.some(
          (j) => j !== ia && j !== ib && j !== ic && inside(points[j], a, b, c),
        )
      ) {
        continue;
      }
      triangles.push([ia, ib, ic]);
      order.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  triangles.push(order);
  return triangles;
}

function placement() {
  const { x, y, z, size } = brandFloat;
  const scale = size / 88;
  const half = (depthInSvg * scale) / 2;
  // SVG y runs down; the logo's centre (50, 50) sits at the float point.
  const at = ([px, py], offset) => [
    x + (px - 50) * scale,
    y + (50 - py) * scale,
    z + offset,
  ];
  return { at, half };
}

export function addBrandFloat(vertex) {
  const { kind } = brandFloat;
  const { at, half } = placement();
  // Every vertex carries its SVG position so the shader can find the edges.
  const put = (point, offset, color, shade) =>
    vertex(
      at(point, offset),
      color,
      shade,
      kind,
      point[0] / 100,
      point[1] / 100,
    );

  for (const { color, polygons } of layers) {
    for (const polygon of polygons) {
      const triangles = triangulate(polygon.map(([px, py]) => [px, -py]));
      for (const triangle of triangles) {
        // Front faces +z, towards the viewer; the back is a shade darker.
        for (const index of triangle) put(polygon[index], half, color, 1);
        for (const index of [...triangle].reverse()) {
          put(polygon[index], -half, color, 0.8);
        }
      }
      const middle = polygon
        .reduce(([sx, sy], [px, py]) => [sx + px, sy + py], [0, 0])
        .map((sum) => sum / polygon.length);
      for (let i = 0; i < polygon.length; i++) {
        const p0 = polygon[i];
        const p1 = polygon[(i + 1) % polygon.length];
        // Sides stay darker than the face so the outline reads crisply;
        // upper sides catch a little more light than lower ones.
        let normal = [p1[1] - p0[1], p0[0] - p1[0]];
        const mid = [
          (p0[0] + p1[0]) / 2 - middle[0],
          (p0[1] + p1[1]) / 2 - middle[1],
        ];
        if (normal[0] * mid[0] + normal[1] * mid[1] < 0) {
          normal = normal.map((n) => -n);
        }
        const facingUp = -normal[1] / (Math.hypot(...normal) || 1);
        const shade = 0.74 + 0.12 * facingUp;
        for (const [point, offset] of [
          [p0, half],
          [p1, half],
          [p1, -half],
          [p1, -half],
          [p0, -half],
          [p0, half],
        ]) {
          put(point, offset, color, shade);
        }
      }
    }
  }
}

// The halo: one quad just behind the logo, drawn last with additive blending.
// Its shader works out the glow from the distance to the logo's shape.
export function addBrandHalo(vertex) {
  const { haloKind } = brandFloat;
  const { at, half } = placement();
  const [low, high] = brandHaloExtent;
  for (const point of [
    [low, high],
    [high, high],
    [high, low],
    [high, low],
    [low, low],
    [low, high],
  ]) {
    vertex(
      at(point, -half - 0.04),
      0xffffff,
      1,
      haloKind,
      point[0] / 100,
      point[1] / 100,
    );
  }
}
