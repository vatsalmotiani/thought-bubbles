"use client";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { FOUNDING_YEAR } from "@/lib/site";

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
    setDisplayedYear(toYear(smoothYearProgress.get()));
    return smoothYearProgress.on("change", (p) => setDisplayedYear(toYear(p)));
  }, [smoothYearProgress, currentYear]);

  // Subtitle fades in as we reach the founding year
  const subtitleOpacity = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const subtitle = `${yearsOfLegacy} years of legacy`;

  // Image positions - start immediately at scroll position 0
  const img1X = useTransform(scrollYProgress, [0, 0.3], [-600, 0]);
  const img1Y = useTransform(scrollYProgress, [0, 0.3], [-400, 0]);
  const img1Opacity = useTransform(scrollYProgress, [0, 0.15, 0.3], [0, 0.6, 1]);
  const smoothImg1X = useSpring(img1X, springConfig);
  const smoothImg1Y = useSpring(img1Y, springConfig);

  const img2X = useTransform(scrollYProgress, [0, 0.35], [600, 0]);
  const img2Y = useTransform(scrollYProgress, [0, 0.35], [-350, 0]);
  const img2Opacity = useTransform(scrollYProgress, [0, 0.18, 0.35], [0, 0.6, 1]);
  const smoothImg2X = useSpring(img2X, springConfig);
  const smoothImg2Y = useSpring(img2Y, springConfig);

  const img3X = useTransform(scrollYProgress, [0, 0.4], [-500, 0]);
  const img3Y = useTransform(scrollYProgress, [0, 0.4], [500, 0]);
  const img3Opacity = useTransform(scrollYProgress, [0, 0.2, 0.4], [0, 0.6, 1]);
  const smoothImg3X = useSpring(img3X, springConfig);
  const smoothImg3Y = useSpring(img3Y, springConfig);

  const img4X = useTransform(scrollYProgress, [0, 0.45], [550, 0]);
  const img4Y = useTransform(scrollYProgress, [0, 0.45], [450, 0]);
  const img4Opacity = useTransform(scrollYProgress, [0, 0.23, 0.45], [0, 0.6, 1]);
  const smoothImg4X = useSpring(img4X, springConfig);
  const smoothImg4Y = useSpring(img4Y, springConfig);

  // Our own bubble artwork, floating in from each corner
  const bubbles = [
    { src: "/assets/vector1.svg", className: "w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 lg:w-72 lg:h-72", x: smoothImg1X, y: smoothImg1Y, opacity: img1Opacity, pos: { top: "10%", left: "5%" }, float: 7 },
    { src: "/assets/vector5.svg", className: "w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 lg:w-80 lg:h-80", x: smoothImg2X, y: smoothImg2Y, opacity: img2Opacity, pos: { top: "8%", right: "5%" }, float: 9 },
    { src: "/assets/vector4.png", className: "w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-52 lg:h-52", x: smoothImg3X, y: smoothImg3Y, opacity: img3Opacity, pos: { bottom: "12%", left: "8%" }, float: 6 },
    { src: "/assets/vector2.png", className: "w-32 h-32 sm:w-44 sm:h-44 md:w-56 md:h-56 lg:w-64 lg:h-64", x: smoothImg4X, y: smoothImg4Y, opacity: img4Opacity, pos: { bottom: "10%", right: "10%" }, float: 8 },
  ];

  return (
    <div
      ref={containerRef}
      className='relative h-[100vh]'
    >
      <div className='sticky top-0 h-screen flex items-center justify-center overflow-hidden px-4'>
        <div className='relative z-20 text-center'>
          <motion.h2
            suppressHydrationWarning
            className='text-[88px] sm:text-[140px] md:text-[180px] font-space font-bold leading-none text-tb-black mb-4 tabular-nums'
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
          <motion.div
            key={bubble.src}
            aria-hidden='true'
            className={`absolute pointer-events-none ${bubble.className}`}
            style={{ x: bubble.x, y: bubble.y, opacity: bubble.opacity, ...bubble.pos }}
          >
            <motion.div
              className='relative w-full h-full motion-reduce:!transform-none'
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: bubble.float, repeat: Infinity, ease: "easeInOut" }}
            >
              <Image
                src={bubble.src}
                alt=''
                fill
                className='object-contain'
                sizes='(max-width: 640px) 160px, (max-width: 1024px) 256px, 320px'
              />
            </motion.div>
          </motion.div>
        ))}

        {/* Scroll Hint */}
        <motion.div
          className='absolute bottom-8 left-1/2 -translate-x-1/2'
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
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
