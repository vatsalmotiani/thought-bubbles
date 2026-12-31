"use client";
import { useEffect, useRef } from "react";

// A live 3D bubble: plain three.js (no React renderer) drawing one sphere with a small
// shader that fakes glass: a brand-blue glow facing you that fades toward the edge, a
// clean cyan rim, two studio highlights, and a slow wobble of the surface.
// It only animates while on screen and the tab is visible; with reduced motion it
// draws one still frame. If WebGL is unavailable it draws nothing.
// Size and position come from `className` (the canvas fills that box).

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uSeed;
  varying vec3 vNormal;
  varying vec3 vView;

  float wobble(vec3 p, float t) {
    return sin(p.x * 2.6 + t * 1.1) * sin(p.y * 2.2 + t * 1.4) * sin(p.z * 2.4 + t * 0.8)
         + 0.5 * sin(p.x * 4.1 - t * 1.7 + p.y * 3.3);
  }

  void main() {
    vec3 p = position + normal * wobble(position + uSeed, uTime) * uAmp;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uEdge;
  uniform vec3 uRimColor;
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
    vec3 core = mix(uEdge, uCore, pow(facing, uGlowPower));
    float coreA = uCoreAlpha * smoothstep(0.0, 0.85, facing);

    // Rim: a clean cyan edge for definition (no rainbow film), full strength around about
    // 60% of the outline and softer (35%) on the top-right, the side facing the light.
    vec2 edgeDir = normalize(n.xy + vec2(0.0001));
    float arc = mix(0.35, 1.0, smoothstep(-0.45, 0.05, dot(edgeDir, normalize(vec2(-0.6, -0.8)))));
    float rimA = fres * uRim * arc;

    // Highlight: a soft fill bottom-right.
    vec3 r = reflect(-v, n);
    float fill = pow(max(dot(r, normalize(vec3(0.6, -0.4, 0.7))), 0.0), 14.0) * 0.2;

    vec3 color = core * coreA + uRimColor * rimA + vec3(fill);
    float alpha = clamp(coreA + rimA + fill, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

// Looks: `page` is the original (strong blue core); `glass` is lighter, for sitting behind text.
const LOOKS = {
  page: {
    core: "#00b6e7",
    edge: "#9fe6fa",
    rim: "#5fcdee",
    coreAlpha: 0.95,
    glowPower: 0.9,
    rimStrength: 0.9,
  },
  glass: {
    core: "#00b6e7",
    edge: "#d4f6ff",
    rim: "#5fcdee",
    coreAlpha: 0.22,
    glowPower: 1.4,
    rimStrength: 0.9,
  },

};

export default function GlassBubble({
  className = "",
  look = "page",
  amp = 0.04,
  speed = 1,
  seed = 0,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let disposed = false;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed) return;
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        return; // no WebGL: show nothing
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      // fov 30 at this distance makes the unit sphere fill about 90% of the square.
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
      camera.position.z = 4.15;

      const l = LOOKS[look] || LOOKS.page;
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: amp },
          uSeed: { value: seed },
          uCore: { value: new THREE.Color(l.core) },
          uEdge: { value: new THREE.Color(l.edge) },
          uRimColor: { value: new THREE.Color(l.rim) },
          uCoreAlpha: { value: l.coreAlpha },
          uGlowPower: { value: l.glowPower },
          uRim: { value: l.rimStrength },
        },
      });
      const geometry = new THREE.SphereGeometry(1, 96, 64);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const resize = () => {
        const { width, height } = wrap.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);
      resize();

      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let visible = false;
      let frame = 0;
      let last = performance.now();
      const tick = (now) => {
        frame = 0;
        if (!visible || document.hidden || still) return;
        material.uniforms.uTime.value += ((now - last) / 1000) * speed;
        last = now;
        mesh.rotation.y += 0.0015 * speed;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(tick);
      };
      const start = () => {
        if (frame || still) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      });
      io.observe(wrap);
      const onVisibility = () => !document.hidden && visible && start();
      document.addEventListener("visibilitychange", onVisibility);

      cleanup = () => {
        cancelAnimationFrame(frame);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [look, amp, speed, seed]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
