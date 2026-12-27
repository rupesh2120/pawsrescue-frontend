import { Link } from "react-router-dom";
import { Sparkles, Heart } from "lucide-react";

export const HeroSection = () => (
  <section className="bg-gradient-hero flex flex-col items-center justify-center px-4 py-14 text-center text-white sm:px-8 sm:py-20 lg:min-h-150">
    <span className="flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold">
      <Sparkles size={14} /> Rescue • Rehabilitate • Rehome
    </span>
    <h1 className="float-animation mt-6 mb-5 text-[clamp(2rem,6vw,3.75rem)] leading-tight font-bold text-balance">
      Find Your Perfect Companion
    </h1>
    <p className="mb-8 max-w-3xl text-base leading-relaxed text-pretty sm:text-xl lg:text-2xl">
      Give a rescued animal a second chance at happiness. Browse our lovable pets waiting for their forever homes.
    </p>
    <div className="grid w-full max-w-xs gap-3 font-semibold sm:max-w-lg sm:grid-cols-2 sm:gap-5 sm:text-lg">
      <Link className="flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-black hover:shadow-lg" to="/animals">
        <Heart size={18} /> Browse Animals
      </Link>
      <Link className="rounded-2xl bg-white/20 px-4 py-3 hover:shadow-lg" to="/post-adoption">
        Post for Adoption
      </Link>
    </div>
  </section>
);
