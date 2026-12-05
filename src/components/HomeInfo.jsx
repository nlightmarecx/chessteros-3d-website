import CTA from "./CTA";
import { VISITOR_NAME_KEY } from "../constants/social";

// The name typed on the landing page, if any (plain text; React escapes it).
const visitorName = () => {
  try {
    return window.sessionStorage.getItem(VISITOR_NAME_KEY) || "";
  } catch {
    return "";
  }
};

const HomeInfo = ({ currentStage }) => {
  if (currentStage === 1) {
    const name = visitorName();
    return (
      <h1 className="mx-5 rounded-xl border border-white/30 bg-[#2b77e7]/40 px-8 py-4 text-center text-white shadow-lg backdrop-blur-md sm:text-xl sm:leading-snug">
        Welcome to the World of{" "}
        <span className="font-semibold mx-1 text-white">Chessteros</span>
        {name && (
          <>
            , <span className="font-semibold">{name}</span>
          </>
        )}
      </h1>
    );
  }

  // DIYB: Adrian's "Worked with many companies…" and "Led multiple projects…"
  // boxes (stages 2 and 3) are removed; those stages show nothing.

  if (currentStage === 4) {
    return (
      <div className="info-box !pb-6">
        {/* DIYB: the site-wide call to action in place of the dev prompt. */}
        <CTA tone="dark" />
      </div>
    );
  }

  return null;
};

export default HomeInfo;
