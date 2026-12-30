"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createBubbleMaterial, sphereRaycast } from "./bubbleMaterial";

// One WebGL scene fixed behind the whole page. Every bubble uses the same cheap
// shader (bubbleMaterial.js): no glass refraction pass, no environment map, so it
// stays smooth on phones. The scene follows the page scroll, so bubbles further
// back move slower (real parallax).

const CAMERA_Z = 10;
const FOV = 35;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
// Height of the visible area, in world units, at depth z.
const heightAt = (z) => 2 * (CAMERA_Z - z) * TAN;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const damp = THREE.MathUtils.damp;

// Deterministic random so bubbles do not jump between renders.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Screen pixels to world units on the z = 0 plane.
function usePageToWorld() {
  const size = useThree((s) => s.size);
  const h = heightAt(0);
  const u = h / size.height;
  const vp = { width: (h * size.width) / size.height, height: h };
  return { u, vp, size, toX: (px) => (px - size.width / 2) * u, toY: (py) => -(py - size.height / 2) * u };
}

// Where a section sits on the page (top and height in CSS pixels), measured on
// resize instead of every frame, so the render loop never forces a layout.
function useSectionBox(id) {
  const box = useRef(null);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      box.current = { top: r.top + window.scrollY, height: r.height };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [id]);
  return box;
}

// A bubble that wobbles and jiggles when touched. `register` hands its mesh to the parent.
// Pass `material` to share one between many (no per-bubble jiggle then).
function Bubble({ radius, wobble = 0.05, segments = 48, reduceMotion, interactive = true, register, material: shared, ...props }) {
  const mesh = useRef(null);
  const excite = useRef(0);
  const target = useRef(0);
  const own = useMemo(() => (shared ? null : createBubbleMaterial("page", wobble)), [shared, wobble]);

  useEffect(() => () => own?.dispose(), [own]);

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    if (!shared) {
      const u = m.material.uniforms;
      if (!reduceMotion) u.uTime.value += dt;
      excite.current = damp(excite.current, target.current, 5, dt);
      target.current = damp(target.current, 0, 1.6, dt);
      u.uAmp.value = wobble + excite.current * 0.12;
    }
    m.scale.setScalar(radius * (1 + excite.current * 0.08));
  });

  const poke = (e) => {
    e.stopPropagation();
    target.current = 1;
  };

  return (
    <mesh
      ref={(m) => {
        mesh.current = m;
        // Hit-test the bounding sphere, not every triangle, and skip bubbles that ignore the pointer.
        if (m) m.raycast = interactive ? sphereRaycast : () => {};
        if (register) register(m);
      }}
      scale={radius}
      material={shared || own}
      onPointerOver={interactive ? poke : undefined}
      onPointerDown={interactive ? poke : undefined}
      {...props}
    >
      <sphereGeometry args={[1, segments, segments]} />
    </mesh>
  );
}

// The logo in 3D: one big thought bubble trailing two smaller ones.
// Sits in the hero, and drifts apart as the visitor scrolls away.
const HERO_TRAIL = [
  { r: 1, x: 0, y: 0, z: 0, phase: 0, wobble: 0.045 },
  { r: 0.34, x: -1.32, y: -1.12, z: 0.4, phase: 1.7, wobble: 0.06 },
  { r: 0.17, x: -1.86, y: -1.72, z: 0.7, phase: 3.1, wobble: 0.07 },
];

