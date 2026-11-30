import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Loader } from "../components";
import CosmosIntro from "../scenes/CosmosIntro";

function usePrefersReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

const Caption = ({ children }) => (
  <div className="mx-auto max-w-xl rounded-xl bg-black/55 px-6 py-5 text-center backdrop-blur-sm">
    {children}
  </div>
);

const Cosmos = () => {
  // Scroll progress 0..1, read every frame by the 3D scene (a ref, so
  // scrolling never re-renders React).
  const progressRef = useRef(0);
  const [atStart, setAtStart] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressRef.current = Math.min(1, Math.max(0, p));
      setAtStart(p < 0.02);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="relative bg-black text-white">
      <div className="fixed inset-0">
        <Canvas
          camera={{ fov: 75, near: 0.1, far: 1000, position: [0, 0, 1.95] }}
          dpr={[1, 2]}
        >
          <Suspense fallback={<Loader />}>
            <CosmosIntro
              progressRef={progressRef}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Scroll track: 5 screens tall. Captions scroll past over the scene. */}
      <div className="pointer-events-none relative z-10 font-poppins">
        <section className="h-screen" aria-label="Chessteros logo" />

        <section className="flex h-screen items-center px-6">
          <Caption>
            <p className="text-2xl font-semibold sm:text-3xl">
              It starts with a mold.
            </p>
          </Caption>
        </section>

        <section className="flex h-screen items-center px-6">
          <Caption>
            <p className="text-lg leading-relaxed sm:text-xl">
              Plaster powder, water and an NFC tag. Children cast their own
              toys, and the toys come alive.
            </p>
          </Caption>
        </section>

        <section className="flex h-screen items-center px-6">
          <Caption>
            <p className="text-2xl font-semibold sm:text-3xl">
              Chessteros breathes a soul into smart toys.
            </p>
          </Caption>
        </section>

        <section className="flex h-screen items-end justify-center px-6 pb-24">
          <Link
            to="/island"
            className="pointer-events-auto rounded-full border border-[#c9a25c] bg-black/60 px-7 py-3 text-lg font-medium text-[#e6c88f] backdrop-blur-sm transition hover:bg-[#c9a25c] hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]"
          >
            Continue to the island →
          </Link>
        </section>
      </div>

      <div
        className={`pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 text-center text-sm uppercase tracking-[0.3em] text-white/80 transition-opacity duration-500 ${
          atStart ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden={!atStart}
      >
        Scroll
        <div className="mx-auto mt-2 h-8 w-px animate-pulse bg-white/70" />
      </div>
    </div>
  );
};

export default Cosmos;
