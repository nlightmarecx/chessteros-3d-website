// =============================================================================
//  COSMOS SETTINGS: tweak the landing page's 3D scene here.
//  Save the file and the browser updates by itself (while `npm run dev` runs).
//
//  Units: positions are in world units (the box is 3 units wide).
//  Speeds are in radians per second (6.28 = one full turn per second).
// =============================================================================

// ---- Donut (the big ring around the box) ------------------------------------
// The ring is a donut: baked dough, pink icing on top, and sprinkles.
export const DONUT_DOUGH_COLOR = "#c98a4b"; // warm baked brown
export const ICING_COLOR = "#f5a3c7"; // pink
export const SPRINKLE_COLORS = [
  "#ffffff",
  "#ffd23f",
  "#3fc1ff",
  "#ff5e7e",
  "#7ee081",
  "#b388ff",
];
export const SPRINKLE_COUNT = 420; // how many sprinkles on the icing
export const TORUS_ROUGHNESS = 0.75; // dough: 0 = glossy, 1 = fully matte
export const TORUS_METALNESS = 0; // dough: 0 = plastic, 1 = metal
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
// How lumpy the planet is (0 = perfect sphere, 0.15 = very bumpy), and how
// many craters it has. The top, where the rose and prince stand, stays smooth.
export const PLANET_BUMPINESS = 0.14;
export const PLANET_CRATERS = 7;

// Grass blades on the planet. More = denser but heavier for the computer.
export const GRASS_COUNT = 32000;
export const GRASS_COUNT_LOW = 7000; // used on phones and slower computers
export const GRASS_HEIGHT = [0.9, 2.1]; // [shortest, tallest] blade
export const GRASS_COLOR_ROOT = "#1f4d12"; // deep green at the bottom
export const GRASS_COLOR_TIP = "#4f9a2a"; // lighter green at the tip
export const GRASS_WIND = 1; // 0 = still, 1 = gentle breeze, 2 = windy
// Patchy grass: bigger GRASS_PATCH_SCALE = smaller, more numerous patches;
// GRASS_DENSITY_VARIATION 0 = even everywhere, 1 = very patchy;
// GRASS_BALD_AMOUNT 0 = no bald spots, 0.4 = lots of bare ground.
export const GRASS_PATCH_SCALE = 2.4;
export const GRASS_DENSITY_VARIATION = 0.85;
export const GRASS_BALD_AMOUNT = 0.32;

// The rose on top of the planet.
export const ROSE_COLOR = "#e0412b"; // red-orange bloom
// Height of the rose in world units (the planet radius is 30).
export const ROSE_SCALE = 9.2;

// The Little Prince beside the rose: a picture in website/public/images/.
// PRINCE_SCALE is his height in world units (the rose is ROSE_SCALE tall);
// PRINCE_OFFSET is how far from the rose he stands (an angle, in radians).
export const PRINCE_IMAGE = `${import.meta.env.BASE_URL}images/little-prince.png`;
export const PRINCE_SCALE = 9;
export const PRINCE_OFFSET = 0.2;

// ---- Space -------------------------------------------------------------------
export const STAR_COUNT = 200;
export const STAR_SPREAD = 220; // stars are scattered inside a cube this wide
export const BACKGROUND_TEXTURE = `${import.meta.env.BASE_URL}space-background.jpg`;
// 0 = background at full brightness, 1 = completely black.
// Also dims the ambient light; the key light stays so the planet and torus read.
export const BACKGROUND_DARKNESS = 0.55;

// ---- Scrolling ---------------------------------------------------------------
// How many screen-heights the page scrolls in total. More pages = slower trip.
export const SCROLL_PAGES = 3;

// The most scroll progress the scene follows per second (1 = the whole trip in
// one second). Stops a fast mouse-wheel flick from whipping the camera around.
export const MAX_SCROLL_SPEED = 0.7;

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
];
export const GATE_PLACEHOLDER_INTERVAL_MS = 2500;

// ---- Mid-journey showcase (text on the left, an object on the right) ---------
// Each entry shows while the scroll is between `from` and `to` (0 = top of the
// page, 1 = bottom). `source` is a file in website/public/: a 3D model
// ("models/name.glb") or a picture ("images/name.png"). Leave it null to show
// the built-in placeholder ("chess" = a chess piece, "mold" = a two-part mold).
export const SHOWCASE_ITEMS = [
  {
    title: "We Concept Art, 3D Design, & Print",
    from: 0.16,
    to: 0.4,
    source: null,
    placeholder: "chess",
  },
  {
    title: "We Make Multi-Part Silicone Mold Frames, and Cast Silicone Molds",
    from: 0.44,
    to: 0.64,
    source: null,
    placeholder: "mold",
  },
];
// Size of the showcase object (world units; 1 ≈ a hand-held object up close).
export const SHOWCASE_SCALE = 1;
