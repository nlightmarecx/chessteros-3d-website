import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { CTA, Loader } from "../components";
import { CTAButton, CTAGroup } from "../components/CTA";
import { VISITOR_NAME_KEY } from "../constants/social";
import SocialIcons from "../components/SocialIcons";
import CosmosIntro from "../scenes/CosmosIntro";
import {
  CUBE_EDGE_COLOR,
  SHOWCASE_ITEMS,
  GATE_PLACEHOLDER_INTERVAL_MS,
  GATE_PLACEHOLDERS,
  SCROLL_PAGES,
} from "../scenes/cosmosConfig";

// The menu (wordmark, links) and the social icons are shown at the start of
// the scroll, hidden in the middle of the journey, and shown again at the end.
const OVERLAY_FADE_AT = 0.15;
const OVERLAY_RETURN_AT = 0.9;
// "Expand / Your / World" fades in over the planet between these two points.
const PLANET_TEXT_FROM = 0.68;
const PLANET_TEXT_TO = 0.88;

// Gradient-filled text (the gradient shows through the letters).
const gradientText = (gradient) => ({
  backgroundImage: gradient,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitBoxDecorationBreak: "clone",
  boxDecorationBreak: "clone",
});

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

function VisitorGate({ reducedMotion }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [hintVisible, setHintVisible] = useState(true);

  // Cycle the example answers with a soft fade, unless the visitor is typing
  // or prefers reduced motion.
  const cycling = !reducedMotion && !focused && !name;
  useEffect(() => {
    if (!cycling || GATE_PLACEHOLDERS.length < 2) return undefined;
    let fadeTimer;
    const id = setInterval(() => {
      setHintVisible(false);
      fadeTimer = setTimeout(() => {
        setHintIndex((i) => (i + 1) % GATE_PLACEHOLDERS.length);
        setHintVisible(true);
      }, 500);
    }, GATE_PLACEHOLDER_INTERVAL_MS);
    return () => {
      clearInterval(id);
      clearTimeout(fadeTimer);
      setHintVisible(true);
    };
  }, [cycling]);
  useEffect(() => {
    if (reducedMotion) setHintIndex(0);
  }, [reducedMotion]);

  // Focus the input once the prompt has scrolled into view.
  useEffect(() => {
    const el = formRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          inputRef.current?.focus({ preventScroll: true });
      },
      { threshold: 0.9 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const submit = (e) => {
    e.preventDefault();
    // An empty box is fine: the visitor goes in without a name.
    const trimmed = name.trim();
    try {
      if (trimmed) window.sessionStorage.setItem(VISITOR_NAME_KEY, trimmed);
      else window.sessionStorage.removeItem(VISITOR_NAME_KEY);
    } catch {
      // Storage can be blocked (private mode); the gate still works.
    }
    navigate("/island");
  };

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      className="pointer-events-auto mx-auto flex w-max max-w-full flex-col items-stretch gap-4 text-center"
    >
      {/* The form is exactly as wide as this line (w-max), so the input row
          below starts and ends flush with it. */}
      <p
        className="w-full whitespace-nowrap text-center text-[clamp(1.1rem,5.2vw,1.6rem)] font-normal text-white/90"
        aria-hidden="true"
      >
        Type <strong className="font-semibold text-white">Who Are You</strong>{" "}
        and Proceed
      </p>
      <label htmlFor="visitor-name" className="sr-only">
        Who are you?
      </label>
      <div className="flex w-full items-stretch gap-2">
        <div className="relative flex min-w-0 flex-1">
          <input
            ref={inputRef}
            id="visitor-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={(e) =>
              // Keep the field above the phone keyboard.
              setTimeout(
                () =>
                  e.target.scrollIntoView({
                    block: "center",
                    behavior: "smooth",
                  }),
                300,
              )
            }
            maxLength={40}
            placeholder={GATE_PLACEHOLDERS[0]}
            autoComplete="off"
            enterKeyHint="go"
            className="min-h-[44px] w-full rounded-full border border-white/25 bg-black/50 px-5 text-base text-white placeholder:text-transparent backdrop-blur-sm focus:border-white/60 focus:outline-none"
            onFocusCapture={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          {/* Visible, fading placeholder (the real one above is for screen readers). */}
          {!name && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-5 right-4 flex items-center overflow-hidden whitespace-nowrap text-sm text-white/40 transition-opacity duration-500 sm:text-base"
              style={{ opacity: hintVisible ? 1 : 0 }}
            >
              <span className="truncate">{GATE_PLACEHOLDERS[hintIndex]}</span>
            </span>
          )}
        </div>
        <button
          type="submit"
          className="min-h-[44px] min-w-[44px] whitespace-nowrap rounded-full border border-white/40 bg-white/10 px-4 text-base font-medium text-white backdrop-blur-sm transition hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-40"
        >
          Go →
        </button>
      </div>
    </form>
  );
}

