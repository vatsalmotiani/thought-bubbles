"use client";
import { useEffect, useRef, useState } from "react";

// Services as a cluster of flat bubbles, the logo's idea: Creative in the blues,
// Tech in charcoal. Bubbles pop in when the section comes into view, then float.
// All CSS (transitions and keyframes on transform), nothing runs per frame in JS.

// Positions are in percent of a square box: centre x, centre y, diameter.
// Laid out by hand so no two bubbles touch.
const BUBBLES = [
  { name: "Branding", x: 17, y: 17, d: 30, look: "blue" },
  { name: "Website Design & Development", x: 52, y: 20, d: 32, look: "dark" },
  { name: "Copywriting", x: 83, y: 16, d: 22, look: "pale" },
  { name: "Digital Marketing", x: 18, y: 52, d: 26, look: "pale" },
  { name: "UI/UX Design", x: 46, y: 50, d: 24, look: "darkLine" },
  { name: "Social Media", x: 76, y: 44, d: 24, look: "blue" },
  { name: "Production", x: 30, y: 80, d: 22, look: "blueLine" },
  { name: "App Development", x: 60, y: 78, d: 26, look: "dark" },
  { name: "Logo Design", x: 88, y: 72, d: 20, look: "pale" },
  { name: "Print", x: 8, y: 84, d: 14, look: "blue" },
];

// Two tiny trailing dots, like the end of a thought bubble.
const DOTS = [
  { x: 80, y: 92, d: 5 },
  { x: 89, y: 95, d: 3 },
];

const LOOKS = {
  blue: "bg-tb-blue text-white",
  pale: "bg-[#E3F6FC] text-tb-black hover:bg-tb-blue hover:text-white",
  blueLine: "bg-white text-tb-blue border-[1.5px] border-tb-blue hover:bg-tb-blue hover:text-white",
  dark: "bg-tb-black text-white",
  darkLine: "bg-white text-tb-black border-[1.5px] border-tb-black hover:bg-tb-black hover:text-white",
};

// Order the bubbles pop in: biggest first, spreading outwards.
const POP_ORDER = [0, 1, 3, 4, 5, 2, 7, 6, 8, 9];
const POP = "cubic-bezier(0.34,1.56,0.64,1)";

// True once the element scrolls into view; then stops watching.
function useInView() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown];
}

const goToContact = (e) => {
  e.preventDefault();
  window.dispatchEvent(new Event("stopCountdownAutoScroll"));
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

// Places a circle of diameter d (percent) centred on x, y in the square box.
const place = ({ x, y, d }) => ({ left: `${x - d / 2}%`, top: `${y - d / 2}%`, width: `${d}%`, height: `${d}%` });

export default function ServicesSection() {
  const [ref, shown] = useInView();

  return (
    <section
      id='services'
      aria-labelledby='services-heading'
      ref={ref}
      className='relative font-space px-4 md:px-8 py-16 md:py-24'
    >
      <div className='grid gap-10 md:gap-12 md:grid-cols-[1fr_minmax(0,560px)] md:items-center'>
        <div>
          <p className='text-sm text-tb-body mb-3 md:mb-4'>(What we do)</p>
          <h2
            id='services-heading'
            className='text-[1.9rem] sm:text-5xl lg:text-6xl leading-[1.05] font-semibold tracking-[-0.03em] text-tb-black'
          >
            Every brand starts as a <span className='text-tb-blue'>thought.</span>
          </h2>
          <div className='flex gap-6 mt-5 md:mt-8 text-sm text-tb-body'>
            <span className='flex items-center gap-2'>
              <span className='w-2.5 h-2.5 rounded-full bg-tb-blue' />
              Creative
            </span>
            <span className='flex items-center gap-2'>
              <span className='w-2.5 h-2.5 rounded-full bg-tb-black' />
              Tech
            </span>
          </div>
        </div>

        <ul
          className='relative w-full aspect-square'
          style={{ containerType: "inline-size" }}
        >
          {BUBBLES.map((bubble, i) => {
            const delay = 150 + POP_ORDER.indexOf(i) * 70;
            const big = bubble.d >= 26;
            return (
              <li
                key={bubble.name}
                className='absolute'
                style={place(bubble)}
              >
                {/* Pop in, then float. Separate layers so the transforms never fight. */}
                <div
                  className='w-full h-full'
                  style={{
                    transform: shown ? "scale(1)" : "scale(0)",
                    transition: `transform 800ms ${POP} ${delay}ms`,
                  }}
                >
                  <div
                    className='tb-drift w-full h-full'
                    style={{ animationDuration: `${5 + (i % 4) * 0.9}s`, animationDelay: `${-i * 0.7}s` }}
                  >
                    <a
                      href='#contact'
                      onClick={goToContact}
                      aria-label={`${bubble.name}: let's talk`}
                      className={`grid place-items-center w-full h-full rounded-full text-center font-medium leading-[1.15] tracking-tight px-[12%] transition-[transform,background-color,color] duration-300 ease-out hover:scale-[1.07] cursor-effect-text ${LOOKS[bubble.look]}`}
                      style={{ fontSize: big ? "clamp(12px, 3.4cqw, 20px)" : "clamp(10px, 2.7cqw, 16px)" }}
                    >
                      {bubble.name}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
          {DOTS.map((dot, i) => (
            <li
              key={i}
              aria-hidden='true'
              className='absolute rounded-full bg-tb-blue'
              style={{
                ...place(dot),
                transform: shown ? "scale(1)" : "scale(0)",
                transition: `transform 700ms ${POP} ${900 + i * 100}ms`,
              }}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
