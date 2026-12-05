import { useFrame } from "@react-three/fiber";
import { Billboard, useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  CAMERA_KEYFRAMES,
  GRASS_COLOR_ROOT,
  GRASS_COLOR_TIP,
  GRASS_COUNT,
  GRASS_COUNT_LOW,
  GRASS_HEIGHT,
  GRASS_WIND,
  GRASS_BALD_AMOUNT,
  GRASS_DENSITY_VARIATION,
  GRASS_PATCH_SCALE,
  PLANET_BUMPINESS,
  PLANET_CRATERS,
  PLANET_POSITION,
  PLANET_RADIUS,
  PLANET_SOIL_COLOR,
  PLANET_SPIN_SPEED,
  PRINCE_IMAGE,
  PRINCE_OFFSET,
  PRINCE_SCALE,
  ROSE_COLOR,
  ROSE_SCALE,
} from "./cosmosConfig";
import { fbm3, seededRandom } from "./noise";

// A small grassy planet with one rose, built from code
// (no image assets).

const UP = new THREE.Vector3(0, 1, 0);

// Phones and slower machines get fewer grass blades.
function isLowPowerDevice() {
  if (typeof window === "undefined") return true;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const fewCores = (navigator.hardwareConcurrency || 8) <= 4;
  return coarse || small || fewCores;
}

// The rose stands on top of the planet, tilted toward the end of the camera
// path, so it faces the viewer in the final frame.
function roseAxis() {
  const end = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1].pos;
  const toCamera = new THREE.Vector3(...end)
    .sub(new THREE.Vector3(...PLANET_POSITION))
    .normalize();
  return new THREE.Vector3()
    .copy(UP)
    .addScaledVector(toCamera, 0.75)
    .normalize();
}

// ---- Planet shape -------------------------------------------------------------
// A lumpy, moon-like surface: noise bumps plus a few craters. Around the top
// (where the rose and the prince stand, on the spin axis) it stays smooth.
const LAWN_ANGLE = 0.38; // radians around the top kept smooth and grassy

const craters = (() => {
  const rnd = seededRandom(7);
  const list = [];
  while (list.length < PLANET_CRATERS) {
    const u = rnd() * 2 - 1;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const c = new THREE.Vector3(r * Math.cos(a), u, r * Math.sin(a));
    if (c.angleTo(UP) < LAWN_ANGLE * 1.8) continue; // none near the top
    list.push({ c, size: 0.18 + rnd() * 0.22, depth: 0.03 + rnd() * 0.035 });
  }
  return list;
})();

const smooth01 = (t) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

// How much of the bumpiness applies at a direction (0 at the top lawn).
const awayFromTop = (n) => smooth01((n.angleTo(UP) - LAWN_ANGLE) / 0.35);

// Distance from the centre to the surface in direction n (a unit vector).
function surfaceRadius(n) {
  const k = awayFromTop(n);
  if (k === 0) return PLANET_RADIUS;
  const bumps = (fbm3(n.x * 1.6 + 5, n.y * 1.6, n.z * 1.6, 4, 3) - 0.5) * 2;
  let crater = 0;
  for (const { c, size, depth } of craters) {
    const d = n.angleTo(c) / size;
    if (d < 1.25) {
      // Bowl inside, a small raised rim around it.
      crater +=
        d < 1 ? -depth * (1 - d * d) : depth * 0.35 * (1 - (d - 1) / 0.25);
    }
  }
  return PLANET_RADIUS * (1 + k * (PLANET_BUMPINESS * bumps + crater));
}

// Grass density in [0, 1] at a direction: patches, with bald spots away from
// the top.
function grassDensity(n) {
  const patches = fbm3(
    n.x * GRASS_PATCH_SCALE,
    n.y * GRASS_PATCH_SCALE + 11,
    n.z * GRASS_PATCH_SCALE,
    3,
    9,
  );
  const varied =
    1 - GRASS_DENSITY_VARIATION + GRASS_DENSITY_VARIATION * patches * 1.6;
  const bald = patches < GRASS_BALD_AMOUNT && awayFromTop(n) > 0.5;
  return bald ? 0 : Math.min(1, varied);
}

function planetGeometry() {
  const g = new THREE.SphereGeometry(PLANET_RADIUS, 160, 120);
  const pos = g.attributes.position;
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    n.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    const r = surfaceRadius(n);
    pos.setXYZ(i, n.x * r, n.y * r, n.z * r);
  }
  g.computeVertexNormals();
  return g;
}

