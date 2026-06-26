import type { ButtonHTMLAttributes, ReactNode } from "react";

export const IconButton = ({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) => (
  <button className="icon-button" type="button" {...props}>
    {children}
  </button>
);
