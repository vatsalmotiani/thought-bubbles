"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import TBBubbleAnimation from "./TBBubbleAnimation";


export default function BubbleLoader({ onComplete }) {
  // 🔧 Adjustable variables
  const INTRO_TIME = 400; // shifting blue background stays this long after the page is ready (it also shows while JS loads)
  const FADE_TIME = 300; // main bubble fades in over the blue background
  const HOLD_TIME = 1800;
  const SCALE_TIME = 2000;
  const MOVE_TIME = 1000;
  const EXIT_X = "calc(100vw + 200px)"; // moves beyond screen width + bubble radius
  const EXIT_Y = "0vh";
  const FINAL_SCALE = 0.2;

  const [phase, setPhase] = useState("intro");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect mobile on mount and window resize
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const start = INTRO_TIME;
    const timers = [
      setTimeout(() => setPhase("full"), start),
      setTimeout(() => {
        setPhase("shrink");
        // The background turns transparent now: let the page start its entrance.
        window.__tbRevealed = true;
        window.dispatchEvent(new Event("tb:reveal"));
      }, start + HOLD_TIME),
      setTimeout(() => setPhase("move"), start + HOLD_TIME + SCALE_TIME),
      setTimeout(() => setPhase("settle"), start + HOLD_TIME + SCALE_TIME + MOVE_TIME),
      setTimeout(() => {
        setPhase("done");
        if (onComplete) onComplete();
      }, start + HOLD_TIME + SCALE_TIME + MOVE_TIME + 2000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  // Calculate scale based on phase and device
  const getScale = () => {
    if (phase === "full") return 20;
    if (phase === "shrink") return isMobile ? 2 : 4; // 50% smaller on mobile
    if (phase === "move") return isMobile ? 0.6 : 1.2; // 50% smaller on mobile
    if (phase === "settle") return FINAL_SCALE;
    return 1;
  };

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <div className={`fixed inset-0 z-[9999] flex items-center justify-center ${phase === "intro" ? "tb-loading-bg" : phase === "shrink" || phase === "move" || phase === "settle" ? "bg-transparent" : "bg-tb-blue"}`}>
          {/* Bubble */}
          <motion.div
            key='main-bubble'
            className='absolute'
            initial={{ scale: 20, opacity: 0 }}
            animate={
              phase === "intro"
                ? { scale: 20, opacity: 0 }
                : phase === "full"
                ? { scale: 20, opacity: 1 }
                : phase === "shrink"
                ? { scale: getScale(), opacity: 1 }
                : phase === "move"
                ? { scale: getScale(), x: EXIT_X, y: EXIT_Y, opacity: 0.8 }
                : phase === "settle"
                ? {
                    scale: FINAL_SCALE,
                    x: EXIT_X,
                    y: EXIT_Y,
                    opacity: 0.6,
                    transition: {
                      duration: 6,
                      ease: "easeInOut",
                    },
                  }
                : {}
            }
            transition={phase === "full" ? { duration: FADE_TIME / 1000, ease: "easeOut" } : phase === "shrink" ? { duration: SCALE_TIME / 1000, ease: "easeInOut" } : phase === "move" ? { duration: MOVE_TIME / 1000, ease: "easeInOut" } : { duration: 0.5 }}
          >
            <Image
              src='/assets/vector8.svg'
              alt='main bubble'
              width={160}
              height={160}
              priority
            />
          </motion.div>

          {/* Centered Reveal text */}
          <AnimatePresence mode='wait'>
            {phase === "full" && (
              <motion.div
                key='thinking-text'
                className='absolute text-center'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              >
                <TBBubbleAnimation />

                {/* <Reveal>
                  <p className='font-oswald uppercase text-white text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-semibold mt-4 pb-2 leading-tight'>Thinking…</p>
                </Reveal> */}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}
