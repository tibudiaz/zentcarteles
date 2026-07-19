import { useRef, useState, type DragEvent } from 'react';

interface SvgUploaderProps {
  onFile: (file: File) => void;
  currentFileName?: string;
}

export function SvgUploader({ onFile, currentFileName }: SvgUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const acceptFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFiles(event.dataTransfer.files);
  };

  return (
    <div
      className={`upload-zone ${dragging ? 'is-dragging' : ''}`}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/svg+xml,.svg"
        hidden
        onChange={(event) => acceptFiles(event.target.files)}
      />
      <div className="upload-icon" aria-hidden="true">↥</div>
      <strong>{currentFileName || 'Cargar archivo SVG'}</strong>
      <span>Arrastrá el archivo acá o seleccionalo desde tu PC</span>
      <button type="button" className="button secondary" onClick={() => inputRef.current?.click()}>
        Elegir SVG
      </button>
    </div>
  );
}
