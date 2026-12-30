"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { hasWebGL } from "@/lib/webgl";

// The 3D scene loads after the page, so it never delays the first paint.
const BubbleWorld = dynamic(() => import("./three/BubbleWorld"), { ssr: false });

// Decides, in the browser, whether to show the 3D scene and how heavy it can be.
function useSceneSettings() {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const isTouch = window.matchMedia("(hover: none)").matches;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setSettings({ webgl: hasWebGL(), isMobile, isTouch, reduceMotion });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return settings;
}

// Stops drawing while the services card covers the whole screen and hides the scene.
// The section's position is measured on resize; scrolling only compares numbers.
function useSceneActive() {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const services = document.getElementById("services");
    if (!services) return;
    let box = null;
    const measure = () => {
      const r = services.getBoundingClientRect();
      box = { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
      check();
    };
    const check = () => {
      if (!box) return;
      const vh = window.innerHeight;
      const top = box.top - window.scrollY;
      const bottom = box.bottom - window.scrollY;
      setActive(!(top < -vh * 0.35 && bottom > vh * 1.35));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", check);
    };
  }, []);
  return active;
}

const BackgroundElements = () => {
  const settings = useSceneSettings();
  const active = useSceneActive();
  const use3D = settings?.webgl;

  return (
    <div className='fixed inset-0 w-full h-full overflow-hidden pointer-events-none -z-10'>
      {use3D && (
        <BubbleWorld
          isMobile={settings.isMobile}
          isTouch={settings.isTouch}
          reduceMotion={settings.reduceMotion}
          active={active}
        />
      )}
      {settings && !use3D && <FloatingVectors />}
    </div>
  );
};

// Fallback for browsers without WebGL: the flat bubble artwork floating around.
function FloatingVectors() {
  const [elements, setElements] = useState([]);

  // initial placement
  // Positions are random and use the window size, so they are created in the browser after mount.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const newEls = [];
      for (let i = 0; i < MAX_ELEMENTS; i++) {
        newEls.push(createElement(i, newEls));
      }
      setElements(newEls);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // regen loop
  useEffect(() => {
    if (elements.length < MIN_THRESHOLD) {
      const interval = setInterval(() => {
        setElements((prev) => {
          if (prev.length >= MAX_ELEMENTS) return prev;
          const newId = Date.now(); // unique
          return [...prev, createElement(newId, prev)];
        });
      }, 2000 + Math.random() * 2000);
      return () => clearInterval(interval);
    }
  }, [elements]);

  return (
    <>
      {/* Floating vectors */}
      <AnimatePresence>
        {elements.map((el) => (
          <motion.div
            key={el.id}
            initial={{ y: 0, scale: 0.5, opacity: 0 }}
            animate={{
              y: [0, -el.amplitude, 0],
              scale: el.prominent ? [1, 1.1, 1] : [1, 1.03, 1],
              rotate: [0, 3, -3, 0],
              opacity: el.prominent ? [0.7, 1, 0.8] : [0.3, 0.5, 0.4],
            }}
            transition={{
              duration: el.duration,
              repeat: Infinity,
              delay: el.delay,
              ease: "easeInOut",
            }}
            className={`${el.scrollType} absolute`}
            style={{ left: `${el.left}%`, top: `${el.top}%`, zIndex: el.zIndex }}
          >
            <Image
              src={el.img}
              alt='floating vector'
              width={el.size}
              height={el.size}
              className='opacity-100'
              priority
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}

export default BackgroundElements;
