import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  DONUT_DOUGH_COLOR,
  ICING_COLOR,
  SPRINKLE_COLORS,
  SPRINKLE_COUNT,
  TORUS_METALNESS,
  TORUS_RADIUS,
  TORUS_ROUGHNESS,
  TORUS_SPIN_SPEED,
  TORUS_TUBE,
} from "./cosmosConfig";

// The big ring as a donut: baked dough, pink icing on the top half with a
// wavy dripping edge, and sprinkles. Built from code, no image assets.
// The donut lies in the XY plane; its "top" faces +Z.

// Where the icing stops, as a fraction of the tube radius below the top, for
// a given angle around the ring: a wavy edge with a few longer drips.
function icingEdge(theta) {
  const wave = 0.12 * Math.sin(theta * 9) + 0.06 * Math.sin(theta * 23 + 1.3);
  const drip = Math.max(0, Math.sin(theta * 5 + 0.7)) ** 12 * 0.45;
  return -0.12 + wave - drip;
}

// Height of a point above the donut's mid-plane, relative to the tube
// radius (-1 at the bottom of the tube, +1 at the top).
function tubeHeight(x, y, z, tube) {
  return z / tube;
}

// A slightly bigger torus with only the triangles above the icing edge kept.
function icingGeometry() {
  const g = new THREE.TorusGeometry(TORUS_RADIUS, TORUS_TUBE * 1.045, 48, 192);
  const pos = g.attributes.position;
  const index = g.index.array;
  const keep = [];
  const covered = (i) => {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    return tubeHeight(x, y, z, TORUS_TUBE) > icingEdge(Math.atan2(y, x));
  };
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    if (covered(a) && covered(b) && covered(c)) keep.push(a, b, c);
  }
  g.setIndex(keep);
  return g;
}

function Sprinkles() {
  const ref = useRef();
  const geometry = useMemo(
    () =>
      new THREE.CapsuleGeometry(TORUS_TUBE * 0.035, TORUS_TUBE * 0.16, 2, 6),
    [],
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const qSpin = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    const up = new THREE.Vector3(0, 1, 0);
    const colors = SPRINKLE_COLORS.map((c) => new THREE.Color(c));
    for (let i = 0; i < SPRINKLE_COUNT; i += 1) {
      // A random spot on the iced top: around the ring (theta) and over the
      // top of the tube (phi, kept away from the icing edge).
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.75;
      dir.set(Math.cos(theta), Math.sin(theta), 0);
      // Surface normal: from the tube's centre line, tilted by phi.
      n.copy(dir)
        .multiplyScalar(Math.sin(phi))
        .add(new THREE.Vector3(0, 0, Math.cos(phi)));
      p.copy(dir)
        .multiplyScalar(TORUS_RADIUS)
        .addScaledVector(n, TORUS_TUBE * 1.07);
      // Lie flat on the icing, pointing in a random direction.
      q.setFromUnitVectors(
        up,
        new THREE.Vector3().crossVectors(n, dir).normalize(),
      );
      qSpin.setFromAxisAngle(n, Math.random() * Math.PI * 2);
      q.premultiply(qSpin);
      ref.current.setMatrixAt(i, m.compose(p, q, one));
      ref.current.setColorAt(i, colors[i % colors.length]);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, SPRINKLE_COUNT]}>
      <meshStandardMaterial roughness={0.45} />
    </instancedMesh>
  );
}

export default function Donut({ motion }) {
  const ref = useRef();
  const icing = useMemo(icingGeometry, []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1) * motion; // frame-rate independent
    ref.current.rotation.x += TORUS_SPIN_SPEED.x * d;
    ref.current.rotation.y += TORUS_SPIN_SPEED.y * d;
    ref.current.rotation.z += TORUS_SPIN_SPEED.z * d;
  });

  return (
    <group ref={ref}>
      <mesh>
        <torusGeometry args={[TORUS_RADIUS, TORUS_TUBE, 32, 128]} />
        <meshStandardMaterial
          color={DONUT_DOUGH_COLOR}
          roughness={TORUS_ROUGHNESS}
          metalness={TORUS_METALNESS}
        />
      </mesh>
      <mesh geometry={icing}>
        <meshStandardMaterial
          color={ICING_COLOR}
          roughness={0.35}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Sprinkles />
    </group>
  );
}
