import glyphs from "./gate-glyphs.json";

const letterFace = 0xffedcd;
const letterEdge = 0x9f865c;

function addWordmark(vertex, quad, text, center, baseline, z, width, height) {
  const letters = Array.from(text, (char) => glyphs[char]);
  const spacing = 0.075;
  const total =
    letters.reduce((sum, glyph) => sum + glyph.advance + spacing, 0) - spacing;
  const scale = width / total;
  let left = center - width / 2;
  for (const { advance, groups } of letters) {
    for (const { points, ends, triangles } of groups) {
      const back = points.map(([x, y]) => [
        left + x * scale,
        baseline + y * height,
        z,
      ]);
      const front = back.map(([x, y, z]) => [x, y, z + 0.075]);
      for (const index of triangles) vertex(front[index], letterFace, 1, 19);
      let start = 0;
      for (const end of ends) {
        for (let i = start; i < end; i++) {
          const next = i + 1 === end ? start : i + 1;
          quad(back[i], back[next], front[next], front[i], letterEdge);
        }
        start = end;
      }
    }
    left += (advance + spacing) * scale;
  }
}

function addLaurel(vertex, quad, center, z) {
  for (const side of [-1, 1]) {
    const stem = (step) => {
      const angle = -Math.PI / 2 + step * 0.14;
      return [
        center + side * (Math.cos(angle) * 1.04 - 0.04),
        7.08 + Math.sin(angle) * 0.59,
        z + 0.076,
      ];
    };
    for (let i = 0; i < 15; i++) {
      const a = stem(i);
      const b = stem(i + 1);
      quad(
        a,
        b,
        [b[0], b[1] + 0.025, b[2]],
        [a[0], a[1] + 0.025, a[2]],
        letterFace,
        1,
        19,
      );
    }
    for (let leaf = 0; leaf < 9; leaf++) {
      const angle = -1.17 + leaf * 0.22;
      const x = center + side * Math.cos(angle) * 1.01;
      const y = 7.09 + Math.sin(angle) * 0.55;
      const turn = side * (1.07 - angle);
      const point = (index) => {
        const theta = (index * Math.PI) / 4;
        const u = 0.18 * Math.cos(theta);
        const v = 0.061 * Math.sin(theta);
        return [
          x + Math.cos(turn) * u - Math.sin(turn) * v,
          y + Math.sin(turn) * u + Math.cos(turn) * v,
          z + 0.076,
        ];
      };
      for (let i = 0; i < 8; i++) {
        vertex([x, y, z + 0.076], letterFace, 1, 19);
        vertex(point(i), letterFace, 1, 19);
        vertex(point(i + 1), letterFace, 1, 19);
      }
    }
  }
}

export function addGateLettering(vertex, quad, x, z) {
  addWordmark(vertex, quad, "UEM JAIPUR", x + 1.18, 6.34, z, 10.74, 1.1);
  addWordmark(vertex, quad, "UEM", x - 5.55, 6.86, z, 1.65, 0.5);
  addLaurel(vertex, quad, x - 5.55, z);
  addWordmark(
    vertex,
    quad,
    "UNIVERSITY OF ENGINEERING & MANAGEMENT",
    x - 5.55,
    6.4,
    z,
    2.38,
    0.083,
  );
  addWordmark(
    vertex,
    quad,
    "Good Education, Good Jobs",
    x - 5.55,
    6.23,
    z,
    1.92,
    0.115,
  );
}
