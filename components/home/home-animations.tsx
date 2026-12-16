"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function HomeAnimations() {
  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-hero-image]", {
        opacity: 0,
        duration: 1.2,
        ease: "power2.out",
        clearProps: "opacity",
      });

      gsap.from("[data-header-content] > *", {
        y: -8,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "power2.out",
        force3D: false,
        clearProps: "transform,opacity",
      });

      gsap.from("[data-hero] > :not(a)", {
        y: 28,
        opacity: 0,
        clipPath: "inset(0 0 20% 0)",
        duration: 1,
        stagger: 0.16,
        ease: "power3.out",
        delay: 0.2,
        force3D: false,
        clearProps: "transform,opacity,clipPath",
      });

      gsap.from("[data-hero] > a", {
        y: 18,
        opacity: 0,
        duration: 0.8,
        delay: 0.52,
        ease: "power3.out",
        force3D: false,
        clearProps: "transform,opacity",
      });

      const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]")
        .filter((element) => !element.parentElement?.closest("[data-reveal]"));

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
