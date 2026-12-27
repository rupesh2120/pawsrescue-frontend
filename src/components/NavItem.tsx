import { Link } from 'react-router-dom';
import type { NavigationItem } from "../types/navigation";
export const NavItem = (prop: NavigationItem) => {
  return (
    <Link to={prop.path} className="nav-item flex min-h-11 items-center gap-2 rounded-md p-2 font-medium lg:text-sm xl:text-base transition-colors">
      {prop.icon}
      <span>{prop.name}</span>
    </Link>
  )
}