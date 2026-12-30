"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import useReducedMotion from "@/lib/useReducedMotion";

// The blue tape swings through perspective like a ribbon as the section scrolls past.
function Tape({ text, className, rotate, tilt, z, reduceMotion }) {
  const repeated = Array(10).fill(text).join("   •   ");
  return (
    <motion.div
      aria-hidden='true'
      className='absolute top-1/2 left-1/2 w-[130vw]'
      style={{ x: "-50%", y: "-50%", rotate, rotateX: reduceMotion ? 0 : tilt, z, transformStyle: "preserve-3d" }}
    >
      <div className={`absolute inset-0 ${className}`} />
      {/* CSS animation, so it runs on the compositor and never stutters. */}
      <div className='tb-marquee flex w-max whitespace-nowrap py-6 md:py-8 relative text-white'>
        <span className='px-12 text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight'>{repeated}</span>
        <span className='px-12 text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight'>{repeated}</span>
      </div>
    </motion.div>
  );
}

const TapeScroller = ({ text }) => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  const frontTilt = useTransform(progress, [0, 0.5, 1], [42, 0, -30]);

  return (
    <div
      ref={ref}
      className='relative w-full md:py-48 py-28 overflow-hidden'
      style={{ perspective: "900px" }}
    >
      <Tape
        text={text}
        className='bg-tb-blue shadow-[0_30px_60px_-25px_rgba(0,140,190,0.55)]'
        rotate={-3}
        tilt={frontTilt}
        z={0}
        reduceMotion={reduceMotion}
      />
    </div>
  );
};

export default TapeScroller;
