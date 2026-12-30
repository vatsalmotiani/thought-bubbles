"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// A single liquid bubble drawn on a transparent canvas, so it sits on the coloured
// services panels. One shader does it all: a soft glowing core that fades out at the
// edge (like the brand artwork), an iridescent rim, and two studio highlights.
// It wobbles more while the page scrolls fast or when the pointer touches it.

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vView;

  float wobble(vec3 p, float t) {
    return sin(p.x * 2.6 + t * 1.1) * sin(p.y * 2.2 + t * 1.4) * sin(p.z * 2.4 + t * 0.8)
         + 0.5 * sin(p.x * 4.1 - t * 1.7 + p.y * 3.3);
  }

  void main() {
    vec3 p = position + normal * wobble(position, uTime) * uAmp;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uEdge;
  uniform float uCoreAlpha;
  uniform float uGlowPower;
  uniform float uRim;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float facing = clamp(dot(n, v), 0.0, 1.0);
    float fres = pow(1.0 - facing, 3.0);

    // Core: deepest colour facing the viewer, fading out toward the edge.
    float glow = pow(facing, uGlowPower);
    vec3 core = mix(uEdge, uCore, glow);
    float coreA = uCoreAlpha * smoothstep(0.0, 0.85, facing);

    // Thin-film rim: a soft shift of hue around the silhouette.
    vec3 film = 0.5 + 0.5 * cos(6.2831 * (fres * 1.3 + vec3(0.0, 0.33, 0.67)));
    vec3 rim = mix(vec3(1.0), film, 0.35);
    float rimA = fres * uRim;

    // Studio highlights, fixed to the camera: a sharp key top-left, a soft fill bottom-right.
    vec3 r = reflect(-v, n);
    float key = pow(max(dot(r, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 90.0) * 0.9;
    float fill = pow(max(dot(r, normalize(vec3(0.6, -0.4, 0.7))), 0.0), 14.0) * 0.18;

    vec3 color = core * coreA + rim * rimA + vec3(key + fill);
    float alpha = clamp(coreA + rimA + key + fill, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export const CARD_BUBBLE_LOOKS = {
  // On the blue Creative panel: brand-blue middle, pale cyan toward the rim.
  light: { core: "#12b9ec", edge: "#d4f6ff", coreAlpha: 0.72, glowPower: 1.5, rim: 0.9 },
  // Brand-blue glow on the charcoal Tech panel.
  dark: { core: "#5fd8f7", edge: "#0a7fa6", coreAlpha: 0.92, glowPower: 0.9, rim: 0.6 },
};

function Blob({ look, reduceMotion, exciteRef }) {
  const mesh = useRef(null);
  const material = useMemo(() => {
    const l = CARD_BUBBLE_LOOKS[look];
    const m = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: 0.035 },
        uCore: { value: new THREE.Color(l.core) },
        uEdge: { value: new THREE.Color(l.edge) },
        uCoreAlpha: { value: l.coreAlpha },
        uGlowPower: { value: l.glowPower },
        uRim: { value: l.rim },
      },
    });
    // The shader outputs colour already multiplied by alpha.
    m.premultipliedAlpha = true;
    return m;
  }, [look]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const u = m.material.uniforms;
    if (!reduceMotion) u.uTime.value += dt;
    exciteRef.current = THREE.MathUtils.damp(exciteRef.current, 0, 1.8, dt);
    u.uAmp.value = THREE.MathUtils.damp(u.uAmp.value, 0.035 + exciteRef.current * 0.075, 6, dt);
    if (!reduceMotion) {
      m.rotation.y += dt * 0.12;
      m.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
  });

  return (
    <mesh
      ref={mesh}
      material={material}
    >
      <sphereGeometry args={[1, 96, 96]} />
    </mesh>
  );
}

export default function CardBubble({ look = "light", reduceMotion }) {
  const wrap = useRef(null);
  const excite = useRef(0);
  const [visible, setVisible] = useState(false);

  // Only draw while on screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fast scrolling and touching the bubble make it wobble.
  useEffect(() => {
    if (reduceMotion) return;
    let last = window.scrollY;
    const onScroll = () => {
      const delta = Math.abs(window.scrollY - last);
      last = window.scrollY;
      excite.current = Math.min(1, Math.max(excite.current, Math.min(delta, 200) / 160));
    };
    const onPointer = (e) => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      if (dx * dx + dy * dy < 0.8) excite.current = Math.max(excite.current, e.type === "pointerdown" ? 1 : 0.55);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [reduceMotion]);

  return (
    <div
      ref={wrap}
      className='absolute inset-0'
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible && !reduceMotion ? "always" : "demand"}
        camera={{ position: [0, 0, 3.6], fov: 40 }}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: true }}
        // The card is tilted and scaled in 3D: measure the untransformed size, or the
        // canvas would shrink to the tilted outline and clip the bubble.
        resize={{ offsetSize: true }}
        style={{ pointerEvents: "none" }}
      >
        <Blob
          look={look}
          reduceMotion={reduceMotion}
          exciteRef={excite}
        />
      </Canvas>
    </div>
  );
}
