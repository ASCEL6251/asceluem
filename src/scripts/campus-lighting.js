export const campusLamp = {
  front: { start: -50, end: 46, spacing: 12, z: 23 },
  courtyard: { start: -29, end: 7, spacing: 12, z: -47 },
  residence: { start: -42, end: 42, spacing: 14, z: -132 },
  eastWalk: { start: -30, end: 42, spacing: 12, z: -78 },
};

export const sportsLights = {
  court: { x: 20, z: -108, xOffset: 18, zOffset: 12 },
  field: { x: 74, z: -106, xOffset: 17.5, zOffset: 34 },
};

export function addCampusLighting(box) {
  const housing = 0x37464b;
  for (const { start, end, spacing, z } of Object.values(campusLamp)) {
    for (let x = start; x <= end; x += spacing) {
      box(x, 0, z, 0.36, 0.23, 0.36, housing);
      box(x, 0.23, z, 0.11, 3.77, 0.11, housing);
      box(x, 4, z - 0.28, 0.23, 0.14, 0.82, housing);
      box(x, 3.95, z - 0.63, 0.19, 0.11, 0.39, 0xffeac8, 18);
    }
  }

  for (const [name, { x, z, xOffset, zOffset }] of Object.entries(
    sportsLights,
  )) {
    const height = name === "court" ? 6 : 9;
    for (const xSide of [-1, 1]) {
      for (const zSide of [-1, 1]) {
        const postX = x + xSide * xOffset;
        const postZ = z + zSide * zOffset;
        box(postX, 0, postZ, 0.72, 0.3, 0.72, 0xa2aaa7);
        box(postX, 0.3, postZ, 0.22, height, 0.22, housing);
        box(postX, height, postZ, 1.13, 0.17, 0.27, housing);
        for (const offset of [-0.29, 0.29]) {
          box(postX + offset, height - 0.13, postZ, 0.46, 0.4, 0.37, housing);
          box(
            postX + offset,
            height - 0.16,
            postZ - zSide * 0.2,
            0.36,
            0.3,
            0.055,
            0xe3f3ff,
            21,
          );
        }
      }
    }
  }
}

export const mainFacadeLights = {
  offset: 9.8,
  height: 2.7,
  z: 14.65,
};

export function addMainFacadeLighting(box, quad) {
  const { offset, height, z } = mainFacadeLights;
  for (const side of [-1, 1]) {
    const x = side * offset;
    box(x, height - 0.18, z - 0.33, 0.16, 0.25, 0.72, 0x373c40);
    box(x, height - 0.18, z, 0.65, 0.36, 0.33, 0x323836);
    quad(
      [x - 0.27, height - 0.13, z + 0.18],
      [x + 0.27, height - 0.13, z + 0.18],
      [x + 0.27, height + 0.13, z + 0.11],
      [x - 0.27, height + 0.13, z + 0.11],
      0xffdfb2,
      1,
      22,
    );
  }

  // The exterior eaves rise at each end to the center ridge.
  for (const side of [-1, 1]) {
    const edgeZ = side * 9.57;
    box(0, 17.31, edgeZ, 96.1, 0.095, 0.11, 0xc8ad89, 22);
    for (const end of [-1, 1]) {
      const edgeX = end * 48.045;
      quad(
        [edgeX, 17.31, edgeZ],
        [edgeX, 17.99, 0],
        [edgeX, 18.08, 0],
        [edgeX, 17.4, edgeZ],
        0xc8ad89,
        1,
        22,
      );
    }
  }
}
