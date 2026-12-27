"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    const frame = (time: number) => lenis?.raf(time * 1000);

    function updateMotion() {
      gsap.ticker.remove(frame);
      lenis?.destroy();
      lenis = undefined;
      if (motion.matches) return;

      lenis = new Lenis({
        anchors: true,
        stopInertiaOnNavigate: true,
        duration: 1.35,
        lerp: 0,
        wheelMultiplier: 1.15,
        easing: (progress) => 1 - Math.pow(1 - progress, 4),
        syncTouch: false,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(frame);
    }

    updateMotion();
    motion.addEventListener("change", updateMotion);

    return () => {
      motion.removeEventListener("change", updateMotion);
      gsap.ticker.remove(frame);
      lenis?.destroy();
    };
  }, []);

  return null;
}
