"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    balanganLenis?: Lenis;
  }
}

export default function SmoothNavigation() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smoothWheel = !reducedMotion.matches && !window.matchMedia("(pointer: coarse)").matches;
    const easing = (value: number) => 1 - Math.pow(1 - value, 4);
    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      easing,
      smoothWheel,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
    });
    window.balanganLenis = lenis;
    Object.assign(window, { lenis });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    if (!reducedMotion.matches) {
      if (smoothWheel) {
        root.classList.add("lenis-smooth");
        root.style.scrollBehavior = "auto";
      }
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      const headerHeight = document.querySelector<HTMLElement>(".site-header")?.offsetHeight || 0;
      const maximum = Math.max(0, root.scrollHeight - window.innerHeight);
      const destination = Math.min(maximum, Math.max(0, target.id === "home" ? 0 : target.getBoundingClientRect().top + window.scrollY - headerHeight));
      const updateHash = () => {
        if (window.location.hash !== hash) history.pushState(null, "", hash);
        const focusTarget = target.querySelector<HTMLElement>("h1, h2") || target;
        focusTarget.classList.add("anchor-focus");
        focusTarget.setAttribute("tabindex", "-1");
        focusTarget.focus({ preventScroll: true });
        focusTarget.addEventListener("blur", () => {
          focusTarget.removeAttribute("tabindex");
          focusTarget.classList.remove("anchor-focus");
        }, { once: true });
      };

      if (reducedMotion.matches || Math.abs(window.scrollY - destination) < 2) {
        lenis.scrollTo(destination, { immediate: true, force: true });
        updateHash();
        return;
      }
      lenis.scrollTo(destination, { duration: 1.15, easing, force: true, onComplete: updateHash });
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      root.classList.remove("lenis-smooth");
      root.style.scrollBehavior = "";
      window.balanganLenis = undefined;
      Reflect.deleteProperty(window, "lenis");
    };
  }, []);

  return null;
}
