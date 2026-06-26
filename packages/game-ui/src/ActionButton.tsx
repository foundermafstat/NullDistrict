import type { ButtonHTMLAttributes, ReactNode } from "react";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;
  label: string;
  active?: boolean;
};

export const ActionButton = ({ icon, label, active, ...props }: ActionButtonProps) => (
  <button className={`action-button${active ? " action-button--active" : ""}`} type="button" {...props}>
    <span className="action-button__icon">{icon}</span>
    <span>{label}</span>
  </button>
);
