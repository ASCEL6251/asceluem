#!/usr/bin/env python3
"""Pack the Quaternius Cars Pack OBJ files for the WebGL traffic renderer."""

import argparse
from collections import defaultdict
from math import sqrt
from pathlib import Path
from struct import pack
from zipfile import ZipFile

MODELS = {
    "NormalCar1": (4.45, 1.45),
    "NormalCar2": (4.25, 1.48),
    "SUV": (4.65, 1.73),
    "SportsCar": (4.42, 1.28),
}


def read_mesh(obj, mtl, length, height):
    materials = {}
    for line in mtl.splitlines():
        fields = line.split()
        if fields and fields[0] == "newmtl":
            material = fields[1]
        elif fields and fields[0] == "Kd":
            materials[material] = tuple(float(value) for value in fields[1:4])

    positions, normals, faces = [], [], []
    front = defaultdict(list)
    for line in obj.splitlines():
        fields = line.split()
        if not fields:
            continue
        tag, *values = fields
        if tag == "v":
            positions.append(tuple(map(float, values[:3])))
        elif tag == "vn":
            normals.append(tuple(map(float, values[:3])))
        elif tag == "usemtl":
            material = values[0]
        elif tag == "f":
            corners = [tuple(int(corner.split("/")[i]) - 1 for i in (0, 2)) for corner in values]
            faces.append((material, corners))
            if material in ("Headlights", "TailLights"):
                front[material].extend(positions[index][2] for index, _ in corners)

    direction = 1 if sum(front["Headlights"]) / len(front["Headlights"]) > sum(front["TailLights"]) / len(front["TailLights"]) else -1
    x_values, y_values, z_values = zip(*positions)
    mid_z = (max(z_values) + min(z_values)) / 2
    mid_x = (max(x_values) + min(x_values)) / 2
    ground = min(y_values)
    scale = length / (max(z_values) - min(z_values))
    vertical = height / (max(y_values) - ground)
    vertices = bytearray()
    indices = []
    lookup = {}

    for material, corners in faces:
        for triangle in range(1, len(corners) - 1):
            for index, normal in (corners[0], corners[triangle], corners[triangle + 1]):
                key = index, normal, material
                if key not in lookup:
                    lookup[key] = len(lookup)
                    x, y, z = positions[index]
                    nx, ny, nz = normals[normal]
                    nx, ny, nz = nz * direction / scale, ny / vertical, -nx * direction / scale
                    light = max(0, (nx * 0.4 + ny * 0.85 + nz * 0.32) / sqrt(nx * nx + ny * ny + nz * nz))
                    shade = 0.72 + 0.28 * light
                    rgb = tuple(round(255 * min(1, value ** (1 / 2.2) * shade)) for value in materials[material])
                    vertices += pack(
                        "<hhhBBBB",
                        round((z - mid_z) * scale * direction * 1000),
                        round(((y - ground) * vertical + 0.035) * 1000),
                        round((mid_x - x) * scale * direction * 1000),
                        *rgb,
                        0,
                    )
                indices.append(lookup[key])

    return pack("<II", len(lookup), len(indices)) + vertices + pack(f"<{len(indices)}H", *indices)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Original Quaternius Cars Pack zip")
    args = parser.parse_args()
    output = Path(__file__).resolve().parents[1] / "public/media/vehicles/quaternius.bin"
    chunks = [b"CAR1", pack("<I", len(MODELS))]
    with ZipFile(args.archive) as archive:
        root = next(name.removesuffix("License.txt") for name in archive.namelist() if name.endswith("/License.txt"))
        for model, (length, height) in MODELS.items():
            prefix = f"{root}OBJ/{model}"
            chunks.append(read_mesh(archive.read(prefix + ".obj").decode(), archive.read(prefix + ".mtl").decode(), length, height))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(b"".join(chunks))


if __name__ == "__main__":
    main()
