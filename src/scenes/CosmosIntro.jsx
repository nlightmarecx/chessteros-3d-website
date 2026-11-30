import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  BACKGROUND_DARKNESS,
  BACKGROUND_TEXTURE,
  CAMERA_KEYFRAMES,
  CUBE_IMAGE_ASPECT,
  CUBE_SIZE,
  CUBE_SPIN_SPEED,
  CUBE_TEXTURE,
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

function LogoBox({ progressRef, motion }) {
  const face = useTexture(CUBE_TEXTURE);
  useSrgb(face);
  const { gl } = useThree();
  useLayoutEffect(() => {
    face.anisotropy = gl.capabilities.getMaxAnisotropy();
  }, [face, gl]);
  const ref = useRef();

  useFrame(({ clock }) => {
    const p = progressRef.current;
    const t = clock.elapsedTime * motion;
    // Face-on at the top of the page; the spin fades in as the camera pulls
    // away and fades out when scrolling back, so the logo always lands square.
    const ramp = smoothstep(clamp01((p - 0.02) / 0.12));
    ref.current.rotation.y = ramp * (p * 3 + t * CUBE_SPIN_SPEED.y);
    ref.current.rotation.x = ramp * (p * 1.2 + t * CUBE_SPIN_SPEED.x);
  });

  return (
    <mesh ref={ref}>
      <boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
      <meshBasicMaterial map={face} />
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

export default function CosmosIntro({ progressRef, reducedMotion }) {
  const motion = reducedMotion ? REDUCED_MOTION_FACTOR : 1;
  const ambient = 0.7 * (1 - BACKGROUND_DARKNESS);
  return (
    <>
      <SpaceBackground />
      <ambientLight intensity={ambient} />
      {/* Key light from the upper right, so the moon and torus keep their shape. */}
      <directionalLight position={[40, 30, 50]} intensity={2.6} />
      <pointLight position={[5, 5, 5]} intensity={60} />

      <CameraRig progressRef={progressRef} />
      <LogoBox progressRef={progressRef} motion={motion} />
      <Torus motion={motion} />
      <Stars />
      <Moon motion={motion} />
    </>
  );
}