function HeroCluster({ isMobile, reduceMotion }) {
  const group = useRef(null);
  const parts = useRef([]);
  const { vp, size, toX, toY } = usePageToWorld();

  const R = isMobile ? vp.width * 0.19 : Math.min(vp.width * 0.1, vp.height * 0.19);
  const anchor = isMobile ? { x: toX(size.width * 0.68), y: toY(size.height * 0.25) } : { x: toX(size.width * 0.79), y: toY(size.height * 0.3) };

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const away = clamp01(window.scrollY / size.height); // 0 at the top, 1 after one screen
    parts.current.forEach((m, i) => {
      if (!m) return;
      const b = HERO_TRAIL[i];
      const bob = reduceMotion ? 0 : Math.sin(t * 0.8 + b.phase) * 0.06 * R;
      const sway = reduceMotion ? 0 : Math.cos(t * 0.5 + b.phase) * 0.04 * R;
      // Scrolling away: the trail spreads out and floats toward the viewer.
      const spread = 1 + away * (0.35 + i * 0.25);
      m.position.x = damp(m.position.x, b.x * R * spread + sway, 3, dt);
      m.position.y = damp(m.position.y, b.y * R * spread + bob + away * R * 0.4 * i, 3, dt);
      m.position.z = damp(m.position.z, b.z * R + away * R * (0.6 + i * 0.9), 3, dt);
    });
    if (group.current && !reduceMotion) group.current.rotation.z = Math.sin(t * 0.3) * 0.03;
  });

  return (
    <group
      ref={group}
      position={[anchor.x, anchor.y, 0]}
    >
      {HERO_TRAIL.map((b, i) => (
        <Bubble
          key={i}
          radius={b.r * R}
          wobble={b.wobble}
          segments={i === 0 ? 64 : 40}
          reduceMotion={reduceMotion}
          position={[b.x * R, b.y * R, b.z * R]}
          register={(m) => (parts.current[i] = m)}
        />
      ))}
    </group>
  );
}

// Bubbles that fly in from deep behind the page to fixed spots in a section.
// Spot x/y are fractions of the section's width and height; r is relative to `scale`.
function SectionBubbles({ id, spots, scale, reduceMotion }) {
  const parts = useRef([]);
  const box = useSectionBox(id);
  const { u, vp, size } = usePageToWorld();
  const R = scale * vp.width;

  useFrame((state, dt) => {
    const b = box.current;
    if (!b) return;
    const t = state.clock.elapsedTime;
    const top = b.top - window.scrollY; // section top on screen, in pixels
    // 0 when the section's top meets the bottom of the screen, 1 when it is mostly in view.
    const p = reduceMotion ? 1 : easeOutCubic(clamp01((size.height - top) / (size.height * 0.85)));
    parts.current.forEach((m, i) => {
      if (!m) return;
      const s = spots[i];
      // The page group already moves with scroll, so place bubbles in page coordinates.
      const tx = (s.x * size.width - size.width / 2) * u;
      const ty = -(b.top + s.y * b.height - size.height / 2) * u;
      const bob = reduceMotion ? 0 : Math.sin(t * 0.9 + i * 1.3) * 0.12 * R;
      m.position.x = damp(m.position.x, tx + s.from[0] * vp.width * 0.5 * (1 - p), 6, dt);
      m.position.y = damp(m.position.y, ty + s.from[1] * vp.height * 0.5 * (1 - p) + bob, 6, dt);
      m.position.z = damp(m.position.z, -14 * (1 - p), 6, dt);
    });
  });

  return spots.map((s, i) => (
    <Bubble
      key={i}
      radius={s.r * R}
      wobble={0.055}
      reduceMotion={reduceMotion}
      position={[0, -1000, -14]}
      register={(m) => (parts.current[i] = m)}
    />
  ));
}

// Spots keep a margin from the screen edges (x between about 0.2 and 0.8).
const LEGACY_SPOTS = [
  { x: 0.2, y: 0.22, r: 1.1, from: [-1.6, 1.2] },
  { x: 0.8, y: 0.2, r: 1.3, from: [1.8, 1.4] },
  { x: 0.22, y: 0.8, r: 0.8, from: [-1.4, -1.6] },
  { x: 0.78, y: 0.82, r: 1, from: [1.5, -1.5] },
];
const LEGACY_SPOTS_MOBILE = [
  { x: 0.24, y: 0.24, r: 0.9, from: [-1.6, 1.2] },
  { x: 0.76, y: 0.2, r: 1.05, from: [1.8, 1.4] },
  { x: 0.26, y: 0.78, r: 0.7, from: [-1.4, -1.6] },
  { x: 0.74, y: 0.8, r: 0.85, from: [1.5, -1.5] },
];
// Contact: a big bubble rising beside "Let's talk." with a small one trailing, like the logo.
const CONTACT_SPOTS = [
  { x: 0.78, y: 0.58, r: 1.5, from: [1.2, -1.4] },
  { x: 0.64, y: 0.78, r: 0.45, from: [0.8, -1.6] },
];
const CONTACT_SPOTS_MOBILE = [
  { x: 0.76, y: 0.42, r: 0.9, from: [1.2, -1.4] },
  { x: 0.6, y: 0.5, r: 0.3, from: [0.8, -1.6] },
];

