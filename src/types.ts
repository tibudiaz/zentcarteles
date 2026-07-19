import type { BufferGeometry } from 'three';

export type ViewMode = 'iso' | 'front' | 'back' | 'top' | 'right';
export type PreviewMode = '3d' | '2d';

export interface ModelSettings {
  widthMm: number;
  depthMm: number;
  curveSegments: number;
  bevelEnabled: boolean;
  bevelSizeMm: number;
  bevelThicknessMm: number;
  modelColor: string;
  backgroundColor: string;
}

export interface ModelMetrics {
  widthMm: number;
  heightMm: number;
  depthMm: number;
  shapeCount: number;
  triangleCount: number;
}

export interface BuiltModel {
  geometry: BufferGeometry;
  metrics: ModelMetrics;
}

export interface SvgDocumentInfo {
  cleanSvg: string;
  name: string;
  unsupportedElements: string[];
}
