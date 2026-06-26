import type { PropsWithChildren } from "react";

export const MobileShell = ({ children }: PropsWithChildren) => (
  <main className="mobile-shell" aria-label="NFT-DND mobile game shell">
    {children}
  </main>
);
