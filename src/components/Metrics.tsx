import type { ModelMetrics } from '../types';

export function Metrics({ metrics }: { metrics: ModelMetrics }) {
  return (
    <div className="metrics" aria-label="Medidas del modelo">
      <article>
        <span>Ancho</span>
        <strong>{metrics.widthMm.toFixed(1)} mm</strong>
      </article>
      <article>
        <span>Alto</span>
        <strong>{metrics.heightMm.toFixed(1)} mm</strong>
      </article>
      <article>
        <span>Profundidad</span>
        <strong>{metrics.depthMm.toFixed(1)} mm</strong>
      </article>
      <article>
        <span>Figuras</span>
        <strong>{metrics.shapeCount}</strong>
      </article>
      <article>
        <span>Triángulos</span>
        <strong>{metrics.triangleCount.toLocaleString('es-AR')}</strong>
      </article>
    </div>
  );
}
