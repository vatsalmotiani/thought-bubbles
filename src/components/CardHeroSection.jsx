"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import useReducedMotion from "@/lib/useReducedMotion";
import Image from "next/image";
import { Shapes, PenLine, Megaphone, MessageCircle, Clapperboard, PenTool, Printer, Code2, LayoutTemplate, Smartphone } from "lucide-react";
import { SERVICE_GROUPS } from "@/lib/site";
import { hasWebGL } from "@/lib/webgl";

// The big bubble in each panel is a live 3D bubble when the browser supports it.
const CardBubble = dynamic(() => import("./three/CardBubble"), { ssr: false });

// Services card: Creative (blue) first, then Tech (charcoal) wipes in from the left.

const SERVICE_ICONS = {
  Branding: Shapes,
  Copywriting: PenLine,
  "Digital Marketing": Megaphone,
  "Social Media": MessageCircle,
  Production: Clapperboard,
  "Logo Design": PenTool,
  Print: Printer,
  "Website Design & Development": Code2,
  "UI/UX Design": LayoutTemplate,
  "App Development": Smartphone,
};

// Faint background icons, kept mostly to the right and middle, away from the headline and list.
// x/y are percent of the card, size is the desktop size in px, drift is how far it rises over the scroll.
const ICON_SPOTS = [
  { x: 58, y: 16, size: 48, drift: 90, rotate: -10 },
  { x: 88, y: 78, size: 56, drift: 130, rotate: 8 },
  { x: 50, y: 46, size: 36, drift: 60, rotate: 12 },
  { x: 74, y: 90, size: 44, drift: 100, rotate: -6 },
];

const PANELS = {
  Creative: {
    background: "radial-gradient(circle at 78% 28%, #6fdaf6 0%, #00B6E7 42%, #0094c0 100%)",
    headline: "Every brand starts as a thought.",
    label: "text-white/75",
    icon: "text-white/15",
    big: { src: "/assets/vector1.svg", look: "light", flatOpacity: "opacity-75", className: "right-[5%] top-[25%] w-[60vw] md:right-[7%] md:top-[12%] md:w-[36vw] max-w-[540px]" },
  },
  Tech: {
    background: "radial-gradient(circle at 78% 30%, rgba(0,182,231,0.32) 0%, rgba(0,182,231,0) 55%), #1E1E1E",
    headline: "Then we build it.",
    label: "text-tb-blue",
    icon: "text-tb-blue/25",
    big: { src: "/assets/vector5.svg", look: "dark", flatOpacity: "opacity-95", className: "right-[5%] top-[22%] w-[60vw] md:right-[7%] md:top-[10%] md:w-[36vw] max-w-[540px]" },
  },
};

// One service name that slides up into place as `progress` moves through its range.
// One service name that rises into place from behind a mask as `progress` moves
// through its range, with a slight lean that straightens as it lands.
function RevealName({ children, progress, start, reduceMotion }) {
  const y = useTransform(progress, [start, start + 0.1], ["105%", "0%"]);
  const rotate = useTransform(progress, [start, start + 0.1], [4, 0]);
  return (
    <li className='overflow-hidden pb-[0.06em]'>
      <motion.span
        className='block origin-bottom-left'
        style={reduceMotion ? undefined : { y, rotate }}
      >
        {children}
      </motion.span>
    </li>
  );
}

