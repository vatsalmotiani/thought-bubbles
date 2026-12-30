"use client";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }) {
  return <ReactLenis root>{children}</ReactLenis>;
}
