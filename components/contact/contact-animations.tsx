"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ContactAnimations() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const elements = gsap.utils.toArray<HTMLElement>(
        "[data-contact-reveal], #footer [data-reveal]",
      ).filter((element) => element.getBoundingClientRect().top >= window.innerHeight);
      gsap.set(elements, { y: 18, autoAlpha: 0, force3D: false });
      ScrollTrigger.batch(elements, {
        start: "top 94%",
        once: true,
        batchMax: 4,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
            force3D: false,
            clearProps: "transform,opacity,visibility",
          }),
      });
      ScrollTrigger.refresh();
    });
    return () => media.revert();
  }, []);

  return null;
}
