import { useFrame } from "@react-three/fiber";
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
  PLANET_POSITION,
  PLANET_RADIUS,
  PLANET_SOIL_COLOR,
  PLANET_SPIN_SPEED,
  ROSE_COLOR,
  ROSE_HEIGHT,
} from "./cosmosConfig";

// A small grassy planet with one rose, built from code (no image assets).

const UP = new THREE.Vector3(0, 1, 0);

// Phones and slower machines get fewer grass blades.
function grassCountForDevice() {
  if (typeof window === "undefined") return GRASS_COUNT_LOW;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const fewCores = (navigator.hardwareConcurrency || 8) <= 4;
  return coarse || small || fewCores ? GRASS_COUNT_LOW : GRASS_COUNT;
}

// The rose stands on the planet's upper edge, facing the end of the camera
// path and leaning toward the torus, so it is in view in the final frame.
function roseAxis() {
  const end = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1].pos;
  const toCamera = new THREE.Vector3(...end)
    .sub(new THREE.Vector3(...PLANET_POSITION))
    .normalize();
  // Lean toward the torus too, so the rose stands on the planet's upper-right
  // edge, against space, rather than at the very top of the screen.
  const toTorus = new THREE.Vector3(...PLANET_POSITION).negate().normalize();
  return new THREE.Vector3()
    .copy(UP)
    .addScaledVector(toTorus, 0.9)
    .addScaledVector(toCamera, 0.5)
    .normalize();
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
    for (let i = 0; i < count; i += 1) {
      // Uniform random point on the sphere.
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      n.set(r * Math.cos(a), u, r * Math.sin(a));
      p.copy(n).multiplyScalar(PLANET_RADIUS * 0.995);
      q.setFromUnitVectors(UP, n);
      qYaw.setFromAxisAngle(UP, Math.random() * Math.PI * 2);
      e.set((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7);
      qTilt.setFromEuler(e);
      q.multiply(qYaw).multiply(qTilt);
      const h = hMin + Math.random() * (hMax - hMin);
      s.set(0.18 + Math.random() * 0.14, h, 1);
      ref.current.setMatrixAt(i, m.compose(p, q, s));
      // Slight per-blade colour variation (brightness and hue).
      tint.setHSL(0.3 + (Math.random() - 0.5) * 0.06, 0.5, 0.5);
      tint.multiplyScalar(1.4 + (Math.random() - 0.5) * 0.5);
      ref.current.setColorAt(i, tint);
    }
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

// A stylised rose: curved stem, two leaves and a bloom of layered petals.
// Built standing on y = 0, ROSE_HEIGHT tall.
function Rose() {
  const parts = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12, 0.3, 0.04),
      new THREE.Vector3(-0.06, 0.6, 0),
      new THREE.Vector3(0.03, 0.86, 0),
    ]);
    const stem = new THREE.TubeGeometry(curve, 24, 0.018, 8, false);
    const petals = [];
    const layers = [
      { n: 3, tilt: 0.15, y: 0.93, s: 1.2 },
      { n: 5, tilt: 0.45, y: 0.9, s: 1.5 },
      { n: 6, tilt: 0.85, y: 0.88, s: 1.8 },
    ];
    layers.forEach((l, li) => {
      for (let i = 0; i < l.n; i += 1) {
        petals.push({
          key: `${li}-${i}`,
          y: l.y,
          yaw: (i / l.n) * Math.PI * 2 + li * 0.6,
          tilt: l.tilt,
          s: l.s,
        });
      }
    });
    return { stem, petals };
  }, []);

  const roseColor = useMemo(() => new THREE.Color(ROSE_COLOR), []);
  const innerColor = useMemo(
    () => new THREE.Color(ROSE_COLOR).multiplyScalar(0.6),
    [],
  );

  return (
    <group scale={ROSE_HEIGHT}>
      <mesh geometry={parts.stem}>
        <meshStandardMaterial color="#2f6b1c" roughness={0.8} />
      </mesh>
      {[
        { y: 0.32, yaw: 0.4, side: 1 },
        { y: 0.52, yaw: 2.6, side: -1 },
      ].map((l) => (
        <group key={l.y} position={[0, l.y, 0]} rotation={[0, l.yaw, 0]}>
          <mesh
            position={[0.07, 0.02, 0]}
            rotation={[0, 0, l.side * 0.5]}
            scale={[0.08, 0.012, 0.035]}
          >
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#3d7d22" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.03, 0.91, 0]} scale={0.07}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={innerColor} roughness={0.6} />
      </mesh>
      {parts.petals.map((p) => (
        <group key={p.key} position={[0.03, p.y, 0]} rotation={[0, p.yaw, 0]}>
          <mesh
            rotation={[p.tilt, 0, 0]}
            position={[0, 0.02, 0.025 * p.s]}
            scale={[0.045 * p.s, 0.06 * p.s, 0.024]}
          >
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color={roseColor}
              roughness={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function GrassPlanet({ motion }) {
  const spin = useRef();
  const count = useMemo(grassCountForDevice, []);
  // Align the planet's local "up" with the rose axis, then spin around it,
  // so the rose always stays on top, in view.
  const align = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(UP, roseAxis()),
    [],
  );

  useFrame((_, delta) => {
    spin.current.rotation.y +=
      PLANET_SPIN_SPEED * Math.min(delta, 0.1) * motion;
  });

  return (
    <group position={PLANET_POSITION} quaternion={align}>
      <group ref={spin}>
        <mesh>
          <sphereGeometry args={[PLANET_RADIUS, 64, 48]} />
          <meshStandardMaterial color={PLANET_SOIL_COLOR} roughness={1} />
        </mesh>
        <Grass count={count} motion={motion} />
        <group position={[0, PLANET_RADIUS * 0.99, 0]}>
          <Rose />
        </group>
      </group>
    </group>
  );
}
