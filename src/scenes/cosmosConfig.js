// =============================================================================
//  COSMOS SETTINGS: tweak the landing page's 3D scene here.
//  Save the file and the browser updates by itself (while `npm run dev` runs).
//
//  Units: positions are in world units (the box is 3 units wide).
//  Speeds are in radians per second (6.28 = one full turn per second).
// =============================================================================

// ---- Torus (the big ring around the box) ------------------------------------
export const TORUS_COLOR = "#2b3445"; // deep blue-grey
export const TORUS_ROUGHNESS = 0.8; // 0 = glossy, 1 = fully matte
export const TORUS_METALNESS = 0.2; // 0 = plastic, 1 = metal
export const TORUS_RADIUS = 10; // distance from the centre to the middle of the tube
export const TORUS_TUBE = 2.4; // thickness of the tube
// How fast the torus tumbles around each axis. Bigger = faster; 0 = no spin
// around that axis; a negative number spins the other way.
export const TORUS_SPIN_SPEED = { x: 0.6, y: 0.3, z: 0.6 };

// ---- Box with the logo -------------------------------------------------------
export const CUBE_SIZE = 3;
export const CUBE_ART = "/cube-art.png"; // the picture, file in website/public/
// Width ÷ height of that picture. It is centred on each square face; the space
// above and below is filled with the gradient below. Used so the opening shot
// shows the picture, not the fill.
export const CUBE_IMAGE_ASPECT = 1920 / 1080;
// Face background: a radial gradient from the centre colour to the edge colour.
export const CUBE_BG_INNER = "#2b3445";
export const CUBE_BG_OUTER = "#141a26";
// How much the box glows on its own, so the art stays readable in dark space
// (0 = only lit by the scene lights, 1 = fully self-lit).
export const CUBE_EMISSIVE = 0.6;
// Idle spin, in radians per second. It fades in once you start scrolling and
// the box settles face-on again when you scroll back to the top.
export const CUBE_SPIN_SPEED = { x: 0.15, y: 0.35 };

// ---- Moon --------------------------------------------------------------------
// [x, y, z]: negative x is left, larger z is further back along the camera path.
// It sits far to the left of the torus and only comes into view in the last
// part of the scroll, when the camera turns toward it.
export const MOON_POSITION = [-120, 10, 143];
export const MOON_RADIUS = 30;
export const MOON_SPIN_SPEED = { x: 0.01, y: 0.06 };
// Strength of the moon's surface bumps (0 = smooth, 1 = full relief).
export const MOON_BUMPINESS = 0.35;

// ---- Space -------------------------------------------------------------------
export const STAR_COUNT = 200;
export const STAR_SPREAD = 220; // stars are scattered inside a cube this wide
export const BACKGROUND_TEXTURE = "/space-background.jpg";
// 0 = background at full brightness, 1 = completely black.
// Also dims the ambient light; the key light stays so the moon and torus read.
export const BACKGROUND_DARKNESS = 0.55;

// ---- Scrolling ---------------------------------------------------------------
// How many screen-heights the page scrolls in total. More pages = slower trip.
export const SCROLL_PAGES = 10;

// The most scroll progress the scene follows per second (1 = the whole trip in
// one second). Stops a fast mouse-wheel flick from whipping the camera around.
export const MAX_SCROLL_SPEED = 0.35;

// Camera keyframes along the scroll (0 = top of the page, 1 = bottom).
// `pos` is where the camera is, `look` is the point it looks at.
// The first keyframe's distance is worked out automatically, so the logo
// fills the screen on every screen size.
// `posNarrow` / `lookNarrow` are used instead on portrait (phone) screens.
export const CAMERA_KEYFRAMES = [
  { at: 0, pos: "opening", look: [0, 0, 0] },
  { at: 0.12, pos: [0, 0, 6.5], look: [0, 0, 0] }, // box edges appear
  { at: 0.4, pos: [0, 1, 34], look: [0, 0, 0] }, // torus, stars, space
  {
    at: 0.62,
    pos: [0, 3, 110],
    look: [0, 0, 0],
    posNarrow: [0, 3, 150],
  }, // far out in space; the moon is still out of view, off to the left
  {
    at: 1,
    pos: [-80, 10, 200],
    look: [-91, 9, 101],
    posNarrow: [-80, 10, 330],
    lookNarrow: [-79, 9, 230],
  }, // close to the moon (big, left); torus and box far away, small, on the right
];

// When "reduce motion" is on in the visitor's system settings, all idle spins
// are multiplied by this.
export const REDUCED_MOTION_FACTOR = 0.15;

// ---- "Who are you" gate at the end of the scroll -----------------------------
// Example answers shown in the empty input, one after another with a soft fade.
// The first one is also the only one shown when "reduce motion" is on.
export const GATE_PLACEHOLDERS = [
  "Non-Profit Organization",
  "Government Agency",
  "NGO",
  "Company",
  "...",
];
export const GATE_PLACEHOLDER_INTERVAL_MS = 2500;
