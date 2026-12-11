const highwayStart = -1152;
const highwayEnd = 1152;
const shoulderEdge = 11.6;
// Median and roadside lamps run the whole length of the highway.
export const medianLampStart = -1140;
export const medianLampSpacing = 36;
export const medianLampCount = 64;
export const edgeLampStart = -1146;
export const edgeLampSpacing = 30;
export const edgeLampCount = 77;
const tramOffset = 16;
const vehicleStyle = 8;

const asphalt = 0x42474a;
const shoulder = 0x595b57;
const white = 0xeeeade;
const amber = 0xe2b958;
const steel = 0x747e81;
const glass = 0x345263;
const rubber = 0x22262a;

export function roadCenter(x) {
  const bend = Math.max(0, Math.min(1, (-x - 155) / 380));
  return 54 - 63 * bend * bend * (3 - 2 * bend);
}

export function addHighway(strip, box) {
  for (let x = highwayStart; x < highwayEnd; x += 8) {
    const end = x + 8;
    strip(x, end, 0, 38, 0xc8a675, -0.065, 2);
    for (const side of [-1, 1]) {
      // Two travel lanes, a hard shoulder and a narrow verge per carriageway.
      strip(x, end, side * 6.35, 10.5, shoulder, 0.012, 15);
      strip(x, end, side * 5.2, 7.8, asphalt, 0.025, 15);
      strip(x, x + 3.6, side * 5.2, 0.16, white, 0.045);
      strip(x, end, side * 1.5, 0.17, amber, 0.047);
      strip(x, end, side * 8.85, 0.18, white, 0.047);
      strip(x, end, side * 1.03, 0.25, 0xc6bdab, 0.15);
    }
    strip(x, end, 0, 2.3, 0xa19a78, 0.085, 2);

    // A separate track keeps trams outside the travel lanes.
    strip(x, end, tramOffset, 3.25, 0x81786b, 0.02, 2);
    for (const rail of [-0.72, 0.72]) {
      strip(x, end, tramOffset + rail, 0.1, 0xb5b9b9, 0.083);
    }
    for (let tie = x + 0.5; tie < end; tie += 2) {
      strip(tie, tie + 0.24, tramOffset, 2.1, 0x514b43, 0.053);
    }
  }

  for (let index = 0; index < medianLampCount; index++) {
    const x = medianLampStart + index * medianLampSpacing;
    const middle = roadCenter(x);
    box(x, 0.13, middle, 0.62, 0.36, 0.62, 0x9c9f95);
    box(x, 0.49, middle, 0.17, 8.23, 0.17, steel);
    for (const side of [-1, 1]) {
      box(x, 8.52, middle + side * 1.01, 0.14, 0.14, 2.1, steel);
      box(x, 8.5, middle + side * 2, 0.38, 0.19, 0.58, 0x47585e);
      box(x, 8.46, middle + side * 2, 0.39, 0.078, 0.59, 0xffe9ba, 18);
    }
  }
  for (let x = highwayStart; x <= highwayEnd; x += 8) {
    for (const side of [-1, 1]) {
      box(x, 0.054, roadCenter(x) + side * 1.48, 0.15, 0.035, 0.12, amber, 20);
    }
  }

  for (const side of [-1, 1]) {
    for (let index = 0; index < edgeLampCount; index++) {
      const x = edgeLampStart + side * 6 + index * edgeLampSpacing;
      const edge = roadCenter(x) + side * shoulderEdge;
      box(x, 0, edge, 0.58, 0.27, 0.58, 0x9c9f95);
      box(x, 0.25, edge, 0.14, 7.35, 0.14, steel);
      box(x, 7.45, edge - side * 0.87, 0.13, 0.14, 1.85, steel);
      box(x, 7.36, edge - side * 1.83, 0.39, 0.18, 0.7, 0x47585e);
      box(x, 7.33, edge - side * 1.83, 0.4, 0.075, 0.71, 0xffe4a8, 18);
    }
  }
}