// One grass blade: a thin tapered strip from y = 0 (root) to y = 1 (tip),
// with vertex colours from root to tip.
function bladeGeometry() {
  const levels = [0, 0.3, 0.6, 0.85];
  const pos = [];
  const col = [];
  const root = new THREE.Color(GRASS_COLOR_ROOT);
  const tip = new THREE.Color(GRASS_COLOR_TIP);
  const c = new THREE.Color();
  for (const y of levels) {
    const w = 0.5 * (1 - y);
    pos.push(-w, y, 0, w, y, 0);
    c.copy(root).lerp(tip, y);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
  }
  pos.push(0, 1, 0);
  col.push(tip.r, tip.g, tip.b);
  const index = [];
  for (let i = 0; i < levels.length - 1; i += 1) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (levels.length - 1) * 2;
  index.push(last, last + 1, levels.length * 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function Grass({ count, motion }) {
  const ref = useRef();
  const geometry = useMemo(bladeGeometry, []);
  const material = useMemo(() => {
    const m = new THREE.MeshLambertMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uWind = { value: GRASS_WIND };
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uTime;\nuniform float uWind;",
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          // Wind: sway grows toward the tip; each blade has its own phase.
          vec3 ip = vec3(instanceMatrix[3]);
          float h = position.y * position.y;
          float sway = sin(uTime * 1.6 + ip.x * 0.15 + ip.z * 0.15) * 0.22
                     + sin(uTime * 2.7 + ip.y * 0.2) * 0.07;
          transformed.x += sway * h * uWind;
          transformed.z += sway * 0.5 * h * uWind;`,
        );
      m.userData.shader = shader;
    };
    return m;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const qYaw = new THREE.Quaternion();
    const qTilt = new THREE.Quaternion();
    const n = new THREE.Vector3();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const e = new THREE.Euler();
    const tint = new THREE.Color();
    const [hMin, hMax] = GRASS_HEIGHT;
    let placed = 0;
    for (let tries = 0; placed < count && tries < count * 6; tries += 1) {
      // Random point on the sphere, kept with a chance equal to the local
      // grass density (so patches are denser or sparser, with bald spots).
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      n.set(r * Math.cos(a), u, r * Math.sin(a));
      const density = grassDensity(n);
      if (Math.random() > density) continue;
      const i = placed;
      placed += 1;
      p.copy(n).multiplyScalar(surfaceRadius(n) - 0.05);
      q.setFromUnitVectors(UP, n);
      qYaw.setFromAxisAngle(UP, Math.random() * Math.PI * 2);
      e.set((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7);
      qTilt.setFromEuler(e);
      q.multiply(qYaw).multiply(qTilt);
      // Taller in dense patches, shorter at the thin edges.
      const h = (hMin + Math.random() * (hMax - hMin)) * (0.55 + 0.6 * density);
      s.set(0.18 + Math.random() * 0.14, h, 1);
      ref.current.setMatrixAt(i, m.compose(p, q, s));
      // Slight per-blade colour variation (brightness and hue).
      tint.setHSL(0.3 + (Math.random() - 0.5) * 0.06, 0.5, 0.5);
      tint.multiplyScalar(1.4 + (Math.random() - 0.5) * 0.5);
      ref.current.setColorAt(i, tint);
    }
    ref.current.count = placed;
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame(({ clock }) => {
    const shader = material.userData.shader;
    if (shader) shader.uniforms.uTime.value = clock.elapsedTime * motion;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}

// A stylised rose: curved stem, two leaves and a full bloom of layered
// petals. Built standing on y = 0, about 1 unit tall (scaled by ROSE_SCALE).
function Rose() {
  const parts = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.05, 0.3, 0.02),
      new THREE.Vector3(-0.03, 0.55, 0),
      new THREE.Vector3(0, 0.78, 0),
    ]);
    const stem = new THREE.TubeGeometry(curve, 24, 0.016, 8, false);
    const petals = [];
    const layers = [
      { n: 4, tilt: 0.1, y: 0.86, s: 0.9 },
      { n: 6, tilt: 0.35, y: 0.845, s: 1.25 },
      { n: 7, tilt: 0.65, y: 0.83, s: 1.6 },
      { n: 8, tilt: 0.95, y: 0.815, s: 1.95 },
      { n: 9, tilt: 1.25, y: 0.8, s: 2.2 },
    ];
    const base = new THREE.Color(ROSE_COLOR);
    layers.forEach((l, li) => {
      for (let i = 0; i < l.n; i += 1) {
        petals.push({
          key: `${li}-${i}`,
          y: l.y,
          yaw: (i / l.n) * Math.PI * 2 + li * 0.7,
          tilt: l.tilt,
          s: l.s,
          // Inner petals a little darker, outer ones brighter.
          color: base.clone().multiplyScalar(0.75 + li * 0.07),
        });
      }
    });
    return { stem, petals, core: base.clone().multiplyScalar(0.55) };
  }, []);

  return (
    <group scale={ROSE_SCALE}>
      <mesh geometry={parts.stem}>
        <meshStandardMaterial color="#3f8f2a" roughness={0.7} />
      </mesh>
      {[
        { y: 0.3, yaw: 0.5, side: 1 },
        { y: 0.46, yaw: 3.4, side: -1 },
      ].map((l) => (
        <group key={l.y} position={[0, l.y, 0]} rotation={[0, l.yaw, 0]}>
          <mesh
            position={[0.08, 0.025, 0]}
            rotation={[0, 0, l.side * 0.45]}
            scale={[0.09, 0.012, 0.04]}
          >
            <sphereGeometry args={[1, 14, 8]} />
            <meshStandardMaterial color="#6cc04a" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.86, 0]} scale={[0.06, 0.07, 0.06]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={parts.core} roughness={0.6} />
      </mesh>
      {parts.petals.map((p) => (
        <group key={p.key} position={[0, p.y, 0]} rotation={[0, p.yaw, 0]}>
          <mesh
            rotation={[p.tilt, 0, 0]}
            position={[0, 0.025, 0.022 * p.s]}
            scale={[0.04 * p.s, 0.055 * p.s, 0.02]}
          >
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color={p.color}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// The Little Prince as a picture that always faces the camera, standing on
// the ground (his feet at the bottom edge of the image).
function Prince({ position }) {
  const tex = useTexture(PRINCE_IMAGE);
  const aspect = tex.image ? tex.image.width / tex.image.height : 0.55;
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
  }, [tex]);
  return (
    <Billboard position={position} lockX lockZ>
      <mesh position={[0, PRINCE_SCALE / 2, 0]}>
        <planeGeometry args={[PRINCE_SCALE * aspect, PRINCE_SCALE]} />
        <meshBasicMaterial
          map={tex}
          transparent
          alphaTest={0.08}
          toneMapped={false}
        />
      </mesh>
    </Billboard>
  );
}

export default function GrassPlanet({ motion }) {
  const spin = useRef();
  const lowPower = useMemo(isLowPowerDevice, []);
  const count = lowPower ? GRASS_COUNT_LOW : GRASS_COUNT;
  // Align the planet's local "up" with the rose axis. The planet spins around
  // that axis; the rose stays put on top, facing the viewer.
  const align = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(UP, roseAxis()),
    [],
  );
  const geometry = useMemo(planetGeometry, []);
  // The prince stands beside the rose, a little to one side as seen from the
  // end of the camera path, still on the smooth lawn around the top.
  const princePosition = useMemo(() => {
    const end = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1].pos;
    const view = new THREE.Vector3(...end)
      .sub(new THREE.Vector3(...PLANET_POSITION))
      .applyQuaternion(align.clone().invert())
      .normalize();
    const side = new THREE.Vector3().crossVectors(UP, view).normalize();
    const n = UP.clone()
      .addScaledVector(side, Math.tan(PRINCE_OFFSET))
      .normalize();
    return n.multiplyScalar(surfaceRadius(n) - 0.1).toArray();
  }, [align]);

  useFrame((_, delta) => {
    spin.current.rotation.y +=
      PLANET_SPIN_SPEED * Math.min(delta, 0.1) * motion;
  });

  return (
    <group position={PLANET_POSITION} quaternion={align}>
      <group ref={spin}>
        <mesh geometry={geometry}>
          <meshStandardMaterial color={PLANET_SOIL_COLOR} roughness={1} />
        </mesh>
        <Grass count={count} motion={motion} />
      </group>
      <group position={[0, PLANET_RADIUS * 0.995, 0]}>
        <Rose />
      </group>
      <Prince position={princePosition} />
    </group>
  );
}
