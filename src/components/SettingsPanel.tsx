import type { ModelSettings } from '../types';

interface SettingsPanelProps {
  settings: ModelSettings;
  onChange: (next: ModelSettings) => void;
  disabled: boolean;
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
  disabled: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="number-wrap">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (Number.isFinite(parsed)) onChange(parsed);
          }}
        />
        {suffix && <small>{suffix}</small>}
      </div>
    </label>
  );
}

export function SettingsPanel({ settings, onChange, disabled }: SettingsPanelProps) {
  const patch = <K extends keyof ModelSettings>(key: K, value: ModelSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <section className="panel-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Modelo sólido</span>
          <h2>Configuración</h2>
        </div>
        <span className="stage-badge">MVP 0.1</span>
      </div>

      <div className="settings-grid">
        <NumberField
          label="Ancho final"
          value={settings.widthMm}
          min={10}
          max={2000}
          step={1}
          suffix="mm"
          disabled={disabled}
          onChange={(value) => patch('widthMm', value)}
        />
        <NumberField
          label="Profundidad"
          value={settings.depthMm}
          min={0.4}
          max={300}
          step={0.1}
          suffix="mm"
          disabled={disabled}
          onChange={(value) => patch('depthMm', value)}
        />
        <NumberField
          label="Calidad de curvas"
          value={settings.curveSegments}
          min={2}
          max={32}
          step={1}
          disabled={disabled}
          onChange={(value) => patch('curveSegments', Math.round(value))}
        />
      </div>

      <label className="switch-row">
        <input
          type="checkbox"
          checked={settings.bevelEnabled}
          disabled={disabled}
          onChange={(event) => patch('bevelEnabled', event.target.checked)}
        />
        <span>
          <strong>Suavizar bordes</strong>
          <small>Agrega un bisel pequeño al frente y al fondo.</small>
        </span>
      </label>

      {settings.bevelEnabled && (
        <div className="settings-grid two-columns">
          <NumberField
            label="Ancho del bisel"
            value={settings.bevelSizeMm}
            min={0.1}
            max={10}
            step={0.1}
            suffix="mm"
            disabled={disabled}
            onChange={(value) => patch('bevelSizeMm', value)}
          />
          <NumberField
            label="Profundidad del bisel"
            value={settings.bevelThicknessMm}
            min={0.1}
            max={10}
            step={0.1}
            suffix="mm"
            disabled={disabled}
            onChange={(value) => patch('bevelThicknessMm', value)}
          />
        </div>
      )}

      <div className="color-grid">
        <label className="field color-field">
          <span>Color del modelo</span>
          <input
            type="color"
            value={settings.modelColor}
            disabled={disabled}
            onChange={(event) => patch('modelColor', event.target.value)}
          />
        </label>
        <label className="field color-field">
          <span>Fondo del visor</span>
          <input
            type="color"
            value={settings.backgroundColor}
            onChange={(event) => patch('backgroundColor', event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
