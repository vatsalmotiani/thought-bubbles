"use client";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import useReducedMotion from "@/lib/useReducedMotion";
import { useRef, useState, useEffect } from "react";
import { FOUNDING_YEAR } from "@/lib/site";

// Each digit is a drum of ten faces turning in 3D, like a mechanical counter.
const FACE_ANGLE = 36;
// Distance from the drum's axis to each face, so ten 1em-tall faces close into a ring.
const RADIUS_EM = 0.5 / Math.tan((FACE_ANGLE / 2) * (Math.PI / 180));

function DigitDrum({ turns, reduceMotion }) {
  // `turns` keeps counting past 9, so the drum always rolls the short way round.
  const angle = turns * FACE_ANGLE;
  return (
    <span
      className='relative inline-block h-[1em] w-[0.62em]'
      style={{
        perspective: "5em",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)",
        maskImage: "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)",
      }}
    >
      <span
        className='absolute inset-0'
        style={{
          transformStyle: "preserve-3d",
          transform: `translateZ(-${RADIUS_EM}em) rotateX(${angle}deg)`,
          transition: reduceMotion ? "none" : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {Array.from({ length: 10 }, (_, d) => (
          <span
            key={d}
            className='absolute inset-0 flex items-center justify-center'
            style={{
              transform: `rotateX(${-d * FACE_ANGLE}deg) translateZ(${RADIUS_EM}em)`,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function MinimalCountdown() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  // Read on the visitor's device, so the count always starts at the current year without a rebuild.
  const [currentYear] = useState(() => new Date().getFullYear());
  const [displayedYear, setDisplayedYear] = useState(currentYear);
  const yearsOfLegacy = currentYear - FOUNDING_YEAR;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  // Counts down from the current year to the founding year as the section scrolls in
  const yearProgress = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const smoothYearProgress = useSpring(yearProgress, { stiffness: 50, damping: 25, mass: 1 });

  useEffect(() => {
    const toYear = (p) => Math.round(FOUNDING_YEAR + p * (currentYear - FOUNDING_YEAR));
    return smoothYearProgress.on("change", (p) => setDisplayedYear(toYear(p)));
  }, [smoothYearProgress, currentYear]);

  // The number tips up from lying back as the section arrives.
  const tiltX = useTransform(scrollYProgress, [0, 0.5], [38, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.5], [60, 0]);

  // Subtitle fades in as we reach the founding year
  const subtitleOpacity = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const subtitleY = useTransform(scrollYProgress, [0.4, 0.5], [16, 0]);
  const subtitle = `${yearsOfLegacy} years of legacy`;
  const hintOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  // Thousands, hundreds, tens, ones: each drum's turn count.
  const places = [1000, 100, 10, 1].map((place) => Math.floor(displayedYear / place));

  return (
    <section
      id='legacy'
      ref={containerRef}
      aria-label={`Since ${FOUNDING_YEAR}`}
      className='relative h-[100vh]'
    >
      <div className='sticky top-0 h-screen flex items-center justify-center overflow-hidden px-4'>
        <div className='relative z-20 text-center'>
          <motion.h2
            className='text-[88px] sm:text-[140px] md:text-[180px] font-space font-bold leading-none text-tb-black mb-4 tabular-nums'
            style={reduceMotion ? undefined : { rotateX: tiltX, y: lift, transformPerspective: 900 }}
          >
            <span
              className='sr-only'
              suppressHydrationWarning
            >
              {displayedYear}
            </span>
            <span
              aria-hidden='true'
              className='inline-flex'
              suppressHydrationWarning
            >
              {places.map((turns, i) => (
                <DigitDrum
                  key={i}
                  turns={turns}
                  reduceMotion={reduceMotion}
                />
              ))}
            </span>
          </motion.h2>
          <motion.p
            suppressHydrationWarning
            className='text-lg sm:text-xl md:text-2xl text-tb-body font-light'
            style={{ opacity: subtitleOpacity, y: subtitleY }}
          >
            {subtitle}
          </motion.p>
        </div>

        {/* The bubbles here are drawn by the 3D scene (BubbleWorld), which finds this section by its id. */}

        {/* Scroll Hint */}
        <motion.div
          className='absolute bottom-8 left-1/2 -translate-x-1/2'
          style={{ opacity: hintOpacity }}
        >
          <div className='flex flex-col items-center gap-2 text-gray-400 text-xs tracking-wider'>
            <span>SCROLL</span>
            <motion.div
              className='w-[2px] h-8 bg-gray-400'
              animate={{ scaleY: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
