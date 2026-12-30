"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const textLines = ["We craft digital", "experiences with", "care and speed"];

// min() keeps the large size small enough for each line to fit on 320px phones.
const HERO_SIZE = "clamp(min(10vw, 2.5rem), 8vw, 8rem)";
// The same two sizes in pixels for a viewport width, matching the CSS above and the
// smaller size the headline settles to after scrolling: clamp(min(10vw, 1.75rem), 5vw, 3.5rem).
const heroPx = (vw) => Math.min(Math.max(Math.min(vw * 0.1, 40), vw * 0.08), 128);
const heroScaledPx = (vw) => Math.min(Math.max(Math.min(vw * 0.1, 28), vw * 0.05), 56);

export default function HeroTextScaler() {
  const [isScaled, setIsScaled] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  // How much the headline shrinks after scrolling. Animated as a scale, not a font
  // size, so the browser never re-lays out the text mid-animation.
  const [shrink, setShrink] = useState(1);

  useEffect(() => {
    const measure = () => setShrink(heroScaledPx(window.innerWidth) / heroPx(window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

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
    <div className='relative max-h-[70vh] md:max-h-[95vh] text-white overflow-hidden'>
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

      {/* Main Content */}
      <div className='flex items-end justify-start min-h-[70vh] md:min-h-screen px-4 md:px-8 pb-20 md:pb-28'>
        <div className='relative w-full max-w-7xl'>
          <motion.h1
            className='text-tb-black font-[600] origin-bottom-left will-change-transform'
            style={{ fontSize: HERO_SIZE }}
            initial={false}
            animate={{ scale: isScaled ? shrink : 1 }}
            transition={{
              duration: 1.2,
              ease: [0.43, 0.13, 0.23, 0.96],
            }}
          >
            {textLines.map((line) => (
              <span
                key={line}
                className='block whitespace-nowrap'
                style={{ lineHeight: "1.2" }}
              >
                {line}
              </span>
            ))}
          </motion.h1>

          {/* Scroll Indicator */}
          <motion.div
            className='absolute right-0 flex items-center gap-2 md:gap-3 text-xs md:text-sm'
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
          >
            <div className='w-6 opacity-[30%] h-10 md:w-8 md:h-12 border-[1.5px]  border-tb-body rounded-full flex items-start justify-center p-1.5 md:p-2'>
              <motion.div
                className='w-1 h-1.5 md:w-1.5 md:h-2 bg-tb-body rounded-full'
                animate={{
                  y: [0, 12, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
            <span className='hidden sm:inline text-tb-body opacity-[50%]'>SCROLL TO START</span>
            <span className='sm:hidden text-tb-body opacity-[50%]'>SCROLL</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
