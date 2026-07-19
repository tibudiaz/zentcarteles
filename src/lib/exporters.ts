import * as THREE from 'three';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function exportGeometryAsStl(
  geometry: THREE.BufferGeometry,
  fileName: string,
): void {
  const exporter = new STLExporter();
  const material = new THREE.MeshStandardMaterial();
  const mesh = new THREE.Mesh(geometry.clone(), material);
  mesh.updateMatrixWorld(true);

  const result = exporter.parse(mesh, { binary: true });
  const blobPart = result instanceof DataView ? result.buffer : result;
  const blob = new Blob([blobPart], { type: 'application/octet-stream' });

  downloadBlob(blob, `${fileName}.stl`);
  mesh.geometry.dispose();
  material.dispose();
}

export function exportCleanSvg(svgText: string, fileName: string): void {
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, `${fileName}-limpio.svg`);
}
