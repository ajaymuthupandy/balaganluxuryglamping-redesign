"use client";

import { RefObject, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function usePinnedSlider(sectionRef: RefObject<HTMLElement | null>, count: number) {
  const [active, setActive] = useState(0);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const activeRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || count < 2) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const slides = Array.from(section.querySelectorAll<HTMLElement>(".slider-slide"));
      setMotionEnabled(true);
      section.classList.add("has-scroll-motion");
      gsap.set(slides, { xPercent: 100, opacity: 0 });
      gsap.set(slides[0], { xPercent: 0, opacity: 1 });

      const timeline = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: section,
          start: () => `top top+=${document.querySelector<HTMLElement>(".site-header")?.offsetHeight || 0}`,
          end: () => `+=${window.innerHeight * (count - 1)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            const index = Math.min(count - 1, Math.max(0, Math.round(trigger.progress * (count - 1))));
            if (index !== activeRef.current) {
              activeRef.current = index;
              setActive(index);
            }
          },
        },
      });

      for (let index = 1; index < count; index++) {
        timeline.to(slides[index - 1], { xPercent: -22, opacity: 0 }, index - 1);
        timeline.fromTo(slides[index], { xPercent: 100, opacity: 1 }, { xPercent: 0, opacity: 1 }, index - 1);
      }
      triggerRef.current = timeline.scrollTrigger || null;

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      document.fonts.ready.then(refresh);
      requestAnimationFrame(refresh);
      return () => {
        window.removeEventListener("load", refresh);
        setMotionEnabled(false);
        triggerRef.current = null;
        section.classList.remove("has-scroll-motion");
        gsap.set(slides, { clearProps: "all" });
      };
    });

    return () => media.revert();
  }, [sectionRef, count]);

  const scrollToSlide = (index: number) => {
    const trigger = triggerRef.current;
    if (!trigger) {
      const slide = sectionRef.current?.querySelectorAll<HTMLElement>(".slider-slide")[index];
      slide?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const top = trigger.start + (trigger.end - trigger.start) * (index / (count - 1)) + 2;
    if (window.balanganLenis && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.balanganLenis.scrollTo(top, { duration: 0.85, easing: (value) => 1 - Math.pow(1 - value, 4), force: true });
    } else {
      window.scrollTo({ top, behavior: "auto" });
    }
  };

  return { active, motionEnabled, scrollToSlide };
}
