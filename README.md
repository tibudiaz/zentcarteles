# Zent Sign Maker — MVP 0.1

Primera versión funcional de una herramienta local para convertir SVG con figuras cerradas en modelos 3D sólidos y exportarlos a STL.

## Funciones incluidas

- Carga de archivos SVG por selector o arrastrando.
- Sanitización básica del SVG antes de procesarlo.
- Detección de textos no convertidos a curvas e imágenes incrustadas.
- Conversión de rellenos cerrados a geometría 3D.
- Ancho final expresado en milímetros.
- Profundidad regulable.
- Calidad de curvas regulable.
- Bisel opcional.
- Vista 3D con cámara orbital y vistas predefinidas.
- Vista vectorial 2D.
- Cambio de color del modelo y del fondo.
- Métricas de ancho, alto, profundidad, figuras y triángulos.
- Exportación STL binaria.
- Exportación del SVG sanitizado.
- Preferencias guardadas localmente en el navegador.

## Requisitos

- Node.js 22 o superior.
- npm 10 o superior.
- Navegador moderno con WebGL.

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Crear versión para publicar

```bash
npm run build
```

La carpeta `dist/` puede publicarse en Firebase Hosting, Netlify, Vercel, GitHub Pages o cualquier hosting estático.

## Preparación correcta del SVG

1. Convertir todos los textos a curvas o contornos.
2. Usar figuras cerradas con relleno.
3. Evitar modelos formados únicamente por trazos.
4. Unir o corregir contornos superpuestos antes de exportar.
5. Exportar con `viewBox` definido.

## Limitaciones de esta primera versión

- Genera un cuerpo macizo extruido, todavía no crea caja hueca, tapa ni encastre.
- No repara automáticamente contornos abiertos o autointersectados.
- No divide modelos grandes según el tamaño de la impresora.
- No genera DXF ni ZIP de múltiples piezas todavía.

## Próxima etapa propuesta

- Modelo Z1: caja hueca con fondo y pared configurable.
- Modelo Z2: tapa frontal encastrable con tolerancia.
- Separación automática de base y tapa.
- Exportación de cada pieza por separado.
- Perfiles de tolerancia para impresoras de Zent 3D.
