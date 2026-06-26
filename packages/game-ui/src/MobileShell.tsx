import type { PropsWithChildren } from "react";

export const MobileShell = ({ children }: PropsWithChildren) => (
  <main className="mobile-shell" aria-label="Shadow Ledger mobile game shell">
    {children}
  </main>
);
