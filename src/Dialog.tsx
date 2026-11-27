import { useEffect, useRef, type ReactNode } from 'react';
import { EnvelopeSimple, Flag, PaperPlaneTilt, UsersThree, X } from '@phosphor-icons/react';
import { ReactionCharacter } from './ReactionCharacter';

export function Dialog({
  title,
  children,
  close,
  kind,
  emblem,
}: {
  title: string;
  kind?: string;
  emblem?: ReactNode;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const previousKind = useRef(kind);
  useEffect(() => {
    if (previousKind.current !== kind) {
      ref.current?.querySelector<HTMLElement>("h2")?.focus();
      if (ref.current) ref.current.scrollTop = 0;
      previousKind.current = kind;
    }
  }, [kind]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialog dialog-kind-${kind || "default"}`}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-inner">
        <button
          className="icon-button close-button"
          onClick={close}
          aria-label="Close"
        >
          <X size={21} />
        </button>
        {emblem ?? <div className="modal-emblem" aria-hidden="true">{kind === "join" ? <ReactionCharacter index={3} variant="button" /> : kind === "auth" ? <EnvelopeSimple size={29} weight="duotone" /> : kind === "report" ? <Flag size={29} weight="duotone" /> : (kind === "share" || kind === "site-share") ? <PaperPlaneTilt size={29} weight="duotone" /> : <UsersThree size={29} weight="duotone" />}</div>}
        <h2 id="dialog-title" tabIndex={-1}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
