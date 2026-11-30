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
// The picture on every face, file in website/public/. It covers the whole
// face; a non-square picture is cropped to its centre square, never stretched.
export const CUBE_ART = `${import.meta.env.BASE_URL}cube-face.jpg`;
// The colour around the picture's edges. The page starts in this colour and
// fades into the scene, so the opening has no jump.
export const CUBE_EDGE_COLOR = "#000000";
// How much the box glows on its own, so the art stays readable in dark space
// (0 = only lit by the scene lights, 1 = fully self-lit).
export const CUBE_EMISSIVE = 0.6;
// Idle spin, in radians per second. It fades in once you start scrolling and
// the box settles face-on again when you scroll back to the top.
export const CUBE_SPIN_SPEED = { x: 0.15, y: 0.35 };

// ---- Grassy planet (with one rose) ------------------------------------------
// [x, y, z]: negative x is left, larger z is further back along the camera path.
// It sits to the left of the torus and comes into view in the second half of
// the scroll, when the camera turns toward it.
export const PLANET_POSITION = [-87, 8, 49];
export const PLANET_RADIUS = 30;
// Spin around the rose's axis (radians per second), so the rose stays in view.
export const PLANET_SPIN_SPEED = 0.05;
export const PLANET_SOIL_COLOR = "#2d5a17"; // the ground under the grass

// Grass blades on the planet. More = denser but heavier for the computer.
export const GRASS_COUNT = 32000;
export const GRASS_COUNT_LOW = 7000; // used on phones and slower computers
export const GRASS_HEIGHT = [0.9, 2.1]; // [shortest, tallest] blade
export const GRASS_COLOR_ROOT = "#1f4d12"; // deep green at the bottom
export const GRASS_COLOR_TIP = "#4f9a2a"; // lighter green at the tip
export const GRASS_WIND = 1; // 0 = still, 1 = gentle breeze, 2 = windy

// The rose on top of the planet, under a glass bell dome.
export const ROSE_COLOR = "#e0412b"; // red-orange bloom
// Height of the rose in world units (the planet radius is 30). The glass dome
// is sized from it: about 1.3x as tall as the rose.
export const ROSE_SCALE = 9.2;
export const GLASS_TINT = "#dbeeff"; // faint blue
// On phones and slower computers the glass is a simple see-through shell with
// this opacity (0 = invisible, 1 = solid) instead of real refraction.
export const GLASS_OPACITY_FALLBACK = 0.2;

// ---- Space -------------------------------------------------------------------
export const STAR_COUNT = 200;
export const STAR_SPREAD = 220; // stars are scattered inside a cube this wide
export const BACKGROUND_TEXTURE = `${import.meta.env.BASE_URL}space-background.jpg`;
// 0 = background at full brightness, 1 = completely black.
// Also dims the ambient light; the key light stays so the planet and torus read.
export const BACKGROUND_DARKNESS = 0.55;

// ---- Scrolling ---------------------------------------------------------------
// How many screen-heights the page scrolls in total. More pages = slower trip.
export const SCROLL_PAGES = 6;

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
  { at: 0.1, pos: [0, 0, 6.5], look: [0, 0, 0] }, // box edges appear
  { at: 0.3, pos: [0, 1, 34], look: [0, 0, 0] }, // torus, stars, space
  {
    at: 0.48,
    pos: [0, 3, 80],
    look: [0, 0, 0],
    posNarrow: [0, 3, 110],
  }, // far out in space; the planet is still out of view, off to the left
  {
    at: 1,
    pos: [-44, 8, 110],
    look: [-56, 16, 11],
    posNarrow: [-30, 13, 239],
    lookNarrow: [-38, 8, 139],
  }, // close to the planet (big, left); torus and box far away, small, on the right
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
  "Non-Government Organization",
  "Company",
  "...",
];
export const GATE_PLACEHOLDER_INTERVAL_MS = 2500;