// One faint service icon that rises at its own speed, for depth.
function DriftIcon({ Icon, spot, progress, pointer, className, reduceMotion }) {
  const drift = useTransform(progress, [0, 1], [0, -spot.drift]);
  // Bigger icons feel nearer, so they shift further with the pointer.
  const depth = spot.size / 2;
  const x = useTransform(pointer.x, (v) => v * depth);
  const y = useTransform([drift, pointer.y], ([d, p]) => d + p * depth);
  return (
    <motion.div
      aria-hidden='true'
      className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none ${className}`}
      style={{ left: `${spot.x}%`, top: `${spot.y}%`, rotate: spot.rotate, ...(reduceMotion ? {} : { x, y }) }}
    >
      <Icon
        strokeWidth={1.25}
        style={{ width: `clamp(${Math.round(spot.size * 0.55)}px, ${(spot.size / 14.4).toFixed(2)}vw, ${spot.size}px)`, height: "auto" }}
      />
    </motion.div>
  );
}

function Panel({ group, progress, pointer, revealStart, stagger, reduceMotion, webgl, contentX, contentOpacity }) {
  const panel = PANELS[group.name];
  // Big bubble drifts up and turns slightly across the whole scroll, and sits
  // nearest the viewer: it moves furthest when the card tilts.
  const bigY = useTransform([progress, pointer.y], ([p, py]) => `calc(${p * -14}% + ${py * 46}px)`);
  const bigX = useTransform(pointer.x, (v) => v * 56);
  const bigRotate = useTransform(progress, [0, 1], [0, 18]);
  // Text sits furthest back, so it moves a little the other way.
  const textX = useTransform(pointer.x, (v) => v * -10);
  const textY = useTransform(pointer.y, (v) => v * -8);

  return (
    <div
      className='absolute inset-0 overflow-hidden'
      style={{ background: panel.background }}
    >
      <motion.div
        aria-hidden='true'
        className={`absolute aspect-square pointer-events-none ${panel.big.className} ${webgl ? "" : panel.big.flatOpacity}`}
        style={reduceMotion ? undefined : { x: bigX, y: bigY, rotate: webgl ? 0 : bigRotate }}
      >
        {webgl ? (
          <CardBubble
            look={panel.big.look}
            reduceMotion={reduceMotion}
          />
        ) : (
          <Image
            src={panel.big.src}
            alt=''
            fill
            sizes='(max-width: 768px) 80vw, 46vw'
            className='object-contain'
          />
        )}
      </motion.div>

      {ICON_SPOTS.map((spot, i) => (
        <DriftIcon
          key={i}
          Icon={SERVICE_ICONS[group.services[i % group.services.length]]}
          spot={spot}
          progress={progress}
          pointer={pointer}
          className={panel.icon}
          reduceMotion={reduceMotion}
        />
      ))}

      <motion.div
        className='relative h-full flex flex-col justify-between p-6 pb-20 md:p-12 md:pb-16 lg:p-16 lg:pb-20'
        style={reduceMotion ? { opacity: contentOpacity } : { x: contentX ? contentX : textX, y: textY, opacity: contentOpacity }}
      >
        <p className='max-w-[11ch] text-[2.4rem] sm:text-6xl lg:text-[5.5rem] text-white leading-[0.98] font-semibold tracking-[-0.03em]'
          style={{ textWrap: "balance" }}
        >
          {panel.headline}
        </p>
        <div>
        <h3 className={`text-sm md:text-base mb-3 md:mb-5 ${panel.label}`}>{group.name}</h3>
        <ul className='flex flex-col text-[1.5rem] leading-[1.28] sm:text-3xl sm:leading-[1.28] lg:text-[2.6rem] font-medium tracking-tight text-white'>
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
      </motion.div>
    </div>
  );
}

// Pointer position over the card, from -1 to 1 on each axis, smoothed. Stays at 0 on touch screens.
function usePointer(enabled) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 70, damping: 20 });
  const y = useSpring(rawY, { stiffness: 70, damping: 20 });
  useEffect(() => {
    if (!enabled || !window.matchMedia("(hover: hover)").matches) return;
    const move = (e) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [enabled, rawX, rawY]);
  return { x, y };
}

export default function CardHeroSection() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [creative, tech] = SERVICE_GROUPS;
  const pointer = usePointer(!reduceMotion);
  const [webgl, setWebgl] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setWebgl(hasWebGL()));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Progress runs from when the card enters the screen until it has scrolled past.
  // With a 260vh section the card is pinned from about 0.28 to 0.72:
  // Creative names arrive as the card comes in, Tech wipes in at 0.36-0.52, its names follow.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 25, mass: 0.6 });

  // The Tech panel wipes in from the left, as in the original card. Its content
  // slides in a little behind the edge, and the Creative content drifts away.
  const WIPE = [0.36, 0.52];
  const clipPath = useTransform(progress, WIPE, ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const techX = useTransform([progress, pointer.x], ([p, px]) => {
    const k = Math.min(1, Math.max(0, (p - WIPE[0]) / (WIPE[1] - WIPE[0])));
    return `calc(${(1 - k) * -14}% + ${px * -10}px)`;
  });
  const creativeX = useTransform([progress, pointer.x], ([p, px]) => {
    const k = Math.min(1, Math.max(0, (p - WIPE[0]) / (WIPE[1] - WIPE[0])));
    return `calc(${k * 10}% + ${px * -10}px)`;
  });
  const secondBar = useTransform(progress, WIPE, [0, 1]);
  // Creative text fades as the wipe starts, so the incoming Tech text never overlaps it.
  const creativeOpacity = useTransform(progress, [WIPE[0], WIPE[0] + 0.07], [1, 0]);
  const scale = useTransform(progress, [0.1, 0.28, 0.72, 1], [0.92, 1, 0.985, 0.95]);
  // The card tips up from lying back as it arrives, tips away as it leaves,
  // and leans a few degrees toward the pointer while pinned.
  const entryTilt = useTransform(progress, [0.08, 0.28, 0.72, 1], [22, 0, 0, -10]);
  const rotateX = useTransform([entryTilt, pointer.y], ([t, py]) => t - py * 2.5);
  const rotateY = useTransform(pointer.x, (v) => v * 3.5);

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
          style={reduceMotion ? { scale } : { scale, rotateX, rotateY, transformPerspective: 1800 }}
          className='relative w-full h-full rounded-3xl overflow-hidden shadow-[0_40px_80px_-30px_rgba(0,120,160,0.35)]'
        >
          <Panel
            group={creative}
            progress={progress}
            pointer={pointer}
            webgl={webgl}
            revealStart={0.08}
            stagger={0.02}
            contentX={creativeX}
            contentOpacity={creativeOpacity}
            reduceMotion={reduceMotion}
          />
          <motion.div
            className='absolute inset-0'
            style={{ clipPath }}
          >
            <Panel
              group={tech}
              progress={progress}
              pointer={pointer}
              webgl={webgl}
              revealStart={0.44}
              stagger={0.025}
              contentX={techX}
              reduceMotion={reduceMotion}
            />
          </motion.div>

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
