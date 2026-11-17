import { NavigationBar } from "../components/NavigationBar";
import { PawLogo } from "../components/PawLogo";
import { ProfileMenu } from "../components/ProfileMenu";

export const Topbar = () => {
  return (
    <div className="bg-gray-200 p-4">
      <div className="mx-0 flex flex-col items-start justify-between gap-4 lg:mx-8 xl:flex-row xl:items-center">
        <PawLogo />
        <div className="flex w-full min-w-0 items-center gap-4 xl:w-auto">
          <NavigationBar />
          <ProfileMenu />
        </div>
      </div>
    </div>
  )
}

export default Topbar;