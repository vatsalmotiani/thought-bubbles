"use client";
import { useRef, useSyncExternalStore } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { SERVICE_GROUPS } from "@/lib/site";

// Services card: Creative (blue) first, then Tech (charcoal) grows out of a small
// bubble until it fills the card. The brand's bubble artwork replaces stock photos.

// Where the small "seed" bubble sits, and where the Tech panel grows from (percent of the card).
const ORIGIN = { mobile: { x: 74, y: 40 }, desktop: { x: 63, y: 66 } };

const subscribeMedia = (callback) => {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};
const getIsDesktop = () => window.matchMedia("(min-width: 768px)").matches;
const getIsDesktopOnServer = () => true;

const PANELS = {
  Creative: {
    background: "radial-gradient(circle at 78% 28%, #6fdaf6 0%, #00B6E7 42%, #0094c0 100%)",
    label: "text-white/75",
    big: { src: "/assets/vector1.svg", className: "right-[-22%] top-[2%] w-[78vw] md:right-[-6%] md:top-[6%] md:w-[46vw] max-w-[640px] opacity-75" },
    seed: "/assets/vector4.png",
  },
  Tech: {
    background: "radial-gradient(circle at 78% 30%, rgba(0,182,231,0.32) 0%, rgba(0,182,231,0) 55%), #1E1E1E",
    label: "text-tb-blue",
    big: { src: "/assets/vector5.svg", className: "right-[-24%] top-[0%] w-[80vw] md:right-[-4%] md:top-[4%] md:w-[44vw] max-w-[620px] opacity-95" },
    seed: "/assets/vector2.png",
  },
};

// One service name that slides up into place as `progress` moves through its range.
function RevealName({ children, progress, start, reduceMotion }) {
  const y = useTransform(progress, [start, start + 0.12], ["110%", "0%"]);
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1]);
  return (
    <li className='overflow-hidden pb-[0.08em]'>
      <motion.span
        className='block'
        style={reduceMotion ? undefined : { y, opacity }}
      >
        {children}
      </motion.span>
    </li>
  );
}

function Panel({ group, progress, revealStart, stagger, origin, reduceMotion }) {
  const panel = PANELS[group.name];
  // Big bubble drifts up and turns slightly across the whole scroll.
  const bigY = useTransform(progress, [0, 1], ["0%", "-14%"]);
  const bigRotate = useTransform(progress, [0, 1], [0, 18]);

  return (
    <div
      className='absolute inset-0 overflow-hidden'
      style={{ background: panel.background }}
    >
      <motion.div
        aria-hidden='true'
        className={`absolute aspect-square pointer-events-none ${panel.big.className}`}
        style={reduceMotion ? undefined : { y: bigY, rotate: bigRotate }}
      >
        <Image
          src={panel.big.src}
          alt=''
          fill
          sizes='(max-width: 768px) 80vw, 46vw'
          className='object-contain'
        />
      </motion.div>

      {/* Seed bubble: the Tech panel grows out of this spot */}
      <div
        aria-hidden='true'
        className='absolute w-[16vw] max-w-[120px] md:w-[8vw] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none'
        style={{ left: `${origin.x}%`, top: `${origin.y}%` }}
      >
        <Image
          src={panel.seed}
          alt=''
          fill
          sizes='120px'
          className='object-contain'
        />
      </div>

      <div className='relative h-full flex flex-col justify-end p-6 pb-20 md:p-12 md:pb-16 lg:p-16 lg:pb-20'>
        <h3 className={`text-sm md:text-base mb-3 md:mb-5 ${panel.label}`}>{group.name}</h3>
        <ul className='flex flex-col text-[1.6rem] leading-tight sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white'>
          {group.services.map((service, i) => (
            <RevealName
              key={service}
              progress={progress}
              start={revealStart + i * stagger}
              reduceMotion={reduceMotion}
            >
              {service}
            </RevealName>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function CardHeroSection() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const isDesktop = useSyncExternalStore(subscribeMedia, getIsDesktop, getIsDesktopOnServer);
  const origin = isDesktop ? ORIGIN.desktop : ORIGIN.mobile;
  const [creative, tech] = SERVICE_GROUPS;

  // Progress runs from when the card enters the screen until it has scrolled past.
  // With a 260vh section the card is pinned from about 0.28 to 0.72:
  // Creative names arrive as the card comes in, Tech grows at 0.38-0.55, its names follow.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 25, mass: 0.6 });

  // The Tech panel grows from the seed bubble to cover the whole card.
  const clipPath = useTransform(progress, [0.38, 0.55], [`circle(0% at ${origin.x}% ${origin.y}%)`, `circle(150% at ${origin.x}% ${origin.y}%)`]);
  const secondBar = useTransform(progress, [0.38, 0.55], [0, 1]);
  const scale = useTransform(progress, [0.28, 0.72, 1], [1, 0.985, 0.95]);

  return (
    <section
      id='services'
      aria-labelledby='services-heading'
      ref={containerRef}
      className='relative font-space'
      style={{ height: "260vh" }}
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
          <Panel
            group={creative}
            progress={progress}
            revealStart={0.08}
            stagger={0.025}
            origin={origin}
            reduceMotion={reduceMotion}
          />
          <motion.div
            className='absolute inset-0'
            style={{ clipPath }}
          >
            <Panel
              group={tech}
              progress={progress}
              revealStart={0.46}
            stagger={0.03}
              origin={origin}
              reduceMotion={reduceMotion}
            />
          </motion.div>

          {/* Shared line that stays in place while the panels change underneath */}
          <div className='absolute inset-x-0 top-0 z-10 p-6 md:p-12 lg:p-16 pointer-events-none'>
            <p className='max-w-md text-base md:text-lg lg:text-xl text-white leading-relaxed font-medium'>We craft unforgettable brand experiences using creativity, strategy, and design that connect with audiences everywhere.</p>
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
