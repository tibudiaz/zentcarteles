interface Preview2DProps {
  svgText: string | null;
  backgroundColor: string;
}

export function Preview2D({ svgText, backgroundColor }: Preview2DProps) {
  return (
    <div className="preview-2d" style={{ backgroundColor }}>
      {svgText ? (
        <div className="svg-preview" dangerouslySetInnerHTML={{ __html: svgText }} />
      ) : (
        <div className="viewport-placeholder">
          <div className="placeholder-shape" aria-hidden="true" />
          <strong>Vista vectorial</strong>
          <span>Cargá un SVG para inspeccionar sus contornos.</span>
        </div>
      )}
    </div>
  );
}
