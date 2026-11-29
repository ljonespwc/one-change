import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';

const hasFiles = (transfer: DataTransfer | null) => !!transfer && Array.from(transfer.types).includes('Files');

// A missed drop must never navigate away from an unfinished comparison.
export function FileDropGuard({ onError }: { onError: (message: string) => void }) {
  useEffect(() => {
    const over = (event: globalThis.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
    };
    const drop = (event: globalThis.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      onError('Drop one photo into Original photo or Proposed change.');
    };
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('drop', drop); };
  }, [onError]);
  return null;
}

export function PhotoDropZone({ children, disabled, onFile, onError, label }: {
  children: ReactNode;
  disabled: boolean;
  onFile: (file: File) => void;
  onError: (message: string) => void;
  label: string;
}) {
  const [active, setActive] = useState(false);
  const depth = useRef(0);
  function over(event: DragEvent<HTMLElement>) {
    if (!hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  }
  return <section className={`photo-drop-zone ${active ? 'drop-active' : ''}`}
    aria-label={`${label} upload`}
    onDragEnter={event => {
      if (!hasFiles(event.dataTransfer)) return;
      over(event);
      depth.current += 1;
      if (!disabled) setActive(true);
    }}
    onDragOver={over}
    onDragLeave={event => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      event.stopPropagation();
      depth.current = Math.max(0, depth.current - 1);
      if (!depth.current) setActive(false);
    }}
    onDrop={event => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      event.stopPropagation();
      depth.current = 0;
      setActive(false);
      if (disabled) { onError('Let that photo finish loading, then drop the next one.'); return; }
      const files = Array.from(event.dataTransfer.files);
      if (files.length !== 1) { onError('One photo per frame. Use Original photo for your starting photo and Proposed change for the second one.'); return; }
      onFile(files[0]);
    }}>
    {children}
    {active && <span className="drop-message" aria-hidden="true">Drop your {label === 'Original photo' ? 'original photo' : 'second photo'} here</span>}
  </section>;
}
