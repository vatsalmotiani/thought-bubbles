"use client";
import { useState } from "react";
import Image from "next/image";

// One of the original bubble images that pops when clicked: a squish, a swell, a sharp
// burst (with a soft sound and a tiny buzz on phones), then it springs back to its size. Animation is CSS keyframes only.
// Fills its box; place and size it with the parent.

// A soft, short "pop": a sine that drops in pitch fast, very quiet. Made on click only.
let audio;
function playPop() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(900, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  } catch {
    // no audio: the pop is still visible
  }
}

export default function PopBubble({ src, sizes = "200px" }) {
  const [popping, setPopping] = useState(false);

  return (
    <button
      type="button"
      aria-label="Pop the bubble"
      onClick={() => {
        if (popping) return;
        setPopping(true);
        // Time the sound and buzz to the burst, after the squish and swell.
        setTimeout(() => {
          playPop();
          navigator.vibrate?.(12);
        }, 230);
      }}
      className="absolute inset-0 cursor-pointer rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tb-blue"
    >
      <span
        className={`absolute inset-0 ${popping ? "tb-pop" : ""}`}
        onAnimationEnd={(e) =>
          e.target === e.currentTarget && setPopping(false)
        }
      >
        <Image src={src} alt="" fill className="object-contain" sizes={sizes} />
      </span>
    </button>
  );
}
