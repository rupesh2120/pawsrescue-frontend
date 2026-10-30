import type { NavigationItem } from '../types/navigation'
import { NAV_ITEMS } from '../constants/navigation'
import { NavItem } from './NavItem'
import { useSelector } from "react-redux"
import type { RootState } from "../utils/appStore"

export const NavigationBar = () => {
  const user = useSelector((state: RootState) => state.user.user);

  return (
    <div className='flex flex-row items-center gap-8'>
      {NAV_ITEMS.filter((item) => item.name !== "Log in" || !user).map((item: NavigationItem) => {
        return (
          <NavItem key={item.name} {...item} />
        )
      })}
    </div>
  )
}