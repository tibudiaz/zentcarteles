import type { SvgDocumentInfo } from '../types';

const BLOCKED_TAGS = [
  'script',
  'foreignObject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'canvas',
  'image',
  'use',
];

const MODEL_TAGS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'polygon',
  'polyline',
  'line',
  'defs',
  'clipPath',
  'mask',
  'title',
  'desc',
]);

export function sanitizeSvg(svgText: string, fileName = 'modelo.svg'): SvgDocumentInfo {
  const parser = new DOMParser();
  const document = parser.parseFromString(svgText, 'image/svg+xml');
  const parseError = document.querySelector('parsererror');

  if (parseError) {
    throw new Error('El archivo no contiene un SVG válido. Revisá su exportación.');
  }

  const root = document.documentElement;
  if (root.tagName.toLowerCase() !== 'svg') {
    throw new Error('El archivo seleccionado no es un documento SVG.');
  }

  const unsupportedElements = new Set<string>();

  if (document.querySelector('text')) {
    unsupportedElements.add('texto sin convertir a curvas');
  }

  if (document.querySelector('image')) {
    unsupportedElements.add('imágenes incrustadas');
  }

  for (const blockedTag of BLOCKED_TAGS) {
    document.querySelectorAll(blockedTag).forEach((node) => node.remove());
  }

  document.querySelectorAll('*').forEach((element) => {
    const tagName = element.tagName.toLowerCase();
    if (!MODEL_TAGS.has(tagName) && tagName !== 'text') {
      unsupportedElements.add(`<${tagName}>`);
    }

    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();

      if (name.startsWith('on')) {
        element.removeAttribute(attribute.name);
      }

      if ((name === 'href' || name.endsWith(':href')) && !value.startsWith('#')) {
        element.removeAttribute(attribute.name);
      }

      if (name === 'style' && /url\s*\(|@import|javascript:/i.test(attribute.value)) {
        element.removeAttribute(attribute.name);
      }
    }
  });

  document.querySelectorAll('text').forEach((node) => node.remove());

  const serializer = new XMLSerializer();
  return {
    cleanSvg: serializer.serializeToString(root),
    name: fileName.replace(/\.svg$/i, '') || 'modelo',
    unsupportedElements: Array.from(unsupportedElements),
  };
}
