"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// The 3D scene loads after the page, so it never delays the first paint.
const BubbleWorld = dynamic(() => import("./three/BubbleWorld"), { ssr: false });

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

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
function useSceneActive() {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const services = document.getElementById("services");
    const check = () => {
      if (!services) return;
      const rect = services.getBoundingClientRect();
      const vh = window.innerHeight;
      // The card is pinned between these points (see CardHeroSection).
      setActive(!(rect.top < -vh * 0.35 && rect.bottom > vh * 1.35));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  return active;
}

const MAX_ELEMENTS = 5;
const MIN_THRESHOLD = Math.floor(MAX_ELEMENTS * 0.6);
const vectors = ["/assets/vector2.png", "/assets/vector3.png", "/assets/vector4.png"];
const SAFE_RADIUS = 120; // min distance between elements
const FLOAT_AMPLITUDE_FACTOR = 2.4; // tweak this to control float movement globally

// helper: distance check
const isTooClose = (left, top, existing) => {
  return existing.some((el) => {
    const dx = ((left - el.left) * window.innerWidth) / 100; // convert % to px
    const dy = ((top - el.top) * window.innerHeight) / 100;
    return Math.sqrt(dx * dx + dy * dy) < SAFE_RADIUS;
  });
};

const createElement = (id, existing = []) => {
  let left, top;
  let tries = 0;

  do {
    left = Math.random() * 100;
    top = Math.random() * 100;
    // push away from exact center
    if (left > 35 && left < 65) {
      left = Math.random() < 0.5 ? Math.random() * 30 : 70 + Math.random() * 30;
    }
    if (top > 35 && top < 65) {
      top = Math.random() < 0.5 ? Math.random() * 30 : 70 + Math.random() * 30;
    }
    tries++;
    if (tries > 50) break; // safety escape
  } while (isTooClose(left, top, existing));

  const size = 40 + Math.random() * 120;
  const prominent = Math.random() < 0.2;
  const amplitude = (prominent ? 60 : 25) * FLOAT_AMPLITUDE_FACTOR;
  const delay = Math.random() * 4;
  const duration = prominent ? 10 + Math.random() * 6 : 6 + Math.random() * 8;
  const zIndex = prominent ? 2 : Math.floor(Math.random() * 2);
  const img = vectors[Math.floor(Math.random() * vectors.length)];
  const scrollType = Math.random() < 0.5 ? "fixed" : "absolute";

  return { id, left, top, size, delay, duration, zIndex, amplitude, prominent, img, scrollType };
};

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
      <PaperTexture />
    </div>
  );
};

// Paper texture laid over everything in the background.
function PaperTexture() {
  return (
    <svg
      className='absolute inset-0 w-full h-full opacity-[0.35] mix-blend-multiply'
      aria-hidden='true'
    >
      <filter
        id='paperNoise'
        x='0'
        y='0'
        width='100%'
        height='100%'
      >
        <feTurbulence
          type='fractalNoise'
          baseFrequency='0.8'
          numOctaves='3'
          stitchTiles='stitch'
          seed='11'
        />
        <feColorMatrix
          type='saturate'
          values='0'
        />
        <feComponentTransfer>
          <feFuncA
            type='linear'
            slope='0.12'
          />
        </feComponentTransfer>
      </filter>
      <rect
        width='100%'
        height='100%'
        filter='url(#paperNoise)'
      />
    </svg>
  );
}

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
