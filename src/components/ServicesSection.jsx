"use client";
import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/lib/site";

// Services: plain and quiet. A small centred headline, one supporting line, and
// the services spread out in centred rows below. The only motion is a soft fade as it comes into view.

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

const EASE = "cubic-bezier(0.22,1,0.36,1)";

export default function ServicesSection() {
  const [ref, shown] = useInView();
  const fade = (delay) => ({
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : "translateY(10px)",
    transition: `opacity 700ms ${EASE} ${delay}ms, transform 700ms ${EASE} ${delay}ms`,
  });

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      ref={ref}
      className="relative font-space px-4 md:px-8 py-16 md:py-28"
    >
      <div className="mx-auto max-w-5xl text-center">
        <div style={fade(0)}>
          <h2
            id="services-heading"
            className="text-2xl sm:text-3xl lg:text-4xl leading-[1.15] font-semibold tracking-[-0.025em] text-tb-black"
            style={{ textWrap: "balance" }}
          >
            From thought to finish.
          </h2>
          <p className="mt-3 md:mt-4 mx-auto max-w-[44ch] text-sm md:text-base leading-relaxed text-tb-body">
            Brand and build, under one roof.
          </p>
        </div>

        <ul className="mt-10 md:mt-16 flex flex-col items-center gap-y-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-12 lg:gap-x-16 sm:gap-y-5 md:gap-y-7 text-base sm:text-lg lg:text-xl font-medium tracking-[-0.01em] text-tb-black">
          {SERVICES.map((service, i) => (
            <li key={service} style={fade(150 + i * 40)}>
              {service}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
