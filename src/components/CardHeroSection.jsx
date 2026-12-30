"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import useReducedMotion from "@/lib/useReducedMotion";
import Image from "next/image";
import { Shapes, PenLine, Megaphone, MessageCircle, Clapperboard, PenTool, Printer, Code2, LayoutTemplate, Smartphone } from "lucide-react";
import { SERVICE_GROUPS } from "@/lib/site";

// Services card: Creative (blue) first, then Tech (charcoal) wipes in from the left.
// Flat on purpose: the brand's bubble artwork, no 3D.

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
    big: { src: "/assets/vector1.svg", opacity: "opacity-75", className: "right-[5%] top-[25%] w-[60vw] md:right-[7%] md:top-[12%] md:w-[36vw] max-w-[540px]" },
  },
  Tech: {
    // Charcoal lit by brand blue: a strong glow behind the bubble, a softer one bottom-left.
    background:
      "radial-gradient(circle at 80% 24%, rgba(0,182,231,0.62) 0%, rgba(0,182,231,0) 46%), radial-gradient(circle at 6% 100%, rgba(0,182,231,0.38) 0%, rgba(0,182,231,0) 42%), linear-gradient(155deg, #123542 0%, #1E1E1E 52%, #14262e 100%)",
    headline: "Then we build it.",
    label: "text-tb-blue",
    icon: "text-tb-blue/40",
    big: { src: "/assets/vector5.svg", opacity: "opacity-100", className: "right-[5%] top-[22%] w-[60vw] md:right-[7%] md:top-[10%] md:w-[36vw] max-w-[540px]" },
  },
};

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
function DriftIcon({ Icon, spot, progress, className, reduceMotion }) {
  const y = useTransform(progress, [0, 1], [0, -spot.drift]);
  return (
    <motion.div
      aria-hidden='true'
      className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none ${className}`}
      style={{ left: `${spot.x}%`, top: `${spot.y}%`, rotate: spot.rotate, ...(reduceMotion ? {} : { y }) }}
    >
      <Icon
        strokeWidth={1.25}
        style={{ width: `clamp(${Math.round(spot.size * 0.55)}px, ${(spot.size / 14.4).toFixed(2)}vw, ${spot.size}px)`, height: "auto" }}
      />
    </motion.div>
  );
}

function Panel({ group, progress, revealStart, stagger, reduceMotion, contentX, contentOpacity }) {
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
        className={`absolute aspect-square pointer-events-none will-change-transform ${panel.big.className} ${panel.big.opacity}`}
        style={reduceMotion ? undefined : { y: bigY, rotate: bigRotate }}
      >
        <Image
          src={panel.big.src}
          alt=''
          fill
          sizes='(max-width: 768px) 60vw, 36vw'
          className='object-contain'
        />
      </motion.div>

      {ICON_SPOTS.map((spot, i) => (
        <DriftIcon
          key={i}
          Icon={SERVICE_ICONS[group.services[i % group.services.length]]}
          spot={spot}
          progress={progress}
          className={panel.icon}
          reduceMotion={reduceMotion}
        />
      ))}

      <motion.div
        className='relative h-full flex flex-col justify-between p-6 pb-20 md:p-12 md:pb-16 lg:p-16 lg:pb-20'
        style={reduceMotion ? { opacity: contentOpacity } : { x: contentX, opacity: contentOpacity }}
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

export default function CardHeroSection() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [creative, tech] = SERVICE_GROUPS;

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
  // Done with transforms only (a clip-path would repaint the whole panel every frame):
  // a window slides in from the left while its content slides back by the same
  // amount, so the content stays put and only the edge moves.
  const windowX = useTransform(progress, WIPE, ["-100%", "0%"]);
  const windowContentX = useTransform(progress, WIPE, ["100%", "0%"]);
  const techX = useTransform(progress, WIPE, ["-14%", "0%"]);
  const creativeX = useTransform(progress, WIPE, ["0%", "10%"]);
  const secondBar = useTransform(progress, WIPE, [0, 1]);
  // Creative text fades as the wipe starts, so the incoming Tech text never overlaps it.
  const creativeOpacity = useTransform(progress, [WIPE[0] - 0.03, WIPE[0] + 0.03], [1, 0]);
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
          // will-change keeps the card's raster while it scales, instead of re-drawing
          // the artwork and gradients at every new size.
          className='relative w-full h-full rounded-3xl overflow-hidden will-change-transform'
        >
          <Panel
            group={creative}
            progress={progress}
            revealStart={0.08}
            stagger={0.02}
            contentX={creativeX}
            contentOpacity={creativeOpacity}
            reduceMotion={reduceMotion}
          />
          <motion.div
            className='absolute inset-0 overflow-hidden will-change-transform'
            style={{ x: windowX }}
          >
            <motion.div
              className='absolute inset-0 will-change-transform'
              style={{ x: windowContentX }}
            >
            <Panel
              group={tech}
              progress={progress}
              revealStart={0.44}
              stagger={0.025}
              contentX={techX}
              reduceMotion={reduceMotion}
            />
            </motion.div>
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
