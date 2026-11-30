import { Link } from "react-router-dom";

// The cyan → green → red of the "Door Inside Your Brain" artwork.
const GRADIENT = "linear-gradient(90deg, #22b8cf, #5fd38d, #ef4444)";
const GLOW_HOVER =
  "hover:shadow-[0_0_18px_rgba(34,184,207,0.45),0_0_28px_rgba(239,68,68,0.25)] focus-visible:shadow-[0_0_18px_rgba(34,184,207,0.45),0_0_28px_rgba(239,68,68,0.25)]";

/**
 * A pill button (a link), at least 44px tall and keyboard-focusable.
 *
 * variant="glow"    dark pill with a gradient ring and glow (default)
 * variant="solid"   filled with the artwork gradient, dark text
 * variant="outline" transparent with a thin light border
 *
 * With `hoverLabel`, the label swaps to it on hover or keyboard focus.
 */
export const CTAButton = ({
  to = "/contact",
  label,
  hoverLabel,
  variant = "glow",
}) => {
  const swap = Boolean(hoverLabel) && hoverLabel !== label;
  const labels = (
    <>
      <span
        aria-hidden={swap || undefined}
        className={
          swap
            ? "transition-all duration-300 group-hover:-translate-y-3 group-hover:opacity-0 group-focus-visible:-translate-y-3 group-focus-visible:opacity-0"
            : ""
        }
      >
        {label}
      </span>
      {swap && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex translate-y-3 items-center justify-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${
            variant === "glow" ? "bg-clip-text text-transparent" : ""
          }`}
          style={variant === "glow" ? { backgroundImage: GRADIENT } : undefined}
        >
          {hoverLabel}
        </span>
      )}
    </>
  );
  const pill =
    "relative flex min-h-[44px] items-center justify-center overflow-hidden whitespace-nowrap rounded-full px-6 font-poppins text-base font-medium";

  if (variant === "solid") {
    return (
      <Link
        to={to}
        aria-label={swap ? hoverLabel : undefined}
        className={`group inline-flex rounded-full transition-[box-shadow,transform] duration-300 hover:-translate-y-px focus-visible:outline-none ${GLOW_HOVER}`}
        style={{ backgroundImage: GRADIENT }}
      >
        <span className={`${pill} text-[#0b0d12]`}>{labels}</span>
      </Link>
    );
  }
  if (variant === "outline") {
    return (
      <Link
        to={to}
        aria-label={swap ? hoverLabel : undefined}
        className="group inline-flex rounded-full border border-white/60 bg-black/30 backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <span className={`${pill} text-white`}>{labels}</span>
      </Link>
    );
  }
  // Glow: a 1px gradient ring around a dark pill.
  return (
    <Link
      to={to}
      aria-label={swap ? hoverLabel : undefined}
      className={`group relative inline-flex rounded-full p-px transition-shadow duration-300 focus-visible:outline-none ${GLOW_HOVER}`}
      style={{
        backgroundImage: GRADIENT,
        boxShadow:
          "0 0 10px rgba(34,184,207,0.25), 0 0 16px rgba(95,211,141,0.15)",
      }}
    >
      <span className={`${pill} min-w-[150px] bg-[#0b0d12] text-white`}>
        {labels}
      </span>
    </Link>
  );
};

/** Buttons side by side on one line (they wrap on very narrow screens). */
export const CTAGroup = ({ children, className = "" }) => (
  <div className={`flex flex-wrap items-center gap-3 ${className}`}>
    {children}
  </div>
);

/**
 * A short line of text with a pill button underneath. The button shows
 * `buttonLabel` at rest and swaps to `hoverLabel` on hover or keyboard focus.
 *
 * tone="dark"  light text, for dark backgrounds (landing, island)
 * tone="light" dark text, for light pages (About, Projects)
 * align="start" left-aligned instead of centred
 */
const CTA = ({
  text = "Make your projects smart and beautiful",
  buttonLabel = "Let's talk →",
  hoverLabel = "Contact us",
  to = "/contact",
  tone = "light",
  align = "center",
  className = "",
}) => {
  const textColour = tone === "dark" ? "text-white/90" : "text-black-500";
  return (
    <div
      className={`flex flex-col gap-4 ${
        align === "start" ? "items-start text-left" : "items-center text-center"
      } ${className}`}
    >
      {text && (
        <p
          className={`font-poppins text-lg font-medium sm:text-xl ${textColour}`}
        >
          {text}
        </p>
      )}
      <CTAButton to={to} label={buttonLabel} hoverLabel={hoverLabel} />
    </div>
  );
};

export default CTA;
