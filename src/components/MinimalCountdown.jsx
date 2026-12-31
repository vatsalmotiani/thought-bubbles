"use client";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { FOUNDING_YEAR } from "@/lib/site";

const RISE_SPRING = { stiffness: 60, damping: 20, mass: 0.8 };

// One bubble: rises 120px and grows from 60% as the section scrolls through its range.
function RisingBubble({ bubble, progress }) {
  const y = useSpring(useTransform(progress, bubble.range, [120, 0]), RISE_SPRING);
  const scale = useSpring(useTransform(progress, bubble.range, [0.6, 1]), RISE_SPRING);
  const opacity = useTransform(progress, [bubble.range[0], bubble.range[0] + 0.12], [0, 1]);
  return (
    <motion.div
      aria-hidden='true'
      className={`absolute pointer-events-none ${bubble.className}`}
      style={{ y, scale, opacity, ...bubble.pos }}
    >
      {/* Gentle bob as a CSS animation, off the main thread. */}
      <div
        className='relative w-full h-full tb-bob'
        style={{ animationDuration: `${bubble.float}s` }}
      >
        <Image
          src={bubble.src}
          alt=''
          fill
          className='object-contain'
          sizes='(max-width: 640px) 160px, (max-width: 1024px) 256px, 320px'
        />
      </div>
    </motion.div>
  );
}

export default function MinimalCountdown() {
  const containerRef = useRef(null);

  // Read on the visitor's device, so the count always starts at the current year without a rebuild.
  const [currentYear] = useState(() => new Date().getFullYear());
  const [displayedYear, setDisplayedYear] = useState(currentYear);
  const yearsOfLegacy = currentYear - FOUNDING_YEAR;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  // Smooth spring config
  const springConfig = { stiffness: 50, damping: 25, mass: 1 };

  // Counts down from the current year to the founding year as the section scrolls in
  const yearProgress = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const smoothYearProgress = useSpring(yearProgress, springConfig);

  useEffect(() => {
    const toYear = (p) => Math.round(FOUNDING_YEAR + p * (currentYear - FOUNDING_YEAR));
    return smoothYearProgress.on("change", (p) => setDisplayedYear(toYear(p)));
  }, [smoothYearProgress, currentYear]);

  // The year counts in brand blue and settles to charcoal as it lands on the founding
  // year, while a soft flat disc grows behind it.
  const yearColor = useTransform(scrollYProgress, [0.25, 0.5], ["#00B6E7", "#1E1E1E"]);
  const discScale = useSpring(useTransform(scrollYProgress, [0, 0.5], [0.35, 1]), springConfig);
  const discOpacity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);

  // Subtitle fades in as we reach the founding year
  const subtitleOpacity = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const subtitle = `${yearsOfLegacy} years of legacy`;

  // Our own bubble artwork. Each rises a short way from below and grows in place,
  // one after another, so it never flies in from off-screen or gets cut at an edge.
  const bubbles = [
    { src: "/assets/vector1.svg", className: "w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 lg:w-72 lg:h-72", pos: { top: "10%", left: "5%" }, float: 7, range: [0.02, 0.3] },
    { src: "/assets/vector5.svg", className: "w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 lg:w-80 lg:h-80", pos: { top: "8%", right: "5%" }, float: 9, range: [0.08, 0.36] },
    { src: "/assets/vector4.png", className: "w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-52 lg:h-52", pos: { bottom: "12%", left: "8%" }, float: 6, range: [0.14, 0.42] },
    { src: "/assets/vector2.png", className: "w-32 h-32 sm:w-44 sm:h-44 md:w-56 md:h-56 lg:w-64 lg:h-64", pos: { bottom: "10%", right: "10%" }, float: 8, range: [0.2, 0.48] },
  ];

  return (
    <div
      ref={containerRef}
      className='relative h-[100vh]'
    >
      <div className='sticky top-0 h-screen flex items-center justify-center overflow-x-clip px-4'>
        <motion.div
          aria-hidden='true'
          className='absolute left-1/2 top-1/2 w-[min(88vw,620px)] aspect-square rounded-full bg-[#EAF8FD] pointer-events-none'
          style={{ x: "-50%", y: "-50%", scale: discScale, opacity: discOpacity }}
        />
        <div className='relative z-20 text-center'>
          <motion.h2
            suppressHydrationWarning
            className='text-[88px] sm:text-[140px] md:text-[180px] font-space font-bold leading-none mb-4 tabular-nums'
            style={{ color: yearColor }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {displayedYear}
          </motion.h2>
          <motion.p
            suppressHydrationWarning
            className='text-lg sm:text-xl md:text-2xl text-tb-body font-light'
            style={{ opacity: subtitleOpacity }}
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Bubbles - flying in from each corner, then bobbing gently */}
        {bubbles.map((bubble) => (
          <RisingBubble
            key={bubble.src}
            bubble={bubble}
            progress={scrollYProgress}
          />
        ))}

        {/* Scroll Hint */}
        <motion.div
          className='absolute bottom-8 left-1/2 -translate-x-1/2'
          style={{
            opacity: useTransform(scrollYProgress, [0, 0.2], [1, 0]),
          }}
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

    </div>
  );
}