function vehicleMesh(vertex, anchor, lane, direction, speed) {
  const center = roadCenter(anchor);
  function quad(corners, color, shade = 1) {
    for (const index of [0, 1, 2, 2, 3, 0]) {
      const [x, y, z] = corners[index];
      vertex(
        [x, y, z + lane],
        color,
        shade,
        vehicleStyle,
        anchor,
        center,
        direction,
        speed,
      );
    }
  }

  function shell(
    x,
    y,
    length,
    width,
    height,
    color,
    taper = 0,
    glazing = false,
  ) {
    function ring(level, inset) {
      const front = x + length / 2 - inset;
      const back = x - length / 2 + inset;
      const side = width / 2 - inset * 0.32;
      return [
        [back, level, -side],
        [front, level, -side],
        [front, level, side],
        [back, level, side],
      ];
    }
    const lower = ring(y, 0);
    const upper = ring(y + height, taper);
    for (let face = 0; face < 4; face++) {
      const next = (face + 1) % 4;
      quad(
        [lower[face], lower[next], upper[next], upper[face]],
        glazing ? glass : color,
        [0.83, 1, 0.95, 0.77][face],
      );
    }
    quad(upper, color, 1.05);
  }

  function wheels(axles, width, radius) {
    const hub = [0, radius + 0.04, 0];
    for (const axle of axles) {
      for (const side of [-1, 1]) {
        const outer = side * width * 0.51;
        const inner = outer - side * 0.22;
        const rim = (step, z, size) => {
          const angle = (step * Math.PI) / 4;
          return [
            axle + Math.cos(angle) * size,
            hub[1] + Math.sin(angle) * size,
            z,
          ];
        };
        for (let step = 0; step < 8; step++) {
          quad(
            [
              rim(step, outer, radius),
              rim(step + 1, outer, radius),
              rim(step + 1, inner, radius),
              rim(step, inner, radius),
            ],
            rubber,
          );
          quad(
            [
              rim(step, outer, radius),
              rim(step + 1, outer, radius),
              rim(step + 1, outer, radius * 0.52),
              rim(step, outer, radius * 0.52),
            ],
            rubber,
            0.91,
          );
          quad(
            [
              rim(step, outer, radius * 0.52),
              rim(step + 1, outer, radius * 0.52),
              [axle, hub[1], outer],
              [axle, hub[1], outer],
            ],
            steel,
          );
        }
      }
    }
  }

  function lights(length, width, height) {
    for (const side of [-1, 1]) {
      const z = width * side * 0.34;
      for (const end of [-1, 1]) {
        const x = end * (length / 2 + 0.012);
        quad(
          [
            [x, height, z - 0.16],
            [x, height, z + 0.16],
            [x, height + 0.16, z + 0.16],
            [x, height + 0.16, z - 0.16],
          ],
          end > 0 ? 0xffefc2 : 0xc13f32,
        );
      }
    }
  }
  return { shell, wheels, lights, quad };
}

function buildVehicle(mesh, type, paint) {
  const { shell, wheels, lights, quad } = mesh;
  if (type === "truck") {
    shell(0, 0.59, 10.4, 2.48, 0.36, rubber);
    shell(3.74, 0.96, 2.92, 2.45, 0.99, paint, 0.09);
    shell(3.74, 1.92, 2.88, 2.4, 1.05, paint, 0.13, true);
    shell(-1.6, 0.96, 7.2, 2.49, 2.65, 0xdbd7cb);
    wheels([-3.65, -2.55, 3.65], 2.45, 0.49);
    lights(10.4, 2.46, 0.83);
    return;
  }

  const tram = type === "tram";
  const length = tram ? 15.2 : 11.2;
  const width = tram ? 2.6 : 2.45;
  shell(0, 0.44, length, width, 1.25, paint);
  shell(0, 1.69, length, width, 1.18, 0xe6e0d3, 0.09, true);
  shell(0, 2.86, length - 0.14, width - 0.08, 0.24, 0xe6e0d3, 0.1);
  for (let x = -length / 2 + 1.25; x < length / 2 - 0.55; x += 1.38) {
    for (const side of [-1, 1]) {
      const bottom = side * width * 0.501;
      const top = side * (width / 2 - 0.023);
      quad(
        [
          [x, 1.71, bottom],
          [x + 0.09, 1.71, bottom],
          [x + 0.09, 2.84, top],
          [x, 2.84, top],
        ],
        paint,
      );
    }
  }
  wheels([-length * 0.32, length * 0.32], width, tram ? 0.26 : 0.45);
  lights(length, width, 0.89);
}

export function addHighwayTraffic(vertex) {
  const cars = { NormalCar1: [], NormalCar2: [], SUV: [], SportsCar: [] };
  const lanes = [
    {
      offset: -7.02,
      direction: 1,
      speed: 36,
      start: -277,
      spacing: 56,
      types: ["truck", "SUV", "bus", "NormalCar1"],
    },
    {
      offset: -3.43,
      direction: 1,
      speed: 45,
      start: -300,
      spacing: 67,
      types: ["NormalCar1", "SportsCar", "NormalCar2"],
    },
    {
      offset: 3.43,
      direction: -1,
      speed: 44,
      start: -251,
      spacing: 67,
      types: ["SUV", "NormalCar2", "SportsCar"],
    },
    {
      offset: 7.02,
      direction: -1,
      speed: 35,
      start: -268,
      spacing: 57,
      types: ["bus", "NormalCar1", "truck", "SUV"],
    },
    {
      offset: tramOffset,
      direction: 1,
      speed: 28,
      start: -189,
      spacing: 174,
      types: ["tram"],
    },
  ];
  const paints = [0xc65a45, 0xe5d9c6, 0x428089, 0xd3a048, 0x697d9e, 0xa2a9a4];
  lanes.forEach(({ offset, direction, speed, start, spacing, types }, lane) => {
    for (let slot = 0, x = start; x <= 275; slot++, x += spacing) {
      const type = types[slot % types.length];
      if (Object.hasOwn(cars, type)) {
        cars[type].push(x, offset, direction, speed);
      } else {
        const mesh = vehicleMesh(vertex, x, offset, direction, speed);
        buildVehicle(mesh, type, paints[(slot * 5 + lane) % paints.length]);
      }
    }
  });
  return cars;
}
