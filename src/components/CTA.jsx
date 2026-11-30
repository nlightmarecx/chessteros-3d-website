import { Link } from "react-router-dom";

// The cyan → green → red of the "Door Inside Your Brain" artwork.
const GRADIENT = "linear-gradient(90deg, #22b8cf, #5fd38d, #ef4444)";

/**
 * A short line of text with a pill button underneath. The button shows
 * `buttonLabel` at rest and swaps to `hoverLabel` on hover or keyboard focus.
 *
 * tone="dark"  light text, for dark backgrounds (landing, island)
 * tone="light" dark text, for light pages (About, Projects)
 */
const CTA = ({
  text = "Make your projects smart and beautiful",
  buttonLabel = "Let's talk →",
  hoverLabel = "Contact us",
  to = "/contact",
  tone = "light",
  className = "",
}) => {
  const textColour = tone === "dark" ? "text-white/90" : "text-black-500";
  return (
    <div
      className={`flex flex-col items-center gap-4 text-center ${className}`}
    >
      {text && (
        <p
          className={`font-poppins text-lg font-medium sm:text-xl ${textColour}`}
        >
          {text}
        </p>
      )}
      {/* Gradient border: a 1px gradient ring around a dark pill. */}
      <Link
        to={to}
        aria-label={hoverLabel}
        className="group relative inline-flex rounded-full p-px transition-shadow duration-300 hover:shadow-[0_0_18px_rgba(34,184,207,0.45),0_0_28px_rgba(239,68,68,0.25)] focus-visible:shadow-[0_0_18px_rgba(34,184,207,0.45),0_0_28px_rgba(239,68,68,0.25)] focus-visible:outline-none"
        style={{
          backgroundImage: GRADIENT,
          boxShadow:
            "0 0 10px rgba(34,184,207,0.25), 0 0 16px rgba(95,211,141,0.15)",
        }}
      >
        <span className="relative flex min-h-[44px] min-w-[150px] items-center justify-center overflow-hidden rounded-full bg-[#0b0d12] px-6 font-poppins text-base font-medium text-white">
          <span
            aria-hidden="true"
            className="transition-all duration-300 group-hover:-translate-y-3 group-hover:opacity-0 group-focus-visible:-translate-y-3 group-focus-visible:opacity-0"
          >
            {buttonLabel}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex translate-y-3 items-center justify-center bg-clip-text text-transparent opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
            style={{ backgroundImage: GRADIENT }}
          >
            {hoverLabel}
          </span>
        </span>
      </Link>
    </div>
  );
};

export default CTA;