const Cosmos = () => {
  // Scroll progress 0..1, read every frame by the 3D scene (a ref, so
  // scrolling never re-renders React).
  const progressRef = useRef(0);
  const planetTextRef = useRef(null);
  const planetCtaRef = useRef(null);
  const showcaseRefs = useRef([]);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [introVisible, setIntroVisible] = useState(true);
  const [atStart, setAtStart] = useState(true);
  const reducedMotion = usePrefersReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  // Wait one frame so the first rendered frame is on screen before fading in.
  const onSceneReady = useCallback(() => {
    requestAnimationFrame(() => setSceneReady(true));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressRef.current = Math.min(1, Math.max(0, p));
      // Mid-journey texts: fade in and out across each item's scroll window.
      SHOWCASE_ITEMS.forEach(({ from, to }, i) => {
        const el = showcaseRefs.current[i];
        if (!el) return;
        const fadeIn = Math.min(1, Math.max(0, (p - from) / 0.035));
        const fadeOut = Math.min(1, Math.max(0, (to - p) / 0.035));
        const v = Math.min(fadeIn, fadeOut);
        el.style.opacity = String(v * v * (3 - 2 * v));
        el.style.transform = `translateY(calc(-50% + ${(1 - v) * 16}px))`;
      });
      if (planetTextRef.current) {
        const t = Math.min(
          1,
          Math.max(
            0,
            (p - PLANET_TEXT_FROM) / (PLANET_TEXT_TO - PLANET_TEXT_FROM),
          ),
        );
        planetTextRef.current.style.opacity = String(t * t * (3 - 2 * t));
        planetTextRef.current.style.transform = `translateY(${(1 - t) * 24}px)`;
        // The button only takes clicks once the block is mostly visible.
        if (planetCtaRef.current) {
          planetCtaRef.current.style.pointerEvents = t > 0.6 ? "auto" : "none";
        }
      }
      setOverlayVisible(p < OVERLAY_FADE_AT || p > OVERLAY_RETURN_AT);
      setIntroVisible(p < OVERLAY_FADE_AT);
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

  const fade = `transition-opacity duration-500 ${
    overlayVisible ? "opacity-100" : "pointer-events-none opacity-0"
  }`;

  return (
    <div
      className="relative font-poppins text-white"
      style={{ backgroundColor: CUBE_EDGE_COLOR }}
    >
      <div className="fixed inset-0">
        <Canvas
          camera={{ fov: 75, near: 0.1, far: 2000, position: [0, 0, 3] }}
          dpr={[1, 2]}
        >
          <Suspense fallback={<Loader />}>
            <CosmosIntro
              progressRef={progressRef}
              reducedMotion={reducedMotion}
              onReady={onSceneReady}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Covers the canvas in the picture's edge colour until the scene has
          loaded, then fades out, so nothing jumps from black to space. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[15] transition-opacity duration-[1200ms] ease-out"
        style={{
          backgroundColor: CUBE_EDGE_COLOR,
          opacity: sceneReady ? 0 : 1,
        }}
      />

      {/* Mid-journey texts (left; above the object on phones). The objects
          themselves are drawn in the 3D scene (src/scenes/Showcase.jsx). */}
      {SHOWCASE_ITEMS.map((item, i) => (
        <div
          key={item.title}
          ref={(el) => {
            showcaseRefs.current[i] = el;
          }}
          aria-hidden="true"
          className="pointer-events-none fixed left-[6vw] right-[6vw] top-[30%] z-10 sm:right-auto sm:top-1/2"
          style={{ opacity: 0, transform: "translateY(-50%)" }}
        >
          <h2
            className="max-w-[18ch] font-display font-extrabold leading-[1.1] text-white"
            style={{
              fontSize: "clamp(1.45rem, 3vw, 3rem)",
              textShadow:
                "0 3px 14px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)",
            }}
          >
            {item.title}
          </h2>
        </div>
      ))}

      {/* Headline over the planet, fading in as it comes into view. Only the
          button takes clicks; the rest lets the pointer through. */}
      <div
        ref={planetTextRef}
        className="pointer-events-none fixed left-[6vw] right-[6vw] top-[14vh] z-10 sm:right-auto sm:top-[24vh]"
        style={{ opacity: 0 }}
      >
        <p
          className="font-poppins text-[0.95rem] font-medium uppercase tracking-[0.25em] text-white/80 sm:text-[1.1rem]"
          style={{ textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}
        >
          Expand Your World
        </p>
        <h2
          className="mt-3 max-w-[22ch] font-display font-extrabold leading-[1.1]"
          style={{
            fontSize: "clamp(1.45rem, 2.7vw, 2.8rem)",
            filter:
              "drop-shadow(0 3px 10px rgba(0,0,0,0.65)) drop-shadow(0 1px 2px rgba(0,0,0,0.7))",
          }}
        >
          <span
            style={gradientText("linear-gradient(90deg, #5ad1e6, #8fe388)")}
          >
            Commission Mold Designs, And Create Your Own
          </span>{" "}
          <span
            style={gradientText(
              "linear-gradient(90deg, #ff6a4d, #e0412b, #a8231a)",
            )}
          >
            Production Line
          </span>
        </h2>
        <div ref={planetCtaRef} className="pointer-events-none mt-6">
          <CTAGroup>
            <CTAButton to="/projects" label="See our works →" variant="solid" />
            <CTAButton to="/contact" label="Contact" variant="outline" />
          </CTAGroup>
        </div>
      </div>

      {/* Call to action under the artwork's "Your Creative Partner" line, in
          the opening frame only. The art's text sits just below the centre of
          the screen; how far below depends on how wide the face appears
          (full width on landscape screens, 60% of it on portrait ones). */}
      <div
        className={`fixed inset-x-0 z-20 top-[calc(50vh+5.7vw+28px)] px-5 portrait:top-[calc(50vh+9.5vw+28px)] transition-opacity duration-500 ${
          introVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!introVisible}
      >
        <CTA
          tone="dark"
          text=""
          buttonLabel={
            <>
              <strong className="font-bold">Beautiful</strong> &amp;{" "}
              <strong className="font-bold">Smart</strong> →
            </>
          }
          hoverLabel="Contact us"
          autoSwap
        />
      </div>

      {/* Minimal overlay on top of the scene. */}
      <header
        className={`fixed inset-x-0 top-0 z-20 flex items-start justify-between px-5 py-4 sm:px-8 sm:py-6 ${fade}`}
      >
        <Link to="/" className="leading-tight" aria-label="DIYB home">
          <span className="block text-lg font-semibold tracking-[0.2em]">
            DIYB
          </span>
          <span className="block text-[10px] uppercase tracking-[0.18em] text-white/60 sm:text-[11px]">
            Door Inside Your Brain Studio
          </span>
        </Link>
        <nav className="flex gap-3 pt-1 text-xs text-white/70 sm:gap-4 sm:text-sm">
          <Link to="/about" className="hover:text-white">
            About
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/projects" className="hover:text-white">
            Projects
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/contact" className="hover:text-white">
            Contact
          </Link>
        </nav>
      </header>

      <div
        className={`fixed bottom-5 right-5 z-20 sm:bottom-6 sm:right-8 ${fade}`}
      >
        <SocialIcons />
      </div>

      <div
        className={`pointer-events-none fixed bottom-16 left-1/2 z-20 -translate-x-1/2 text-center text-xs uppercase tracking-[0.3em] text-white/70 transition-opacity duration-500 sm:bottom-6 ${
          atStart ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden={!atStart}
      >
        Scroll
        <div className="mx-auto mt-2 h-8 w-px animate-pulse bg-white/60" />
      </div>

      {/* Scroll track: its height sets how long the trip takes. */}
      <div
        className="pointer-events-none relative z-10"
        style={{ height: `${SCROLL_PAGES * 100}vh` }}
      >
        <section className="absolute inset-x-0 bottom-0 flex h-screen items-end justify-center px-5 pb-[22vh] sm:pb-[9vh]">
          <VisitorGate reducedMotion={reducedMotion} />
        </section>
      </div>
    </div>
  );
};

export default Cosmos;
