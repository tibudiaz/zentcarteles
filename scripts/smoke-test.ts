import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Window } from 'happy-dom';
import * as THREE from 'three';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { sanitizeSvg } from '../src/lib/svgSanitizer';
import { buildExtrudedModel } from '../src/lib/svgModel';
import type { ModelSettings } from '../src/types';

const window = new Window({ url: 'http://localhost' });
Object.assign(globalThis, {
  DOMParser: window.DOMParser,
  XMLSerializer: window.XMLSerializer,
});

const svgText = await readFile(new URL('../public/demo-zent.svg', import.meta.url), 'utf8');
const sanitized = sanitizeSvg(svgText, 'demo-zent.svg');

const holeSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><path fill="#000" fill-rule="evenodd" d="M20 20H220V220H20Z M70 70V170H170V70Z"/></svg>';
const holePath = new SVGLoader().parse(holeSvg).paths[0];
const holeShapes = holePath.toShapes();
assert.equal(holeShapes.length, 1, 'El contorno exterior debe producir una figura');
assert.equal(holeShapes[0].holes.length, 1, 'El hueco interior debe conservarse');

const settings: ModelSettings = {
  widthMm: 200,
  depthMm: 20,
  curveSegments: 12,
  bevelEnabled: false,
  bevelSizeMm: 0.6,
  bevelThicknessMm: 0.6,
  modelColor: '#20d4b5',
  backgroundColor: '#14171d',
};

const model = buildExtrudedModel(sanitized.cleanSvg, settings);
assert.ok(Math.abs(model.metrics.widthMm - 200) < 0.01, 'El ancho final debe ser 200 mm');
assert.ok(model.metrics.heightMm > 0, 'El alto debe ser mayor que cero');
assert.ok(Math.abs(model.metrics.depthMm - 20) < 0.01, 'La profundidad debe ser 20 mm');
assert.ok(model.metrics.shapeCount >= 2, 'El SVG de prueba debe producir varias figuras');
assert.ok(model.metrics.triangleCount > 0, 'El modelo debe contener triángulos');

const material = new THREE.MeshStandardMaterial();
const mesh = new THREE.Mesh(model.geometry, material);
mesh.updateMatrixWorld(true);
const binary = new STLExporter().parse(mesh, { binary: true });
assert.ok(binary instanceof DataView, 'El STL binario debe ser un DataView');
assert.ok(binary.byteLength > 84, 'El STL debe contener triángulos además de su cabecera');

console.log(JSON.stringify({ status: 'ok', metrics: model.metrics, stlBytes: binary.byteLength }, null, 2));

model.geometry.dispose();
material.dispose();
