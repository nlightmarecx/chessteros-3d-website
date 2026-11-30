import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  BACKGROUND_DARKNESS,
  BACKGROUND_TEXTURE,
  CAMERA_KEYFRAMES,
  CUBE_ART,
  CUBE_BG_INNER,
  CUBE_BG_OUTER,
  CUBE_EMISSIVE,
  CUBE_IMAGE_ASPECT,
  CUBE_SIZE,
  CUBE_SPIN_SPEED,
  MAX_SCROLL_SPEED,
  MOON_BUMPINESS,
  MOON_POSITION,
  MOON_RADIUS,
  MOON_SPIN_SPEED,
  REDUCED_MOTION_FACTOR,
  STAR_COUNT,
  STAR_SPREAD,
  TORUS_COLOR,
  TORUS_METALNESS,
  TORUS_RADIUS,
  TORUS_ROUGHNESS,
  TORUS_SPIN_SPEED,
  TORUS_TUBE,
} from "./cosmosConfig";

// All tunable numbers live in ./cosmosConfig.js. This file is the machinery.

const FOV = 75;
const FOV_FACTOR = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

// Distance from the box face for the opening shot, so the picture on the face
// fills the screen. On portrait screens it shows the middle 60% of the picture
// (enough for the title) instead of cropping it to a sliver.
function openingDistance(aspect) {
  const picW = CUBE_SIZE;
  const picH = CUBE_SIZE / CUBE_IMAGE_ASPECT;
  if (aspect < 1) return (picW * 0.6) / (FOV_FACTOR * aspect);
  return 0.97 * Math.min(picW / (FOV_FACTOR * aspect), picH / FOV_FACTOR);
}

const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const tmp = new THREE.Vector3();

function keyframeValues(k, aspect) {
  const narrow = aspect < 1;
  const pos =
    k.pos === "opening"
      ? [0, 0, CUBE_SIZE / 2 + openingDistance(aspect)]
      : (narrow && k.posNarrow) || k.pos;
  const look = (narrow && k.lookNarrow) || k.look;
  return [pos, look];
}

function cameraTarget(progress, aspect, outPos, outLook) {
  const p = clamp01(progress);
  const K = CAMERA_KEYFRAMES;
  let i = 0;
  while (i < K.length - 2 && p > K[i + 1].at) i += 1;
  const t = smoothstep(clamp01((p - K[i].at) / (K[i + 1].at - K[i].at)));
  const [aPos, aLook] = keyframeValues(K[i], aspect);
  const [bPos, bLook] = keyframeValues(K[i + 1], aspect);
  outPos.set(...aPos).lerp(tmp.set(...bPos), t);
  outLook.set(...aLook).lerp(tmp.set(...bLook), t);
}

function useSrgb(...textures) {
  useLayoutEffect(() => {
    for (const tex of textures) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, textures);
}

function CameraRig({ progressRef }) {
  const { camera, size } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const look = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    cameraTarget(
      progressRef.current,
      size.width / size.height,
      targetPos,
      targetLook,
    );
    // Damping: ease toward the target instead of jumping, in both directions.
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 5);
    camera.position.lerp(targetPos, k);
    look.current.lerp(targetLook, k);
    camera.lookAt(look.current);
  });

  return null;
}

// Smooths the raw scroll position: eases toward it and caps how fast it can
// change, so a mouse-wheel flick doesn't jerk the scene. Runs before the other
// frame callbacks (priority -1) and writes into smoothRef.
function ScrollSmoother({ progressRef, smoothRef }) {
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1);
    const diff = progressRef.current - smoothRef.current;
    const step = diff * (1 - Math.exp(-d * 6));
    const max = MAX_SCROLL_SPEED * d;
    smoothRef.current += Math.max(-max, Math.min(max, step));
  }, -1);
  return null;
}

// Builds the square face texture: the picture centred on a radial gradient,
// with its top and bottom edges faded into the background.
function useBoxFace(art) {
  const { gl } = useThree();
  return useMemo(() => {
    const S = 2048;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext("2d");
    const bg = ctx.createRadialGradient(
      S / 2,
      S / 2,
      0,
      S / 2,
      S / 2,
      S * 0.72,
    );
    bg.addColorStop(0, CUBE_BG_INNER);
    bg.addColorStop(1, CUBE_BG_OUTER);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    const h = Math.round(S / CUBE_IMAGE_ASPECT);
    const top = Math.round((S - h) / 2);
    const pic = document.createElement("canvas");
    pic.width = S;
    pic.height = h;
    const pctx = pic.getContext("2d");
    pctx.drawImage(art.image, 0, 0, S, h);
    // Feather the picture's top and bottom edges (and a little at the sides).
    pctx.globalCompositeOperation = "destination-in";
    const fv = pctx.createLinearGradient(0, 0, 0, h);
    fv.addColorStop(0, "rgba(0,0,0,0)");
    fv.addColorStop(0.12, "rgba(0,0,0,1)");
    fv.addColorStop(0.88, "rgba(0,0,0,1)");
    fv.addColorStop(1, "rgba(0,0,0,0)");
    pctx.fillStyle = fv;
    pctx.fillRect(0, 0, S, h);
    const fh = pctx.createLinearGradient(0, 0, S, 0);
    fh.addColorStop(0, "rgba(0,0,0,0)");
    fh.addColorStop(0.03, "rgba(0,0,0,1)");
    fh.addColorStop(0.97, "rgba(0,0,0,1)");
    fh.addColorStop(1, "rgba(0,0,0,0)");
    pctx.fillStyle = fh;
    pctx.fillRect(0, 0, S, h);
    ctx.drawImage(pic, 0, top);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    return tex;
  }, [art, gl]);
}

