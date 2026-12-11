import { addGateLettering } from "./gate-lettering.js";

export const gateX = -38;
export const gateZ = 30;

export function addGate(box, panel, quad, paving, vertex) {
  const iron = 0x22282a;
  const gold = 0xb3914f;
  const stone = 0xb3aea2;
  const x = gateX;
  const z = gateZ;

  paving(x, 32, 12, 19, 0xa49983, 0.075);
  for (const side of [-1, 1]) {
    const pillar = x + side * 5.95;
    box(pillar, 0, z, 0.94, 4.3, 1.12, stone, 12);
    box(pillar, 0, z, 1.17, 0.22, 1.3, iron);
    box(pillar, 4.25, z, 1.14, 0.24, 1.3, iron);
    box(pillar, 4.45, z - 0.3, 0.27, 1.57, 0.3, stone);
    box(pillar, 2.15, z + 0.57, 0.35, 0.15, 0.13, iron);
    panel(pillar, 2.15, z + 0.645, 0.26, 0.09, 0xffe7af, 18);
  }
  box(x, 5.85, z - 0.15, 14, 0.14, 2.05, iron);
  for (let offset = -6.7; offset < 7; offset += 0.48) {
    box(x + offset, 5.65, z - 0.15, 0.1, 0.17, 2.08, iron);
  }
  for (const offset of [-4.6, -2.3, 0, 2.3, 4.6]) {
    box(x + offset, 5.58, z + 0.17, 0.3, 0.075, 0.34, iron);
    box(x + offset, 5.55, z + 0.17, 0.21, 0.045, 0.24, 0xffeed0, 18);
  }
  for (const side of [-1, 1]) {
    for (const distance of [2.1, 4.5, 6.9]) {
      box(x + side * 5.65, 0.078, z + distance, 0.24, 0.06, 0.24, iron);
      box(
        x + side * 5.65,
        0.133,
        z + distance,
        0.13,
        0.025,
        0.13,
        0xffecd0,
        18,
      );
    }
  }
  box(x, 5.95, z + 0.73, 13.9, 1.99, 0.28, iron);
  addGateLettering(vertex, quad, x, z + 0.875);

  const arch = (offset) =>
    3.05 + 1.24 * Math.cos(((Math.PI / 2) * offset) / 5.45) ** 2;
  for (const side of [-1, 1]) {
    for (let index = 0; index <= 25; index++) {
      const offset = 0.075 + index * 0.215;
      const post = x + side * offset;
      const top = arch(offset);
      box(post, 0.17, z + 0.1, index ? 0.05 : 0.12, top - 0.17, 0.07, gold);
      if (index === 25) continue;
      const next = post + side * 0.215;
      const nextTop = arch(offset + 0.215);
      quad(
        [post, top - 0.07, z + 0.15],
        [next, nextTop - 0.07, z + 0.15],
        [next, nextTop + 0.015, z + 0.15],
        [post, top + 0.015, z + 0.15],
        gold,
      );
    }
    for (const height of [0.26, 1.02, 2.05]) {
      box(
        x + side * 2.78,
        height,
        z + 0.12,
        5.45,
        height === 2.05 ? 0.11 : 0.06,
        0.08,
        gold,
      );
    }
    for (const offset of [0.45, 1.15, 2.2, 3.1, 4.2, 5]) {
      const height = arch(offset) - 0.13;
      const curl = (index) => {
        const angle = index * 0.51;
        const radius = 0.035 + index * 0.012;
        return [
          x + side * (offset + Math.cos(angle) * radius),
          height + Math.sin(angle) * radius,
          z + 0.16,
        ];
      };
      for (let index = 1; index <= 13; index++) {
        const start = curl(index - 1);
        const end = curl(index);
        quad(
          start,
          end,
          [end[0], end[1] + 0.035, end[2]],
          [start[0], start[1] + 0.035, start[2]],
          gold,
        );
      }
    }
  }
}
