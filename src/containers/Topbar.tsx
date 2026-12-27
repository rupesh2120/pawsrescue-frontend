import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { NavigationBar } from "../components/NavigationBar";
import { PawLogo } from "../components/PawLogo";
import { ProfileMenu } from "../components/ProfileMenu";

export const Topbar = () => <Header key={useLocation().key} />;

const Header = () => {
  const [panel, setPanel] = useState<"navigation" | "profile" | null>(null);
  const header = useRef<HTMLElement>(null);
  const expanded = panel === "navigation";

  useEffect(() => {
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  return (
    <header ref={header} className="relative z-30 bg-gray-200 px-3 py-2 sm:px-6 lg:py-4 xl:px-12"
      onKeyDown={event => {
        if (event.key === "Escape" && panel) {
          header.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
          setPanel(null);
        }
      }}>
      <div className="mx-auto flex max-w-screen-2xl items-center gap-1 sm:gap-3">
        <Link to="/" className="mr-auto" onClick={() => setPanel(null)}><PawLogo /></Link>
        <button type="button" aria-label={expanded ? "Close navigation" : "Open navigation"}
          aria-expanded={expanded} aria-controls="site-navigation"
          onClick={() => setPanel(expanded ? null : "navigation")}
          className="order-last grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white lg:hidden">
          {expanded ? <X /> : <Menu />}
        </button>
        <nav id="site-navigation" aria-label="Main"
          onClick={event => { if ((event.target as Element).closest("a")) setPanel(null); }}
          className={`${expanded ? "block" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-gray-200 p-3 pt-0 shadow-md lg:static lg:block lg:max-h-none lg:overflow-visible lg:p-0 lg:shadow-none`}>
          <NavigationBar />
        </nav>
        <ProfileMenu isOpen={panel === "profile"} setIsOpen={open => setPanel(open ? "profile" : null)} />
      </div>
    </header>
  );
};

export default Topbar;
