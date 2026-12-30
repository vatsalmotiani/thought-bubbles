"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Image from "next/image";
import { SERVICE_GROUPS } from "@/lib/site";

// Services card: one panel per service group. The next panel wipes in over the
// previous one as you scroll. The brand's bubble artwork replaces stock photos.
const PANEL_STYLES = {
  Creative: {
    background: "radial-gradient(circle at 78% 30%, #5fd6f5 0%, #00B6E7 42%, #0098c4 100%)",
    label: "text-white/75",
    bubbles: [
      { src: "/assets/vector1.svg", className: "right-[-18%] top-[6%] w-[70vw] md:right-[-6%] md:top-[12%] md:w-[44vw] max-w-[620px] opacity-70" },
      { src: "/assets/vector4.png", className: "right-[30%] bottom-[30%] w-[18vw] md:right-[34%] md:bottom-[16%] md:w-[9vw] max-w-[140px] opacity-80" },
    ],
  },
  Tech: {
    background: "radial-gradient(circle at 78% 32%, rgba(0,182,231,0.28) 0%, rgba(0,182,231,0) 55%), #1E1E1E",
    label: "text-tb-blue",
    bubbles: [
      { src: "/assets/vector5.svg", className: "right-[-20%] top-[4%] w-[72vw] md:right-[-4%] md:top-[10%] md:w-[42vw] max-w-[600px] opacity-90" },
      { src: "/assets/vector2.png", className: "right-[34%] bottom-[34%] w-[16vw] md:right-[36%] md:bottom-[18%] md:w-[8vw] max-w-[130px] opacity-90" },
    ],
  },
};

function Panel({ group }) {
  const style = PANEL_STYLES[group.name];
  return (
    <div
      className='absolute inset-0 overflow-hidden'
      style={{ background: style.background }}
    >
      {style.bubbles.map((bubble) => (
        <div
          key={bubble.src}
          aria-hidden='true'
          className={`absolute aspect-square pointer-events-none ${bubble.className}`}
        >
          <Image
            src={bubble.src}
            alt=''
            fill
            sizes='(max-width: 768px) 70vw, 44vw'
            className='object-contain'
          />
        </div>
      ))}

      <div className='relative h-full flex flex-col justify-end p-6 pb-20 md:p-12 md:pb-16 lg:p-16 lg:pb-20'>
        <h3 className={`text-sm md:text-base mb-3 md:mb-5 ${style.label}`}>{group.name}</h3>
        <ul className='flex flex-col gap-0.5 md:gap-1'>
          {group.services.map((service) => (
            <li
              key={service}
              className='text-[1.6rem] leading-tight sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white'
            >
              {service}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function CardHeroSection() {
  const containerRef = useRef(null);
  const panels = SERVICE_GROUPS;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 25,
    mass: 0.6,
  });

  // The second panel wipes in from the left over the first half of the scroll.
  const clipPathValue = useTransform(smoothProgress, [0, 0.45], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
  const secondBar = useTransform(smoothProgress, [0, 0.45], [0, 1]);
  const scale = useTransform(smoothProgress, [0, 0.5, 1], [1, 0.985, 0.95]);

  return (
    <section
      id='services'
      aria-labelledby='services-heading'
      ref={containerRef}
      className='relative font-space'
      style={{ height: `${panels.length * 100}vh` }}
    >
      <h2
        id='services-heading'
        className='sr-only'
      >
        Our services
      </h2>

      <div className='sticky top-0 h-screen flex items-center justify-center p-4'>
        <motion.div
          style={{ scale }}
          className='relative w-full h-full rounded-3xl overflow-hidden'
        >
          <Panel group={panels[0]} />
          <motion.div
            className='absolute inset-0'
            style={{ clipPath: clipPathValue }}
          >
            <Panel group={panels[1]} />
          </motion.div>

          {/* Shared line that stays in place while the panels change underneath */}
          <div className='absolute inset-x-0 top-0 z-10 p-6 md:p-12 lg:p-16 pointer-events-none'>
            <motion.p
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className='max-w-md text-base md:text-lg lg:text-xl text-white leading-relaxed font-medium'
            >
              We craft unforgettable brand experiences using creativity, strategy, and design that connect with audiences everywhere.
            </motion.p>
          </div>

          {/* Progress: one bar per panel */}
          <div
            aria-hidden='true'
            className='absolute z-10 bottom-6 md:bottom-10 right-6 md:right-10 flex gap-2'
          >
            <div className='h-1 w-8 md:w-12 bg-white rounded-full' />
            <div className='h-1 w-8 md:w-12 bg-white/30 rounded-full overflow-hidden'>
              <motion.div
                className='h-full bg-white rounded-full origin-left'
                style={{ scaleX: secondBar }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
