import type { PropsWithChildren, ReactNode } from "react";

type BottomSheetProps = PropsWithChildren<{
  title: string;
  action?: ReactNode;
  onClose: () => void;
}>;

export const BottomSheet = ({ title, action, onClose, children }: BottomSheetProps) => (
  <section className="bottom-sheet" aria-label={title}>
    <header className="bottom-sheet__header">
      <h2>{title}</h2>
      <div className="bottom-sheet__actions">
        {action}
        <button className="bottom-sheet__close" type="button" onClick={onClose} aria-label="Close">
          x
        </button>
      </div>
    </header>
    {children}
  </section>
);
