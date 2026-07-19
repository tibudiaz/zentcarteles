import { useEffect, useMemo, useState } from 'react';
import type { BufferGeometry } from 'three';
import { Metrics } from './components/Metrics';
import { Preview2D } from './components/Preview2D';
import { SettingsPanel } from './components/SettingsPanel';
import { SvgUploader } from './components/SvgUploader';
import { Viewport3D } from './components/Viewport3D';
import { exportCleanSvg, exportGeometryAsStl } from './lib/exporters';
import { buildExtrudedModel } from './lib/svgModel';
import { sanitizeSvg } from './lib/svgSanitizer';
import type { ModelSettings, PreviewMode, SvgDocumentInfo, ViewMode } from './types';

const DEFAULT_SETTINGS: ModelSettings = {
  widthMm: 200,
  depthMm: 20,
  curveSegments: 12,
  bevelEnabled: false,
  bevelSizeMm: 0.6,
  bevelThicknessMm: 0.6,
  modelColor: '#20d4b5',
  backgroundColor: '#14171d',
};

function readStoredSettings(): ModelSettings {
  try {
    const saved = localStorage.getItem('zent-sign-maker-settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [svgDocument, setSvgDocument] = useState<SvgDocumentInfo | null>(null);
  const [settings, setSettings] = useState<ModelSettings>(readStoredSettings);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('3d');
  const [viewMode, setViewMode] = useState<ViewMode>('iso');
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('zent-sign-maker-settings', JSON.stringify(settings));
  }, [settings]);

  const builtModel = useMemo(() => {
    if (!svgDocument) return { model: null, error: null };

    try {
      return {
        model: buildExtrudedModel(svgDocument.cleanSvg, settings),
        error: null,
      };
    } catch (error) {
      return {
        model: null,
        error: error instanceof Error ? error.message : 'No se pudo generar el modelo.',
      };
    }
  }, [settings, svgDocument]);

  useEffect(() => {
    return () => builtModel.model?.geometry.dispose();
  }, [builtModel.model]);

  const geometry: BufferGeometry | null = builtModel.model?.geometry ?? null;
  const activeError = fileError || builtModel.error;

  const handleFile = async (file: File) => {
    setFileError(null);

    if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
      setFileError('Seleccioná un archivo con extensión .svg.');
      return;
    }

    try {
      const text = await file.text();
      const clean = sanitizeSvg(text, file.name);
      setSvgDocument(clean);
    } catch (error) {
      setSvgDocument(null);
      setFileError(error instanceof Error ? error.message : 'No se pudo leer el SVG.');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">Z</div>
          <div>
            <strong>Zent Sign Maker</strong>
            <span>Generador local SVG → STL</span>
          </div>
        </div>
        <div className="topbar-status">
          <span className="status-dot" />
          Procesamiento local
        </div>
      </header>

      <main className="workspace">
        <aside className="sidebar">
          <SvgUploader onFile={handleFile} currentFileName={svgDocument ? `${svgDocument.name}.svg` : undefined} />

          {svgDocument?.unsupportedElements.length ? (
            <div className="notice warning">
              <strong>Revisá el archivo</strong>
              <span>
                Se detectó: {svgDocument.unsupportedElements.join(', ')}. Los textos deben convertirse a curvas.
              </span>
            </div>
          ) : null}

          {activeError && (
            <div className="notice error" role="alert">
              <strong>No se pudo crear el modelo</strong>
              <span>{activeError}</span>
            </div>
          )}

          <SettingsPanel settings={settings} onChange={setSettings} disabled={!svgDocument} />

          <section className="panel-section export-section">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Fabricación</span>
                <h2>Exportar</h2>
              </div>
            </div>
            <button
              type="button"
              className="button primary full"
              disabled={!geometry || !svgDocument}
              onClick={() => {
                if (geometry && svgDocument) exportGeometryAsStl(geometry, svgDocument.name);
              }}
            >
              Descargar STL
            </button>
            <button
              type="button"
              className="button secondary full"
              disabled={!svgDocument}
              onClick={() => {
                if (svgDocument) exportCleanSvg(svgDocument.cleanSvg, svgDocument.name);
              }}
            >
              Descargar SVG limpio
            </button>
            <p className="helper-text">
              El STL usa milímetros como escala de trabajo. Confirmá las medidas al abrirlo en el laminador.
            </p>
          </section>
        </aside>

        <section className="main-stage">
          <div className="stage-toolbar">
            <div className="segmented" aria-label="Modo de previsualización">
              <button
                type="button"
                className={previewMode === '3d' ? 'active' : ''}
                onClick={() => setPreviewMode('3d')}
              >
                Vista 3D
              </button>
              <button
                type="button"
                className={previewMode === '2d' ? 'active' : ''}
                onClick={() => setPreviewMode('2d')}
              >
                Vista 2D
              </button>
            </div>

            {previewMode === '3d' && (
              <div className="view-buttons" aria-label="Orientación de cámara">
                {([
                  ['iso', 'Isométrica'],
                  ['front', 'Frente'],
                  ['back', 'Atrás'],
                  ['top', 'Superior'],
                  ['right', 'Lateral'],
                ] as const).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    className={viewMode === value ? 'active' : ''}
                    onClick={() => setViewMode(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="stage-content">
            {previewMode === '3d' ? (
              <Viewport3D
                geometry={geometry}
                modelColor={settings.modelColor}
                backgroundColor={settings.backgroundColor}
                viewMode={viewMode}
              />
            ) : (
              <Preview2D svgText={svgDocument?.cleanSvg ?? null} backgroundColor={settings.backgroundColor} />
            )}
          </div>

          {builtModel.model && <Metrics metrics={builtModel.model.metrics} />}
        </section>
      </main>
    </div>
  );
}
