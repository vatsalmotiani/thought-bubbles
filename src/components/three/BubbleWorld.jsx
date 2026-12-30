"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

// One WebGL scene fixed behind the whole page. Bubbles are glass with a blue body:
// light passing through more glass picks up more blue, so each bubble is deep blue
// in the middle and pale at the edge, like the brand's bubble artwork.
// The scene scrolls with the page, so bubbles further back move slower (real parallax).

const CAMERA_Z = 10;
const FOV = 35;

// Three.js scales glass thickness with the object but not the attenuation distance,
// so the distance is set per bubble from its radius (see Bubble): every bubble, big
// or small, ends up the same brand cyan. `depth` above 1 makes the tint paler.
const THICKNESS = 1.2;
const GLASS = {
  blue: { color: "#ffffff", attenuationColor: "#a8f0fb", depth: 2.4 },
  silver: { color: "#ffffff", attenuationColor: "#d5dee2", depth: 2.6 },
};

// Opaque core inside each bubble: brand blue facing the viewer, fading to white at
// the rim. The glass around it refracts and softens it into a glow.
const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const coreFragment = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uRim;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    gl_FragColor = vec4(mix(uRim, uCore, pow(facing, uPower)), 1.0);
    #include <colorspace_fragment>
  }
`;
const CORE_COLORS = {
  blue: { core: "#00bdf0", rim: "#e4f9ff", power: 0.8 },
  silver: { core: "#9fb2ba", rim: "#f1f5f6", power: 0.8 },
};
const coreMaterials = {};
function getCoreMaterial(glass) {
  if (!coreMaterials[glass]) {
    const c = CORE_COLORS[glass];
    coreMaterials[glass] = new THREE.ShaderMaterial({
      vertexShader: coreVertex,
      fragmentShader: coreFragment,
      uniforms: { uCore: { value: new THREE.Color(c.core) }, uRim: { value: new THREE.Color(c.rim) }, uPower: { value: c.power } },
    });
  }
  return coreMaterials[glass];
}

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

const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
// Height of the visible area, in world units, at depth z.
const heightAt = (z) => 2 * (CAMERA_Z - z) * TAN;

// Converts a point on the screen (CSS pixels) into world units on the z = 0 plane.
function usePageToWorld() {
  const size = useThree((s) => s.size);
  const h = heightAt(0);
  const u = h / size.height;
  const vp = { width: (h * size.width) / size.height, height: h };
  return { u, vp, toX: (px) => (px - size.width / 2) * u, toY: (py) => -(py - size.height / 2) * u };
}

// A single bubble: glass sphere with a slow liquid wobble that grows when touched.
function Bubble({ radius, glass = "blue", wobble = 0.18, speed = 1.4, segments = 64, reduceMotion, interactive = true, register, ...props }) {
  const mesh = useRef(null);
  const mat = useRef(null);
  const excite = useRef(0);
  const target = useRef(0);

  useFrame((_, dt) => {
    if (!mesh.current || !mat.current) return;
    excite.current = damp(excite.current, target.current, 4, dt);
    // Each touch is a short impulse that settles back.
    target.current = damp(target.current, 0, 1.6, dt);
    mat.current.distort = wobble + excite.current * 0.35;
    const s = radius * (1 + excite.current * 0.08);
    mesh.current.scale.setScalar(s);
  });

  const poke = (e) => {
    if (!interactive) return;
    e.stopPropagation();
    target.current = 1;
  };

  return (
    <mesh
      ref={(m) => {
        mesh.current = m;
        if (register) register(m);
      }}
      scale={radius}
      onPointerOver={poke}
      onPointerDown={poke}
      {...props}
    >
      <sphereGeometry args={[1, segments, segments]} />
      <MeshDistortMaterial
        ref={mat}
        color={GLASS[glass].color}
        attenuationColor={GLASS[glass].attenuationColor}
        attenuationDistance={radius * THICKNESS * GLASS[glass].depth}
        distort={wobble}
        speed={reduceMotion ? 0 : speed}
        transmission={1}
        thickness={THICKNESS}
        roughness={0.18}
        ior={1.22}
        iridescence={0.35}
        iridescenceIOR={1.3}
        clearcoat={1}
        clearcoatRoughness={0.08}
        envMapIntensity={0.85}
        specularIntensity={1}
      />
      <mesh
        scale={0.8}
        material={getCoreMaterial(glass)}
      >
        <sphereGeometry args={[1, 32, 32]} />
      </mesh>
    </mesh>
  );
}

// The logo in 3D: one big thought bubble trailing two smaller ones.
// Sits in the hero, and drifts apart as the visitor scrolls away.
function HeroCluster({ isMobile, reduceMotion }) {
  const group = useRef(null);
  const parts = useRef([]);
  const { size } = useThree();
  const { vp, toX, toY } = usePageToWorld();

  const R = isMobile ? vp.width * 0.19 : Math.min(vp.width * 0.1, vp.height * 0.19);
  const anchor = isMobile ? { x: toX(size.width * 0.68), y: toY(size.height * 0.25) } : { x: toX(size.width * 0.79), y: toY(size.height * 0.3) };

  // Relative to the big bubble, in multiples of its radius (matches the logo's trail).
  const bubbles = [
    { r: 1, x: 0, y: 0, z: 0, glass: "blue", phase: 0, wobble: 0.2 },
    { r: 0.34, x: -1.32, y: -1.12, z: 0.4, glass: "blue", phase: 1.7, wobble: 0.24 },
    { r: 0.17, x: -1.86, y: -1.72, z: 0.7, glass: "silver", phase: 3.1, wobble: 0.28 },
  ];

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const scroll = window.scrollY;
    const away = clamp01(scroll / size.height); // 0 at the top, 1 after one screen
    parts.current.forEach((m, i) => {
      if (!m) return;
      const b = bubbles[i];
      const bob = reduceMotion ? 0 : Math.sin(t * 0.8 + b.phase) * 0.06 * R;
      const sway = reduceMotion ? 0 : Math.cos(t * 0.5 + b.phase) * 0.04 * R;
      // Scrolling away: the trail spreads out and floats toward the viewer.
      const spread = 1 + away * (0.35 + i * 0.25);
      const tx = b.x * R * spread + sway;
      const ty = b.y * R * spread + bob + away * R * 0.4 * i;
      const tz = b.z * R + away * R * (0.6 + i * 0.9);
      m.position.x = damp(m.position.x, tx, 3, dt);
      m.position.y = damp(m.position.y, ty, 3, dt);
      m.position.z = damp(m.position.z, tz, 3, dt);
    });
    if (group.current && !reduceMotion) {
      group.current.rotation.z = Math.sin(t * 0.3) * 0.03;
    }
  });

  return (
    <group
      ref={group}
      position={[anchor.x, anchor.y, 0]}
    >
      {bubbles.map((b, i) => (
        <Bubble
          key={i}
          radius={b.r * R}
          glass={b.glass}
          wobble={b.wobble}
          speed={1.2 + i * 0.4}
          reduceMotion={reduceMotion}
          position={[b.x * R, b.y * R, b.z * R]}
          register={(m) => (parts.current[i] = m)}
        />
      ))}
    </group>
  );
}

// Four bubbles that fly in from deep behind the page to the corners of the legacy section.
function LegacyBubbles({ isMobile, reduceMotion }) {
  const parts = useRef([]);
  const section = useRef(null);
  const { size } = useThree();
  const { u, vp } = usePageToWorld();
  const R = isMobile ? vp.width * 0.11 : Math.min(vp.width * 0.065, vp.height * 0.12);

  const spots = useMemo(
    () => [
      { x: 0.13, y: 0.2, r: 1.1, glass: "blue", from: [-1.6, 1.2], phase: 0.3 },
      { x: 0.86, y: 0.18, r: 1.3, glass: "blue", from: [1.8, 1.4], phase: 1.4 },
      { x: 0.16, y: 0.82, r: 0.8, glass: "silver", from: [-1.4, -1.6], phase: 2.2 },
      { x: 0.84, y: 0.84, r: 1, glass: "blue", from: [1.5, -1.5], phase: 3.6 },
    ],
    [],
  );

  useEffect(() => {
    section.current = document.getElementById("legacy");
  }, []);

  useFrame((state, dt) => {
    const el = section.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const t = state.clock.elapsedTime;
    // 0 when the section's top meets the bottom of the screen, 1 when it fills it.
    const p = reduceMotion ? 1 : easeOutCubic(clamp01((size.height - rect.top) / (size.height * 0.85)));
    // The page group already moves with scroll, so place bubbles in page coordinates.
    const pageTop = rect.top + window.scrollY;
    parts.current.forEach((m, i) => {
      if (!m) return;
      const s = spots[i];
      const tx = (s.x * size.width - size.width / 2) * u;
      const ty = -(pageTop + s.y * rect.height - size.height / 2) * u;
      const bob = reduceMotion ? 0 : Math.sin(t * 0.9 + s.phase) * 0.12 * R;
      const x = tx + s.from[0] * vp.width * 0.5 * (1 - p);
      const y = ty + s.from[1] * vp.height * 0.5 * (1 - p) + bob;
      const z = -14 * (1 - p);
      m.position.x = damp(m.position.x, x, 6, dt);
      m.position.y = damp(m.position.y, y, 6, dt);
      m.position.z = damp(m.position.z, z, 6, dt);
    });
  });

  return spots.map((s, i) => (
    <Bubble
      key={i}
      radius={s.r * R}
      glass={s.glass}
      wobble={0.22}
      speed={1.3}
      reduceMotion={reduceMotion}
      position={[0, -1000, -14]}
      register={(m) => (parts.current[i] = m)}
    />
  ));
}

// Small bubbles that keep rising slowly at different depths, wrapping around off screen.
// They sit outside the page group: scrolling moves them by the same world distance as
// the page, which on screen is slower the further back they are.
function AmbientBubbles({ count, reduceMotion }) {
  const parts = useRef([]);
  const size = useThree((s) => s.size);

  const bubbles = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: count }, (_, i) => ({
      z: -5 - rand() * 10,
      // Kept toward the left and right edges, so they never sit behind text.
      x: (i % 2 ? 1 : -1) * (0.55 + rand() * 0.45),
      y: rand(),
      r: 0.07 + rand() * 0.22,
      speed: 0.01 + rand() * 0.018,
      phase: rand() * Math.PI * 2,
      glass: i % 5 === 3 ? "silver" : "blue",
    }));
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const scrollUnits = window.scrollY * (heightAt(0) / size.height);
    const aspect = size.width / size.height;
    bubbles.forEach((b, i) => {
      const m = parts.current[i];
      if (!m) return;
      const h = heightAt(b.z);
      const band = h + 2;
      const rise = reduceMotion ? 0 : t * b.speed * band;
      let y = b.y * band + rise + scrollUnits;
      y = (((y % band) + band) % band) - band / 2;
      const drift = reduceMotion ? 0 : Math.sin(t * 0.4 + b.phase) * 0.25;
      m.position.set(b.x * (h * aspect) * 0.5 + drift, y, b.z);
    });
  });

  return bubbles.map((b, i) => (
    <Bubble
      key={i}
      radius={b.r}
      glass={b.glass}
      wobble={0.1}
      speed={1.2}
      segments={32}
      reduceMotion={reduceMotion}
      interactive={false}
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

// Studio lighting made of soft panels, so the glass has highlights without loading an image.
function Studio() {
  return (
    <Environment
      resolution={256}
      frames={1}
    >
      <color
        attach='background'
        args={["#f4fbfe"]}
      />
      <Lightformer
        form='rect'
        intensity={3}
        position={[0, 5, -6]}
        scale={[12, 3, 1]}
      />
      <Lightformer
        form='rect'
        intensity={2}
        position={[-6, 1, 2]}
        rotation-y={Math.PI / 2}
        scale={[8, 2, 1]}
      />
      <Lightformer
        form='rect'
        intensity={1.4}
        color='#bfefff'
        position={[6, -1, 2]}
        rotation-y={-Math.PI / 2}
        scale={[8, 3, 1]}
      />
      <Lightformer
        form='circle'
        intensity={4}
        position={[2, 3, 6]}
        scale={1.6}
      />
      <Lightformer
        form='rect'
        intensity={0.8}
        color='#00b6e7'
        position={[0, -5, 0]}
        rotation-x={-Math.PI / 2}
        scale={[12, 12, 1]}
      />
    </Environment>
  );
}

export default function BubbleWorld({ isMobile, isTouch, reduceMotion, active }) {
  const [dpr, setDpr] = useState(isMobile ? 1.25 : 1.6);
  const [ready, setReady] = useState(false);

  return (
    <div
      className='absolute inset-0 transition-opacity duration-1000 ease-out'
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={dpr}
        frameloop={reduceMotion ? "demand" : active ? "always" : "never"}
        camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        eventSource={document.body}
        eventPrefix='client'
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
          requestAnimationFrame(() => setReady(true));
        }}
      >
        <color
          attach='background'
          args={["#ffffff"]}
        />
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(isMobile ? 1.25 : 1.6)}
        />
        <Studio />
        <Rig
          isTouch={isTouch}
          reduceMotion={reduceMotion}
        >
          <HeroCluster
            isMobile={isMobile}
            reduceMotion={reduceMotion}
          />
          <LegacyBubbles
            isMobile={isMobile}
            reduceMotion={reduceMotion}
          />
        </Rig>
        <AmbientBubbles
          count={isMobile ? 5 : 9}
          reduceMotion={reduceMotion}
        />
      </Canvas>
    </div>
  );
}
