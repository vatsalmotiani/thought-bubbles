"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import GlassBubble from "./GlassBubble";
import PopBubble from "./PopBubble";

const textLines = ["We craft digital", "experiences with", "care and speed"];
// Phones set the same words over five shorter lines, so they can be much larger.
const mobileLines = ["We craft", "digital", "experiences", "with care", "and speed"];

// The headline rises in once the intro loader has cleared the screen (about 3.5s).
const ENTER_AT = 3400;

// Bubbles around the headline: size and place, entrance delay, float speed, look and wobble.
const HERO_BUBBLES = [
  { className: "w-[58vw] sm:w-[min(60vw,540px)] aspect-square left-1/2 top-1/2 -translate-x-[38%] -translate-y-[58%]", delay: 0, float: "9s", look: "glass", seed: 0, speed: 0.8 },
  // The original soft bubble artwork near the corners.
  { className: "w-[min(18vw,130px)] aspect-square left-[6%] md:left-[9%] top-[17%]", delay: 250, float: "7s", src: "/assets/vector1.svg" },
  { className: "w-[min(26vw,190px)] aspect-square right-[5%] md:right-[8%] bottom-[13%]", delay: 400, float: "8s", src: "/assets/vector5.svg" },
];

// Headline lines that rise in from behind a mask, one after another. The whole block
// shares one charcoal gradient with a faint blue tint at the bottom (as the 2009 year).
function HeroLines({ lines }) {
  return lines.map((line, i) => (
    <span
      key={line}
      className='block overflow-hidden pb-[0.08em]'
    >
      <span
        className='tb-hero-line block whitespace-nowrap'
        style={{
          animationDelay: `${ENTER_AT + i * 100}ms`,
          backgroundImage: "linear-gradient(180deg, #1E1E1E 45%, #1B4552 100%)",
          backgroundSize: `100% ${lines.length * 100}%`,
          backgroundPosition: `0 ${(i / (lines.length - 1)) * 100}%`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {line}
      </span>
    </span>
  ));
}

export default function HeroTextScaler() {
  const [isScaled, setIsScaled] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  useEffect(() => {
    let lastScroll = 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Handle text scaling
      if (currentScrollY > 50) {
        setIsScaled(true);
      } else {
        setIsScaled(false);
        setIsNavVisible(true); // Always show at top
        lastScroll = currentScrollY;
        return;
      }

      // Handle navbar visibility - hide on down, show on up
      if (currentScrollY > lastScroll) {
        // Scrolling down - hide navbar
        setIsNavVisible(false);
      } else if (currentScrollY < lastScroll) {
        // Scrolling up - show navbar
        setIsNavVisible(true);
      }

      lastScroll = currentScrollY <= 0 ? 0 : currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    // Tell CountdownScroll to stop its auto scroll loop
    window.dispatchEvent(new Event("stopCountdownAutoScroll"));

    // Then scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const smoothScrollTo = (e, targetId) => {
    e.preventDefault();
    // Tell CountdownScroll to stop its auto scroll loop
    window.dispatchEvent(new Event("stopCountdownAutoScroll"));

    const element = document.querySelector(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className='relative text-white overflow-hidden'>
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-4 md:px-8 md:py-6 transition-all duration-300 ${isScaled ? "bg-white/90 border-b border-tb-black/5" : ""} ${isNavVisible ? "translate-y-0" : "-translate-y-full"}`}>
        <div className='flex items-center'>
          <div className='text-xl md:text-2xl font-bold  cursor-pointer'>
            <div className='z-20'>
              <Image
                onClick={scrollToTop}
                src='/tb-logo.svg'
                alt='Thought Bubbles Advertising'
                width={80}
                height={38}
                className='object-contain cursor-effect-text'
                priority
              />
            </div>
          </div>
        </div>
        <div className='flex items-center gap-6 lg:gap-8'>
          <a
            href='#services'
            onClick={(e) => smoothScrollTo(e, "#services")}
            className='text-sm text-tb-black hover:text-gray-800 transition-colors cursor-pointer cursor-effect-text'
          >
            SERVICES
          </a>
          <a
            href='#contact'
            onClick={(e) => smoothScrollTo(e, "#contact")}
            className='px-4 py-2 bg-tb-blue/90 text-white rounded-full text-sm font-medium hover:bg-tb-blue transition-colors cursor-pointer cursor-effect-text'
          >
            LET&apos;S TALK
          </a>
        </div>
      </nav>

      {/* Main Content: centred, like the rest of the page */}
      <div className='relative flex flex-col items-center justify-center min-h-[100svh] px-4 md:px-8 text-center'>
        {/* A large clear 3D bubble behind the headline; the original bubble art near the corners */}
        {HERO_BUBBLES.map((b) => (
          <div
            key={b.className}
            className={`tb-hero-pop absolute ${b.className}`}
            style={{ animationDelay: `${ENTER_AT + b.delay}ms` }}
          >
            <div
              className='tb-bob absolute inset-0'
              style={{ animationDuration: b.float }}
            >
              {b.src ? (
                <PopBubble
                  src={b.src}
                  sizes='190px'
                />
              ) : (
                <GlassBubble
                  className='absolute inset-0'
                  look={b.look}
                  seed={b.seed}
                  speed={b.speed}
                />
              )}
            </div>
          </div>
        ))}
        <h1 className='relative font-space font-semibold leading-[1.04] tracking-[-0.035em]'>
          <span className='sm:hidden block text-[12.5vw]'>
            <HeroLines lines={mobileLines} />
          </span>
          <span className='hidden sm:block text-[clamp(2.25rem,6.4vw,6.25rem)]'>
            <HeroLines lines={textLines} />
          </span>
        </h1>

        {/* Scroll Indicator */}
        <div
          className='tb-hero-fade absolute bottom-8 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] md:text-[11px] tracking-[0.08em] text-tb-body/60'
          style={{ animationDelay: `${ENTER_AT + 500}ms` }}
        >
          <div className='w-[14px] h-[22px] border border-tb-body/40 rounded-full flex items-start justify-center pt-1'>
            <div className='tb-scroll-dot w-[2px] h-[4px] bg-tb-body/60 rounded-full' />
          </div>
          <span>Scroll</span>
        </div>
      </div>
    </div>
  );
}
