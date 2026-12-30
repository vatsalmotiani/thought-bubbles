"use client";
import { motion, useTransform } from "framer-motion";

// The Thought Bubbles logo mark (public/assets/tb-bubbles.svg) drawn inline so it
// can take any colour. As `progress` (0 to 1) moves, its three bubbles drift apart at
// different speeds as the page scrolls: the big one slowest, the small one fastest.
const PIECES = [
  {
    d: "M122 95L125.5 77.5L135 45.5L153 18L191 0H302L332.5 10.5L363.5 32.5L377 71.5L374 149L318 203L254 221.5L203.5 225L165 210.5L139.5 190L129.5 169L122 144.5V95Z",
    drift: [0, -18],
  },
  {
    d: "M6.5 277L5 269.5L13 249L25.5 237L39.788 238.5H82.882L94.724 242.56L106.759 251.067L112 266.147L110.835 296.113L104.5 311.967L90 322L64.247 324.147L44.641 325.5L29.694 319.893L19.794 311.967L15.912 303.847L13 294.373L6.5 286V277Z",
    drift: [-14, -46],
  },
  {
    d: "M0.798996 395.195L0 391.127L4.26199 380.008L10.921 373.5L18.532 374.314H41.489L47.797 376.516L54.208 381.129L57 389.308L56.38 405.561L53.005 414.16L45.28 419.602L31 424L21.117 421.5L13.155 418.459L7.881 414.16L5.813 409.756L4.26199 404.618L0.798996 400.076V395.195Z",
    drift: [-26, -80],
  },
];

function Piece({ d, drift, progress, reduceMotion }) {
  // Drift is in logo units (the mark is 377 x 424).
  const x = useTransform(progress, [0, 1], [-drift[0], drift[0]]);
  const y = useTransform(progress, [0, 1], [-drift[1], drift[1]]);
  return (
    <motion.path
      d={d}
      style={reduceMotion ? undefined : { x, y }}
    />
  );
}

export default function LogoBubbles({ className = "", color = "currentColor", progress, reduceMotion }) {
  return (
    <svg
      aria-hidden='true'
      viewBox='-40 -90 457 604'
      className={className}
      fill={color}
      overflow='visible'
    >
      {PIECES.map((p) => (
        <Piece
          key={p.d.slice(0, 12)}
          {...p}
          progress={progress}
          reduceMotion={reduceMotion}
        />
      ))}
    </svg>
  );
}
