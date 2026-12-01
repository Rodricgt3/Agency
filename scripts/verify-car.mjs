import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

const report = JSON.parse(await readFile('assets/models/optimization-report.json', 'utf8'));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const document = await io.read('assets/models/porsche-optimized.glb');
const root = document.getRoot();
const triangles = root.listMeshes().reduce((total, mesh) => total + mesh.listPrimitives().reduce((n, primitive) => n + primitive.getIndices().getCount() / 3, 0), 0);
assert.equal(triangles, report.original.triangles);
assert.equal(root.listMaterials().length, report.original.materials);
assert.equal(root.listMeshes().length, 25);
assert((await stat('assets/models/porsche-optimized.glb')).size < report.original.bytes * .4);
for (const texture of root.listTextures()) {
  const hash = createHash('sha256').update(texture.getImage()).digest('hex');
  assert(report.uniqueTextureHashes.includes(hash), 'Textura distinta al archivo original');
}
assert.equal(root.getAsset().extras.license, report.author.license);
assert.equal(root.getAsset().extras.author, report.author.author);
console.log('Porsche: compresión, 253,890 triángulos, 23 materiales, texturas originales y atribución: OK');
