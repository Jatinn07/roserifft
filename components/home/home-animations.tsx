"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function HomeAnimations() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]")
        .filter((element) => !element.parentElement?.closest("[data-reveal]") && element.getBoundingClientRect().top >= window.innerHeight);

      gsap.set(elements, { y: 22, autoAlpha: 0, force3D: false });

      ScrollTrigger.batch(elements, {
        start: "top 94%",
        interval: 0.1,
        batchMax: 4,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: "power3.out",
            force3D: false,
            clearProps: "transform,opacity,visibility",
          });
        },
      });

      ScrollTrigger.refresh();
    });

    return () => media.revert();
  }, []);

  return null;
}
