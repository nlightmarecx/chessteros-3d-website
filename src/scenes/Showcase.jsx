import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SHOWCASE_ITEMS, SHOWCASE_SCALE } from "./cosmosConfig";

// Objects shown beside the mid-journey texts. Each one floats a fixed
// distance in front of the camera, on the right of the screen (below the
// text on phones), fades in and out with the scroll and turns slowly.

const DISTANCE = 6; // in front of the camera
const FADE = 0.035; // scroll fraction used to fade in and out

const smooth01 = (t) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

// 0 → 1 → 0 across the item's scroll window.
function visibility(p, from, to) {
  return Math.min(smooth01((p - from) / FADE), smooth01((to - p) / FADE));
}

// ---- Placeholders ------------------------------------------------------------

// A chess pawn turned on a lathe.
function ChessPiece() {
  const geometry = useMemo(() => {
    const pts = [
      [0, 0],
      [0.62, 0],
      [0.62, 0.12],
      [0.5, 0.2],
      [0.5, 0.28],
      [0.36, 0.36],
      [0.24, 0.62],
      [0.2, 0.98],
      [0.38, 1.04],
      [0.38, 1.12],
      [0.2, 1.16],
      [0.24, 1.22],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    // Round head.
    for (let i = 0; i <= 14; i += 1) {
      const a = -Math.PI / 2 + (i / 14) * Math.PI;
      pts.push(new THREE.Vector2(0.34 * Math.cos(a), 1.5 + 0.34 * Math.sin(a)));
    }
    const g = new THREE.LatheGeometry(pts, 48);
    g.translate(0, -0.9, 0);
    return g;
  }, []);
  return (
    <mesh geometry={geometry} scale={1.5}>
      <meshStandardMaterial color="#f1ead8" roughness={0.35} metalness={0.05} />
    </mesh>
  );
}

// A two-part silicone mold in its frame: two halves that slowly open and
// close, with registration keys and a pour hole.
function MoldBox() {
  const top = useRef();
  const bottom = useRef();
  useFrame(({ clock }) => {
    const gap = 0.12 + 0.12 * (1 + Math.sin(clock.elapsedTime * 1.2)) * 0.5;
    top.current.position.y = 0.42 + gap;
    bottom.current.position.y = -0.42 - gap;
  });
  const silicone = (
    <meshStandardMaterial color="#5ad1e6" roughness={0.55} metalness={0} />
  );
  const frame = (
    <meshStandardMaterial color="#2b3445" roughness={0.7} metalness={0.1} />
  );
  return (
    <group scale={1.1}>
      <group ref={top}>
        <mesh>
          <boxGeometry args={[1.6, 0.8, 1.2]} />
          {silicone}
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[1.72, 0.84, 1.32]} />
          <meshStandardMaterial
            color="#2b3445"
            roughness={0.7}
            transparent
            opacity={0.35}
          />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 24]} />
          {frame}
        </mesh>
      </group>
      <group ref={bottom}>
        <mesh>
          <boxGeometry args={[1.6, 0.8, 1.2]} />
          {silicone}
        </mesh>
        {[
          [-0.55, 0.4, -0.35],
          [0.55, 0.4, 0.35],
        ].map((p) => (
          <mesh key={p.join()} position={p}>
            <sphereGeometry args={[0.1, 16, 12]} />
            {frame}
          </mesh>
        ))}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[1.72, 0.84, 1.32]} />
          <meshStandardMaterial
            color="#2b3445"
            roughness={0.7}
            transparent
            opacity={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}

// ---- Files from public/ ------------------------------------------------------

function GlbModel({ url }) {
  const { scene } = useGLTF(url, true); // true: Draco-compressed files work too
  const fitted = useMemo(() => {
    const clone = scene.clone(true);
    // Centre it and scale it to about 2 units tall.
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    clone.position.sub(centre);
    const s = 2 / Math.max(size.x, size.y, size.z || 1);
    const holder = new THREE.Group();
    holder.add(clone);
    holder.scale.setScalar(s);
    return holder;
  }, [scene]);
  return <primitive object={fitted} />;
}

function ImagePlane({ url }) {
  const tex = useTexture(url);
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
  }, [tex]);
  const aspect = tex.image ? tex.image.width / tex.image.height : 1;
  const h = 2.4;
  return (
    <mesh>
      <planeGeometry args={[h * aspect, h]} />
      <meshBasicMaterial
        map={tex}
        transparent
        alphaTest={0.05}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function ItemObject({ item }) {
  const base = import.meta.env.BASE_URL;
  if (item.source && /\.(glb|gltf)$/i.test(item.source)) {
    return <GlbModel url={base + item.source} />;
  }
  if (item.source) return <ImagePlane url={base + item.source} />;
  return item.placeholder === "mold" ? <MoldBox /> : <ChessPiece />;
}

function ShowcaseItem({ item, smoothRef, motion }) {
  const holder = useRef();
  const spinner = useRef();
  const { camera, size } = useThree();
  const right = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const isImage = item.source && !/\.(glb|gltf)$/i.test(item.source);

  useFrame((_, delta) => {
    const v = visibility(smoothRef.current, item.from, item.to);
    holder.current.visible = v > 0.001;
    if (!holder.current.visible) return;
    // Place it in front of the camera: right of centre on landscape screens,
    // lower centre on portrait (phones), where the text sits above it.
    const aspect = size.width / size.height;
    const halfH = DISTANCE * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const halfW = halfH * aspect;
    camera.matrixWorld.extractBasis(right, up, forward);
    const x = aspect >= 1 ? halfW * 0.48 : 0;
    const y = aspect >= 1 ? -halfH * 0.05 : -halfH * 0.32;
    holder.current.position
      .copy(camera.position)
      .addScaledVector(forward, -DISTANCE)
      .addScaledVector(right, x)
      .addScaledVector(up, y);
    holder.current.quaternion.copy(camera.quaternion);
    const s = SHOWCASE_SCALE * (aspect >= 1 ? 1 : 0.8) * (0.6 + 0.4 * v);
    holder.current.scale.setScalar(s * v);
    // Pictures stay facing the camera; 3D objects turn slowly.
    if (!isImage) {
      spinner.current.rotation.y += Math.min(delta, 0.1) * 0.6 * motion;
    }
  });

  return (
    <group ref={holder} visible={false}>
      <pointLight position={[2, 2, 3]} intensity={12} distance={12} />
      <group ref={spinner} rotation={[0.25, 0, 0]}>
        <Suspense fallback={null}>
          <ItemObject item={item} />
        </Suspense>
      </group>
    </group>
  );
}

export default function Showcase({ smoothRef, motion }) {
  return SHOWCASE_ITEMS.map((item) => (
    <ShowcaseItem
      key={item.title}
      item={item}
      smoothRef={smoothRef}
      motion={motion}
    />
  ));
}