const TWO_PI = Math.PI * 2;

function LogoBox({ smoothRef, motion }) {
  const art = useTexture(CUBE_ART);
  const face = useBoxFace(art);
  const ref = useRef();

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1);
    const r = ref.current.rotation;
    // Time-based spin that fades in once you scroll (ramp 0 → 1). When you
    // scroll back to the top, the box eases back to face-on.
    const ramp = smoothstep(clamp01((smoothRef.current - 0.02) / 0.1));
    r.x += CUBE_SPIN_SPEED.x * d * motion * ramp;
    r.y += CUBE_SPIN_SPEED.y * d * motion * ramp;
    if (ramp < 1) {
      const k = (1 - ramp) * (1 - Math.exp(-d * 4));
      r.x += (Math.round(r.x / TWO_PI) * TWO_PI - r.x) * k;
      r.y += (Math.round(r.y / TWO_PI) * TWO_PI - r.y) * k;
    }
  });

  return (
    <mesh ref={ref}>
      <boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
      <meshStandardMaterial
        map={face}
        emissiveMap={face}
        emissive="#ffffff"
        emissiveIntensity={CUBE_EMISSIVE}
        roughness={0.85}
        metalness={0}
      />
    </mesh>
  );
}

function Torus({ motion }) {
  const ref = useRef();

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1) * motion; // frame-rate independent
    ref.current.rotation.x += TORUS_SPIN_SPEED.x * d;
    ref.current.rotation.y += TORUS_SPIN_SPEED.y * d;
    ref.current.rotation.z += TORUS_SPIN_SPEED.z * d;
  });

  return (
    <mesh ref={ref}>
      <torusGeometry args={[TORUS_RADIUS, TORUS_TUBE, 32, 128]} />
      <meshStandardMaterial
        color={TORUS_COLOR}
        roughness={TORUS_ROUGHNESS}
        metalness={TORUS_METALNESS}
      />
    </mesh>
  );
}

function Stars() {
  const ref = useRef();
  const positions = useMemo(() => {
    const out = [];
    while (out.length < STAR_COUNT) {
      const [x, y, z] = [0, 0, 0].map(() =>
        THREE.MathUtils.randFloatSpread(STAR_SPREAD),
      );
      // Keep the opening shot clear: no stars right in front of the logo.
      if (Math.abs(x) < 4 && Math.abs(y) < 4 && z > -2 && z < 14) continue;
      out.push([x, y, z]);
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    positions.forEach((p, i) => {
      ref.current.setMatrixAt(i, m.makeTranslation(...p));
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, STAR_COUNT]}>
      <sphereGeometry args={[0.25, 12, 12]} />
      {/* Unlit, so stars stay crisp white however dark the scene is. */}
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
}

function Moon({ motion }) {
  const [moonMap, normalMap] = useTexture(["/moon.jpg", "/normal.jpg"]);
  useSrgb(moonMap);
  const ref = useRef();

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1) * motion;
    ref.current.rotation.x += MOON_SPIN_SPEED.x * d;
    ref.current.rotation.y += MOON_SPIN_SPEED.y * d;
  });

  return (
    <mesh ref={ref} position={MOON_POSITION}>
      <sphereGeometry args={[MOON_RADIUS, 64, 64]} />
      <meshStandardMaterial
        map={moonMap}
        normalMap={normalMap}
        normalScale={[MOON_BUMPINESS, MOON_BUMPINESS]}
      />
    </mesh>
  );
}

function SpaceBackground() {
  const space = useTexture(BACKGROUND_TEXTURE);
  const { scene } = useThree();
  useLayoutEffect(() => {
    // The image is a 360° panorama, so wrap it around the whole scene.
    space.mapping = THREE.EquirectangularReflectionMapping;
    space.colorSpace = THREE.SRGBColorSpace;
    space.needsUpdate = true;
    scene.background = space;
    scene.backgroundIntensity = 1 - BACKGROUND_DARKNESS;
    return () => {
      scene.background = null;
    };
  }, [space, scene]);
  return null;
}

export default function CosmosIntro({ progressRef, reducedMotion, onReady }) {
  const motion = reducedMotion ? REDUCED_MOTION_FACTOR : 1;
  const ambient = 0.7 * (1 - BACKGROUND_DARKNESS);
  const smoothRef = useRef(progressRef.current);
  // Everything above has loaded once this runs (it's inside <Suspense>).
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return (
    <>
      <SpaceBackground />
      <ambientLight intensity={ambient} />
      {/* Key light from the upper right, so the moon and torus keep their shape. */}
      <directionalLight position={[40, 30, 50]} intensity={2.6} />
      <pointLight position={[5, 5, 5]} intensity={60} />

      <ScrollSmoother progressRef={progressRef} smoothRef={smoothRef} />
      <CameraRig progressRef={smoothRef} />
      <LogoBox smoothRef={smoothRef} motion={motion} />
      <Torus motion={motion} />
      <Stars />
      <Moon motion={motion} />
    </>
  );
}
