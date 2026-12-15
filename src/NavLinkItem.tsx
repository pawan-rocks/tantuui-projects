import { NavLink } from "react-router-dom";
import { Icon, type IconName } from "./Icon";

export type NavLinkLevel = "default" | "product" | "nested";

export interface NavLinkItemProps {
  to: string;
  label: string;
  /** Material Symbol shown before the label */
  icon?: IconName;
  badge?: "PRO" | "NEW";
  /** default: a page link. product: bold uppercase row next to product sections. nested: smaller, inside a section. */
  level?: NavLinkLevel;
}

/** One link in the side nav. Active page styling (tinted background, primary text, semibold, icon) lives in `.nav-item` in styles.css. */
export function NavLinkItem({ to, label, icon, badge, level = "default" }: NavLinkItemProps) {
  return (
    <NavLink to={to} end className={`nav-item${level === "default" ? "" : ` nav-item--${level}`}`}>
      {icon && <Icon name={icon} className="icon--sm nav-item__icon" />}
      <span className="snav__text">{label}</span>
      {badge && <span className={`snav__badge snav__badge--${badge.toLowerCase()}`}>{badge}</span>}
    </NavLink>
  );
}
