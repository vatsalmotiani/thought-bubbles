"use client";
import { useEffect, useRef, useState } from "react";
import { Shapes, PenLine, Megaphone, MessageCircle, Clapperboard, PenTool, Printer, Code2, LayoutTemplate, Smartphone } from "lucide-react";
import { SERVICE_GROUPS } from "@/lib/site";

// Services: a short headline and the services as bubble-shaped chips.
// Chips pop in when the section comes into view and fill with the brand colour
// on hover. CSS transitions on transform/opacity only, no per-frame JS.

const ICONS = {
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

const GROUP_STYLE = {
  Creative: { dot: "bg-tb-blue", hover: "hover:bg-tb-blue hover:border-tb-blue focus-visible:bg-tb-blue" },
  Tech: { dot: "bg-tb-black", hover: "hover:bg-tb-black hover:border-tb-black focus-visible:bg-tb-black" },
};

const EASE = "cubic-bezier(0.22,1,0.36,1)";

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
      { rootMargin: "0px 0px -15% 0px" },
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

function Chip({ name, hover, shown, delay }) {
  const Icon = ICONS[name];
  return (
    <li
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(16px) scale(0.85)",
        transition: `opacity 500ms ${EASE} ${delay}ms, transform 700ms ${EASE} ${delay}ms`,
      }}
    >
      <a
        href='#contact'
        onClick={goToContact}
        aria-label={`${name}: let's talk`}
        className={`group inline-flex items-center gap-2 md:gap-2.5 rounded-full border border-tb-black/15 bg-white px-4 py-2 md:px-5 md:py-2.5 text-sm md:text-base font-medium text-tb-black transition-[background-color,border-color,color,transform] duration-300 hover:text-white hover:-translate-y-0.5 focus-visible:text-white cursor-effect-text ${hover}`}
      >
        <Icon
          className='w-4 h-4 md:w-[18px] md:h-[18px] transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110'
          strokeWidth={1.75}
          aria-hidden='true'
        />
        {name}
      </a>
    </li>
  );
}

export default function ServicesSection() {
  const [ref, shown] = useInView();

  return (
    <section
      id='services'
      aria-labelledby='services-heading'
      ref={ref}
      className='relative font-space px-4 md:px-8 py-16 md:py-24'
    >
      <div className='grid gap-8 md:gap-12 md:grid-cols-[1fr_1.15fr] md:items-start'>
        <div>
          <p className='text-sm text-tb-body mb-3 md:mb-4'>(What we do)</p>
          <h2
            id='services-heading'
            className='overflow-hidden pb-[0.1em] pr-[0.6em] text-[1.9rem] sm:text-5xl lg:text-6xl leading-[1.05] font-semibold tracking-[-0.03em] text-tb-black'
          >
            <span
              className='block'
              style={{ transform: shown ? "none" : "translateY(110%)", transition: `transform 900ms ${EASE}` }}
            >
              Every brand starts as a{" "}
              <span className='relative inline-block text-tb-blue'>
                thought.
                {/* A little thought-bubble trail, the logo's idea in three dots */}
                <span
                  aria-hidden='true'
                  className='absolute -top-[0.2em] -right-[0.55em] w-[0.6em] h-[0.6em]'
                >
                  <span className='tb-blip absolute right-0 top-0 w-[0.26em] h-[0.26em] rounded-full bg-tb-blue' />
                  <span className='tb-blip absolute left-[0.12em] top-[0.3em] w-[0.16em] h-[0.16em] rounded-full bg-tb-blue' style={{ animationDelay: "-1s" }} />
                  <span className='tb-blip absolute left-0 bottom-0 w-[0.1em] h-[0.1em] rounded-full bg-tb-blue' style={{ animationDelay: "-2s" }} />
                </span>
              </span>
            </span>
          </h2>
        </div>

        <div className='flex flex-col gap-7 md:gap-9 md:pt-9'>
          {SERVICE_GROUPS.map((group, g) => {
            const style = GROUP_STYLE[group.name];
            return (
              <div key={group.name}>
                <h3 className='flex items-center gap-2 text-xs md:text-sm uppercase tracking-[0.14em] text-tb-body mb-3 md:mb-4'>
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                  {group.name}
                </h3>
                <ul className='flex flex-wrap gap-2 md:gap-3'>
                  {group.services.map((name, i) => (
                    <Chip
                      key={name}
                      name={name}
                      hover={style.hover}
                      shown={shown}
                      delay={250 + g * 350 + i * 50}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
