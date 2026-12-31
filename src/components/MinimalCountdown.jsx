"use client";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { FOUNDING_YEAR } from "@/lib/site";
import GlassBubble from "./GlassBubble";

// The original soft bubble artwork near opposite corners of the 2009 section.
const CORNER_BUBBLES = [
  { className: "w-[min(24vw,180px)] aspect-square right-[7%] md:right-[12%] top-[12%]", float: "8s", src: "/assets/vector4.png" },
  { className: "w-[min(16vw,120px)] aspect-square left-[7%] md:left-[13%] bottom-[16%]", float: "6.5s", src: "/assets/vector2.png" },
];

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

  // A soft flat disc grows behind the year as it counts.
  const discScale = useSpring(useTransform(scrollYProgress, [0, 0.5], [0.35, 1]), springConfig);
  const discOpacity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);

  // Subtitle fades in as we reach the founding year
  const subtitleOpacity = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const subtitle = `${yearsOfLegacy} years of legacy`;


  return (
    <div
      ref={containerRef}
      className='relative h-[100vh]'
    >
      <div className='sticky top-0 h-screen flex items-center justify-center overflow-x-clip px-4'>
        {/* Two smaller bubbles near the corners, fading in with the big one */}
        {CORNER_BUBBLES.map((b) => (
          <motion.div
            key={b.src}
            className={`absolute ${b.className}`}
            style={{ opacity: discOpacity }}
          >
            <div
              className='tb-bob absolute inset-0'
              style={{ animationDuration: b.float }}
            >
              <Image
                src={b.src}
                alt=''
                fill
                className='object-contain'
                sizes='180px'
              />
            </div>
          </motion.div>
        ))}
        {/* A live 3D bubble that grows behind the year as it counts. */}
        <motion.div
          aria-hidden='true'
          className='absolute left-1/2 top-1/2 w-[min(88vw,620px)] aspect-square pointer-events-none'
          style={{ x: "-50%", y: "-50%", scale: discScale, opacity: discOpacity }}
        >
          <GlassBubble
            className='absolute inset-0'
            look='glass'
            seed={2.3}
          />
        </motion.div>
        <div className='relative z-20 text-center'>
          <motion.h2
            suppressHydrationWarning
            className='text-[88px] sm:text-[140px] md:text-[180px] font-space font-bold leading-none mb-4 tabular-nums'
            // Charcoal with a faint blue tint at the bottom.
            style={{
              backgroundImage: "linear-gradient(180deg, #1E1E1E 45%, #1B4552 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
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

        {/* Scroll Hint */}
        <motion.div
          className='absolute bottom-8 left-1/2 -translate-x-1/2'
          style={{
            opacity: useTransform(scrollYProgress, [0, 0.2], [1, 0]),
          }}
        >
          <div className='flex flex-col items-center gap-1.5 text-tb-body/60 text-[10px] md:text-[11px] tracking-[0.08em]'>
            <span>Scroll</span>
            <div className='w-px h-4 bg-tb-body/40' />
          </div>
        </motion.div>
      </div>

    </div>
  );
}
