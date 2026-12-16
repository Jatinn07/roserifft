"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function HomeAnimations() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-hero] > *", {
        y: 24,
        opacity: 0,
        duration: 1,
        stagger: 0.16,
        ease: "power2.out",
        delay: 0.15,
        force3D: false,
        clearProps: "transform,opacity",
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          force3D: false,
          clearProps: "transform,opacity",
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 94%", once: true },
        });
      });
    });
    return () => media.revert();
  }, []);

  return null;
}
