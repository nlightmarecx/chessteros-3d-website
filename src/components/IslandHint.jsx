import { useProgress } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaHandPointer } from "react-icons/fa";

// How long without interaction before the hint comes back (once).
const REMIND_AFTER_MS = 8000;
// How far a pointer or finger must move while pressed to count as a drag.
const DRAG_THRESHOLD_PX = 12;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A small pill near the bottom centre that tells visitors to scroll (or swipe,
// drag, or use the arrow keys) to rotate the island. It appears once the island has
// loaded, fades away on the first drag/swipe/arrow key, and comes back once
// after REMIND_AFTER_MS without interaction. It never blocks the canvas.
const IslandHint = () => {
  const { active, progress } = useProgress();
  const loaded = !active && progress === 100;
  const [visible, setVisible] = useState(false);
  const stage = useRef("waiting"); // waiting → shown → dismissed → reminded → done
  const remindTimer = useRef(null);
  const [reduced] = useState(prefersReducedMotion);

  // Show it once the island is ready.
  useEffect(() => {
    if (loaded && stage.current === "waiting") {
      stage.current = "shown";
      setVisible(true);
    }
  }, [loaded]);

  // Hide on the first real interaction; remind once after a quiet spell.
  useEffect(() => {
    let down = null;
    // Capture phase: the island stops these events from bubbling, so listen
    // on the way down instead.

    const scheduleReminder = () => {
      clearTimeout(remindTimer.current);
      if (stage.current !== "dismissed") return;
      remindTimer.current = setTimeout(() => {
        if (stage.current === "dismissed") {
          stage.current = "reminded";
          setVisible(true);
        }
      }, REMIND_AFTER_MS);
    };

    const interacted = () => {
      if (stage.current === "shown") stage.current = "dismissed";
      else if (stage.current === "reminded") stage.current = "done";
      setVisible(false);
      scheduleReminder();
    };

    const onDown = (e) => {
      const p = e.touches ? e.touches[0] : e;
      down = { x: p.clientX, y: p.clientY };
    };
    const onMove = (e) => {
      if (!down) return;
      const p = e.touches ? e.touches[0] : e;
      if (
        Math.abs(p.clientX - down.x) > DRAG_THRESHOLD_PX ||
        Math.abs(p.clientY - down.y) > DRAG_THRESHOLD_PX
      ) {
        down = null;
        interacted();
      }
    };
    const onUp = () => {
      down = null;
    };
    const onWheel = () => interacted();
    const onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") interacted();
    };

    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("touchstart", onDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchmove", onMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchend", onUp, true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("wheel", onWheel, { passive: true, capture: true });
    return () => {
      clearTimeout(remindTimer.current);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("touchstart", onDown, true);
      window.removeEventListener("touchmove", onMove, true);
      window.removeEventListener("touchend", onUp, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("wheel", onWheel, true);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute bottom-16 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-700 sm:bottom-10 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="flex items-center gap-3 whitespace-nowrap rounded-full px-5 py-2.5 font-poppins text-sm font-medium text-white shadow-lg backdrop-blur-sm"
        style={{ backgroundColor: "rgba(20, 26, 38, 0.72)" }}
      >
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <FaArrowUp className="h-3 w-3 opacity-70" />
          <span className="relative inline-flex w-8 justify-center">
            <FaHandPointer
              className={`h-4 w-4 ${reduced ? "" : "animate-hint-scroll"}`}
            />
          </span>
          <FaArrowDown className="h-3 w-3 opacity-70" />
        </span>
        <span>Scroll to explore</span>
      </div>
    </div>
  );
};

export default IslandHint;
