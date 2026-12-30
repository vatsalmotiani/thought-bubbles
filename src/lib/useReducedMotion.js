"use client";
import { useSyncExternalStore } from "react";

// The visitor's reduced-motion setting, safe for hydration: the server and the
// first browser render both say false, then React switches to the real value.
// (framer-motion's useReducedMotion reads it during hydration, which mismatches.)
const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (callback) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};
const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
