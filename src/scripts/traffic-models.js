// Order and vertex layout match scripts/prepare-traffic-models.py.
const models = ["NormalCar1", "NormalCar2", "SUV", "SportsCar"];
const bytesPerVertex = 10;

export async function loadCarMeshes() {
  const response = await fetch("/media/vehicles/quaternius.bin");
  if (!response.ok) throw new Error("Could not load highway car models");

  const buffer = await response.arrayBuffer();
  const data = new DataView(buffer);
  if (
    data.getUint32(0) !== 0x43415231 ||
    data.getUint32(4, true) !== models.length
  ) {
    throw new Error("Unexpected highway car model format");
  }

  let offset = 8;
  const meshes = models.map((name) => {
    const vertexCount = data.getUint32(offset, true);
    const indexCount = data.getUint32(offset + 4, true);
    offset += 8;
    const vertices = new Uint8Array(
      buffer,
      offset,
      vertexCount * bytesPerVertex,
    );
    offset += vertices.byteLength;
    const indices = new Uint8Array(buffer, offset, indexCount * 2);
    offset += indices.byteLength;
    return { name, vertices, indices, indexCount };
  });
  if (offset !== buffer.byteLength)
    throw new Error("Unexpected car model data");
  return meshes;
}

export function uploadCarMeshes(gl, meshes, cars) {
  return meshes.map(({ name, vertices, indices, indexCount }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, bytesPerVertex, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, bytesPerVertex, 6);

    const instances = new Float32Array(cars[name]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, instances, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 16, 0);
    gl.vertexAttribDivisor(4, 1);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return { vao, indexCount, instanceCount: instances.length / 4 };
  });
}
