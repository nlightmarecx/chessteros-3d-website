import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Scene layout, in world units. The logo cube sits at the origin.
const CUBE_SIZE = 3;
const MOON_POSITION = [-42, 4, 22];
const STAR_COUNT = 200;

// Where the camera is (and what it looks at) at key scroll positions.
// Between keyframes the values are eased, so each phase starts and ends gently.
//   0.0  the logo face fills the screen
//   0.3  the cube's edges are visible
//   0.7  stars, space and the torus are visible
//   1.0  the camera has turned to reveal the moon
const FINAL_LOOK = [-21, 2, 11]; // between the cube and the moon
const KEYFRAMES = [
  { at: 0, pos: [0, 0, 1.95], look: [0, 0, 0] },
  { at: 0.3, pos: [0, 0, 9], look: [0, 0, 0] },
  { at: 0.7, pos: [0, 1, 32], look: [0, 0, 0] },
  { at: 1, pos: [22, 7, 72], look: FINAL_LOOK },
];
// On portrait screens the view is narrow, so the last shot pulls back further
// to keep both the cube and the moon in frame.
const FINAL_POS_NARROW = [30, 10, 110];

// Distance from the cube face at which the face just covers the whole screen
// (fov 75): close enough that no edge shows, far enough to show the logo.
const FOV_FACTOR = 2 * Math.tan(THREE.MathUtils.degToRad(75 / 2));
const openingDistance = (aspect) =>
  (CUBE_SIZE * 0.97) / (FOV_FACTOR * Math.max(aspect, 1));

const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function cameraTarget(progress, aspect, outPos, outLook) {
  const p = clamp01(progress);
  let i = 0;
  while (i < KEYFRAMES.length - 2 && p > KEYFRAMES[i + 1].at) i += 1;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const t = smoothstep(clamp01((p - a.at) / (b.at - a.at)));
  const pick = (k) => {
    if (k.at === 0) return [0, 0, CUBE_SIZE / 2 + openingDistance(aspect)];
    if (k.at === 1 && aspect < 1) return FINAL_POS_NARROW;
    return k.pos;
  };
  outPos.set(...pick(a)).lerp(new THREE.Vector3(...pick(b)), t);
  outLook.set(...a.look).lerp(new THREE.Vector3(...b.look), t);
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
    const k = 1 - Math.exp(-delta * 5);
    camera.position.lerp(targetPos, k);
    look.current.lerp(targetLook, k);
    camera.lookAt(look.current);
  });

  return null;
}

function LogoCube({ progressRef, reducedMotion }) {
  const logo = useTexture("/logo.png");
  useSrgb(logo);
  const ref = useRef();

  useFrame(({ clock }) => {
    const p = progressRef.current;
    const t = reducedMotion ? 0 : clock.elapsedTime;
    // Face-on at the start; the spin fades in as the camera pulls away, and
    // fades out again when scrolling back up, so the logo always lands square.
    const ramp = smoothstep(clamp01((p - 0.03) / 0.27));
    ref.current.rotation.y = ramp * (p * 3 + t * 0.35);
    ref.current.rotation.x = ramp * (p * 1.2 + t * 0.15);
  });

  return (
    <mesh ref={ref}>
      <boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
      <meshBasicMaterial map={logo} />
    </mesh>
  );
}

function Torus({ reducedMotion }) {
  const ref = useRef();
  const speed = reducedMotion ? 0.15 : 1;

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime * speed;
    // The ring stays roughly facing the camera path, so the camera always
    // passes through its hole; it spins and tumbles gently around the cube.
    ref.current.rotation.z += delta * 0.15 * speed;
    ref.current.rotation.x = 0.35 * Math.sin(t * 0.2);
    ref.current.rotation.y = 0.3 * Math.sin(t * 0.13 + 1);
  });

  return (
    <mesh ref={ref}>
      <torusGeometry args={[10, 2.4, 24, 120]} />
      <meshStandardMaterial color="#c9a25c" metalness={0.55} roughness={0.35} />
    </mesh>
  );
}

function Stars() {
  const ref = useRef();
  const positions = useMemo(() => {
    const out = [];
    while (out.length < STAR_COUNT) {
      const [x, y, z] = [0, 0, 0].map(() =>
        THREE.MathUtils.randFloatSpread(160),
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
      <sphereGeometry args={[0.25, 16, 16]} />
      <meshStandardMaterial color="#ffffff" emissive="#555555" />
    </instancedMesh>
  );
}

function Moon({ reducedMotion }) {
  const [moonMap, normalMap] = useTexture(["/moon.jpg", "/normal.jpg"]);
  useSrgb(moonMap);
  const ref = useRef();

  useFrame((_, delta) => {
    const s = reducedMotion ? 0.2 : 1;
    ref.current.rotation.y += delta * 0.06 * s;
    ref.current.rotation.x += delta * 0.01 * s;
  });

  return (
    <mesh ref={ref} position={MOON_POSITION}>
      <sphereGeometry args={[9, 64, 64]} />
      <meshStandardMaterial map={moonMap} normalMap={normalMap} />
    </mesh>
  );
}

function SpaceBackground() {
  const space = useTexture("/space.jpg");
  useSrgb(space);
  return <primitive object={space} attach="background" />;
}

export default function CosmosIntro({ progressRef, reducedMotion }) {
  return (
    <>
      <SpaceBackground />
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={120} />
      <directionalLight position={[30, 20, 40]} intensity={2.2} />

      <CameraRig progressRef={progressRef} />
      <LogoCube progressRef={progressRef} reducedMotion={reducedMotion} />
      <Torus reducedMotion={reducedMotion} />
      <Stars />
      <Moon reducedMotion={reducedMotion} />
    </>
  );
}
