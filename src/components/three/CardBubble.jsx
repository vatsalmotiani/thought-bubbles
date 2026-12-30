"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createBubbleMaterial } from "./bubbleMaterial";

// A single liquid bubble on a transparent canvas, so it sits on the coloured services
// panels. Uses the shared bubble shader with a panel look ("light" or "dark").
// It wobbles more while the page scrolls fast or when the pointer touches it.

const damp = THREE.MathUtils.damp;

function Blob({ look, reduceMotion, inputRef }) {
  const mesh = useRef(null);
  const material = useMemo(() => createBubbleMaterial(look, 0.035), [look]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const inp = inputRef.current;
    // Pointer test once per frame at most, and only after the pointer moved.
    if (inp.moved && inp.el) {
      inp.moved = false;
      const r = inp.el.getBoundingClientRect();
      const dx = (inp.x - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (inp.y - (r.top + r.height / 2)) / (r.height / 2);
      if (dx * dx + dy * dy < 0.8) inp.excite = Math.max(inp.excite, inp.down ? 1 : 0.55);
      inp.down = false;
    }
    const u = m.material.uniforms;
    if (!reduceMotion) u.uTime.value += dt;
    inp.excite = damp(inp.excite, 0, 1.8, dt);
    u.uAmp.value = damp(u.uAmp.value, 0.035 + inp.excite * 0.075, 6, dt);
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
      <sphereGeometry args={[1, 64, 64]} />
    </mesh>
  );
}

export default function CardBubble({ look = "light", reduceMotion }) {
  const wrap = useRef(null);
  const input = useRef({ excite: 0, x: 0, y: 0, moved: false, down: false, el: null });
  const [visible, setVisible] = useState(false);

  // Only draw while on screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    input.current.el = el;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fast scrolling and touching the bubble make it wobble. Handlers only record
  // numbers; the frame loop does the work.
  useEffect(() => {
    if (reduceMotion) return;
    const inp = input.current;
    let last = window.scrollY;
    const onScroll = () => {
      const delta = Math.abs(window.scrollY - last);
      last = window.scrollY;
      inp.excite = Math.min(1, Math.max(inp.excite, Math.min(delta, 200) / 160));
    };
    const onPointer = (e) => {
      inp.x = e.clientX;
      inp.y = e.clientY;
      inp.moved = true;
      if (e.type === "pointerdown") inp.down = true;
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
        dpr={[1, 1.5]}
        frameloop={visible && !reduceMotion ? "always" : "demand"}
        camera={{ position: [0, 0, 3.6], fov: 40 }}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: true, stencil: false }}
        // The card is tilted and scaled in 3D: measure the untransformed size, or the
        // canvas would shrink to the tilted outline and clip the bubble.
        resize={{ offsetSize: true }}
        style={{ pointerEvents: "none" }}
      >
        <Blob
          look={look}
          reduceMotion={reduceMotion}
          inputRef={input}
        />
      </Canvas>
    </div>
  );
}