// Small bubbles that keep rising slowly at different depths, wrapping around off
// screen. They share one material. Scrolling moves them by the same world distance
// as the page, which on screen is slower the further back they are.
function AmbientBubbles({ count, reduceMotion }) {
  const parts = useRef([]);
  const size = useThree((s) => s.size);
  const material = useMemo(() => createBubbleMaterial("page", 0.03), []);
  useEffect(() => () => material.dispose(), [material]);

  const bubbles = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: count }, (_, i) => ({
      z: -5 - rand() * 10,
      // Kept toward the left and right edges, so they never sit behind text.
      x: (i % 2 ? 1 : -1) * (0.5 + rand() * 0.32),
      y: rand(),
      r: 0.07 + rand() * 0.22,
      speed: 0.01 + rand() * 0.018,
      phase: rand() * Math.PI * 2,
    }));
  }, [count]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const first = parts.current[0];
    if (first && !reduceMotion) first.material.uniforms.uTime.value += dt;
    const scrollUnits = window.scrollY * (heightAt(0) / size.height);
    const aspect = size.width / size.height;
    bubbles.forEach((b, i) => {
      const m = parts.current[i];
      if (!m) return;
      const h = heightAt(b.z);
      const band = h + 2;
      let y = b.y * band + (reduceMotion ? 0 : t * b.speed * band) + scrollUnits;
      y = (((y % band) + band) % band) - band / 2;
      const drift = reduceMotion ? 0 : Math.sin(t * 0.4 + b.phase) * 0.25;
      m.position.set(b.x * (h * aspect) * 0.5 + drift, y, b.z);
    });
  });

  return bubbles.map((b, i) => (
    <Bubble
      key={i}
      radius={b.r}
      segments={24}
      material={material}
      interactive={false}
      reduceMotion={reduceMotion}
      register={(m) => (parts.current[i] = m)}
    />
  ));
}

// Moves everything with the page scroll, and leans the camera toward the pointer.
function Rig({ children, isTouch, reduceMotion }) {
  const page = useRef(null);
  const { u } = usePageToWorld();

  useFrame((state, dt) => {
    if (page.current) page.current.position.y = window.scrollY * u;
    if (reduceMotion) return;
    const t = state.clock.elapsedTime;
    // Touch screens have no hover, so the camera drifts by itself instead.
    const px = isTouch ? Math.sin(t * 0.25) * 0.5 : state.pointer.x;
    const py = isTouch ? Math.cos(t * 0.2) * 0.4 : state.pointer.y;
    state.camera.position.x = damp(state.camera.position.x, px * 0.45, 2.5, dt);
    state.camera.position.y = damp(state.camera.position.y, py * 0.3, 2.5, dt);
  });

  return <group ref={page}>{children}</group>;
}

export default function BubbleWorld({ isMobile, isTouch, reduceMotion, active }) {
  const [ready, setReady] = useState(false);

  return (
    <div
      className='absolute inset-0 transition-opacity duration-1000 ease-out'
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={reduceMotion ? "demand" : active ? "always" : "never"}
        camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" }}
        eventSource={document.body}
        eventPrefix='client'
        onCreated={() => requestAnimationFrame(() => setReady(true))}
      >
        <color
          attach='background'
          args={["#ffffff"]}
        />
        <Rig
          isTouch={isTouch}
          reduceMotion={reduceMotion}
        >
          <HeroCluster
            isMobile={isMobile}
            reduceMotion={reduceMotion}
          />
          <SectionBubbles
            id='legacy'
            spots={isMobile ? LEGACY_SPOTS_MOBILE : LEGACY_SPOTS}
            scale={isMobile ? 0.11 : 0.06}
            reduceMotion={reduceMotion}
          />
          <SectionBubbles
            id='contact'
            spots={isMobile ? CONTACT_SPOTS_MOBILE : CONTACT_SPOTS}
            scale={isMobile ? 0.11 : 0.06}
            reduceMotion={reduceMotion}
          />
        </Rig>
        <AmbientBubbles
          count={isMobile ? 5 : 8}
          reduceMotion={reduceMotion}
        />
      </Canvas>
    </div>
  );
}
