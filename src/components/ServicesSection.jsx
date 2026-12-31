"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SERVICE_GROUPS } from "@/lib/site";

// Services: a simple, flat list. Names rise in from a mask when the section comes
// into view, and each row fills with a brand pill on hover. Everything animates
// with CSS transitions on transform/opacity, so nothing runs per frame in JS.

const GROUP_STYLE = {
  Creative: { dot: "bg-tb-blue", fill: "bg-tb-blue" },
  Tech: { dot: "bg-tb-black", fill: "bg-tb-black" },
};

// Adds `shown` once the element scrolls into view, then stops watching.
function useInView(options = { rootMargin: "0px 0px -15% 0px" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, shown];
}

const goToContact = (e) => {
  e.preventDefault();
  window.dispatchEvent(new Event("stopCountdownAutoScroll"));
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function ServiceRow({ name, index, delay, shown, fill }) {
  return (
    <li className='border-t border-tb-black/10'>
      <a
        href='#contact'
        onClick={goToContact}
        aria-label={`${name}: let's talk`}
        className='group relative flex items-center gap-4 md:gap-5 py-2.5 md:py-3.5 px-3 md:px-4 -mx-3 md:-mx-4 cursor-effect-text'
      >
        {/* Hover pill: grows from the row's middle */}
        <span
          aria-hidden='true'
          className={`absolute inset-x-0 inset-y-1 rounded-full ${fill} scale-y-0 scale-x-[0.96] opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100`}
        />
        <span className='relative w-6 text-xs md:text-sm tabular-nums text-tb-body transition-colors duration-300 group-hover:text-white/70 group-focus-visible:text-white/70'>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className='relative flex-1 overflow-hidden pb-[0.08em]'>
          <span
            className='block text-lg leading-tight sm:text-2xl lg:text-[1.75rem] font-medium tracking-[-0.02em] text-tb-black transition-[transform,color] duration-[900ms,300ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-white group-focus-visible:text-white'
            style={{ transform: shown ? "translateY(0)" : "translateY(110%)", transitionDelay: shown ? `${delay}ms, 0ms` : "0ms" }}
          >
            {name}
          </span>
        </span>
        <span className='relative grid place-items-center w-8 h-8 md:w-9 md:h-9 shrink-0 rounded-full border border-tb-black/15 text-tb-black transition-[transform,border-color,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45 group-hover:border-white/40 group-hover:text-white group-focus-visible:rotate-45 group-focus-visible:text-white'>
          <ArrowUpRight
            className='w-4 h-4'
            strokeWidth={1.75}
          />
        </span>
      </a>
    </li>
  );
}

function ServiceGroup({ group, baseDelay }) {
  const [ref, shown] = useInView();
  const style = GROUP_STYLE[group.name];
  return (
    <div ref={ref}>
      <div className='flex items-baseline justify-between mb-2 md:mb-3'>
        <h3 className='flex items-center gap-2.5 text-base md:text-lg font-semibold text-tb-black'>
          <span className={`w-2 h-2 rounded-full ${style.dot}`} />
          {group.name}
        </h3>
        <span className='text-sm tabular-nums text-tb-body'>({String(group.services.length).padStart(2, "0")})</span>
      </div>
      <ul className='border-b border-tb-black/10'>
        {group.services.map((name, i) => (
          <ServiceRow
            key={name}
            name={name}
            index={i}
            delay={baseDelay + i * 70}
            shown={shown}
            fill={style.fill}
          />
        ))}
      </ul>
    </div>
  );
}

export default function ServicesSection() {
  const [headRef, headShown] = useInView();
  const rise = (delay) => ({
    transform: headShown ? "translateY(0)" : "translateY(110%)",
    transition: "transform 900ms cubic-bezier(0.22,1,0.36,1)",
    transitionDelay: `${delay}ms`,
  });

  return (
    <section
      id='services'
      aria-labelledby='services-heading'
      className='relative font-space px-4 md:px-8 py-16 md:py-24'
    >
      <div className='max-w-7xl mx-auto'>
        <p className='text-sm text-tb-body mb-4 md:mb-5'>(What we do)</p>

        <h2
          id='services-heading'
          ref={headRef}
          className='text-[1.75rem] sm:text-5xl lg:text-6xl leading-[1.05] font-semibold tracking-[-0.03em] text-tb-black'
        >
          <span className='block overflow-hidden pb-[0.08em]'>
            <span
              className='block'
              style={rise(0)}
            >
              Every brand starts as a{" "}
              <span className='relative inline-block text-tb-blue'>
                thought.
                {/* A little thought-bubble trail, the logo's idea in three dots */}
                <span
                  aria-hidden='true'
                  className='absolute -top-[0.25em] -right-[0.55em] w-[0.6em] h-[0.6em]'
                >
                  <span className='tb-blip absolute right-0 top-0 w-[0.26em] h-[0.26em] rounded-full bg-tb-blue' style={{ animationDuration: "4s" }} />
                  <span className='tb-blip absolute left-[0.12em] top-[0.3em] w-[0.16em] h-[0.16em] rounded-full bg-tb-blue' style={{ animationDuration: "3.2s", animationDelay: "-1s" }} />
                  <span className='tb-blip absolute left-0 bottom-0 w-[0.1em] h-[0.1em] rounded-full bg-tb-blue' style={{ animationDuration: "2.6s", animationDelay: "-2s" }} />
                </span>
              </span>
            </span>
          </span>
          <span className='block overflow-hidden pb-[0.08em]'>
            <span
              className='block text-tb-body'
              style={rise(120)}
            >
              We take it from there.
            </span>
          </span>
        </h2>

        <div className='grid md:grid-cols-2 gap-10 md:gap-12 lg:gap-16 mt-10 md:mt-14'>
          {SERVICE_GROUPS.map((group, i) => (
            <ServiceGroup
              key={group.name}
              group={group}
              baseDelay={i * 150}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
