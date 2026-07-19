import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import type { BuiltModel, ModelSettings } from '../types';

export function buildExtrudedModel(svgText: string, settings: ModelSettings): BuiltModel {
  const loader = new SVGLoader();
  const parsed = loader.parse(svgText);
  const shapes: THREE.Shape[] = [];

  for (const path of parsed.paths) {
    const style = (path.userData?.style ?? {}) as { fill?: string; fillOpacity?: string | number };
    const fill = style.fill;
    const fillOpacity = Number(style.fillOpacity ?? 1);

    if (fill === 'none' || fillOpacity === 0) {
      continue;
    }

    const pathShapes = path.toShapes();
    shapes.push(...pathShapes);
  }

  if (shapes.length === 0) {
    throw new Error(
      'No se encontraron figuras cerradas con relleno. Convertí textos a curvas y evitá usar solamente trazos.',
    );
  }

  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: settings.depthMm,
    curveSegments: settings.curveSegments,
    steps: 1,
    bevelEnabled: settings.bevelEnabled,
    bevelSize: settings.bevelEnabled ? settings.bevelSizeMm : 0,
    bevelThickness: settings.bevelEnabled ? settings.bevelThicknessMm : 0,
    bevelSegments: settings.bevelEnabled ? 2 : 0,
  });

  geometry.computeBoundingBox();
  const initialBox = geometry.boundingBox;
  if (!initialBox) {
    geometry.dispose();
    throw new Error('No se pudieron calcular las dimensiones del modelo.');
  }

  const sourceWidth = initialBox.max.x - initialBox.min.x;
  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0) {
    geometry.dispose();
    throw new Error('El SVG tiene un ancho inválido o está vacío.');
  }

  const scale = settings.widthMm / sourceWidth;
  geometry.scale(scale, -scale, 1);
  geometry.computeBoundingBox();

  const scaledBox = geometry.boundingBox;
  if (!scaledBox) {
    geometry.dispose();
    throw new Error('No se pudieron normalizar las dimensiones del modelo.');
  }

  const centerX = (scaledBox.min.x + scaledBox.max.x) / 2;
  const centerY = (scaledBox.min.y + scaledBox.max.y) / 2;
  const floorZ = scaledBox.min.z;
  geometry.translate(-centerX, -centerY, -floorZ);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const finalBox = geometry.boundingBox;
  if (!finalBox) {
    geometry.dispose();
    throw new Error('No se pudieron obtener las medidas finales del modelo.');
  }

  const position = geometry.getAttribute('position');
  const triangleCount = Math.floor(position.count / 3);

  return {
    geometry,
    metrics: {
      widthMm: finalBox.max.x - finalBox.min.x,
      heightMm: finalBox.max.y - finalBox.min.y,
      depthMm: finalBox.max.z - finalBox.min.z,
      shapeCount: shapes.length,
      triangleCount,
    },
  };
}
