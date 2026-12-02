"use client";

import Image from "next/image";
import { ReactNode, useEffect, useRef } from "react";

const config = { dir: "ft", desktop: 56, mobile: 44, version: 5, zoom: [1, 1.36], zoomMobile: [1, 1.12], shade: [0, 0.5] };

type FlyThroughProps = {
  heroContent: ReactNode;
};

type Beat = {
  element: HTMLElement;
  opacityRange: number[];
  yRange: number[];
  live: boolean;
  opacity: number;
  transform: string;
  hidden: boolean | null;
};

export default function FlyThrough({ heroContent }: FlyThroughProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stick = stickRef.current;
    const media = mediaRef.current;
    const canvas = canvasRef.current;
    const poster = posterRef.current;
    const shade = shadeRef.current;
    const fill = fillRef.current;
    if (!section || !stick || !media || !canvas || !poster) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 760px)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const context = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!context) return;
    context.imageSmoothingQuality = "high";

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const ramp = (progress: number, start: number, end: number) => end <= start ? (progress >= start ? 1 : 0) : clamp((progress - start) / (end - start), 0, 1);
    const frameCount = () => (mobile.matches ? config.mobile : config.desktop);
    const beats: Beat[] = Array.from(section.querySelectorAll<HTMLElement>("[data-o]")).map((element) => ({
      element,
      opacityRange: String(element.dataset.o).split(",").map(Number),
      yRange: String(element.dataset.y || "0,0").split(",").map(Number),
      live: Boolean(element.querySelector("a,button,h1,h2")),
      opacity: -1,
      transform: "",
      hidden: null,
    }));

    let frameTotal = frameCount();
    let blobs: (Blob | HTMLImageElement)[] = [];
    let cache = new Map<number, ImageBitmap>();
    let pending = new Set<number>();
    let active = false;
    let raf = 0;
    let width = 0;
    let height = 0;
    let loadGeneration = 0;
    let decodeGeneration = 0;
    let current = -1;
    let wantsLoad = false;
    let framePosition = 0;
    let direction = 1;
    let drawn = "";
    let last = 0;
    let previousZoom = "";
    let previousFill = "";
    let previousShade = "";
    let resizeTimer = 0;
    let heroTimer = 0;

    const size = () => {
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      width = Math.round(canvas.clientWidth * dpr);
      height = Math.round(canvas.clientHeight * dpr);
      if (width && height && (canvas.width !== width || canvas.height !== height)) {
        canvas.width = width;
        canvas.height = height;
        drawn = "";
      }
    };

    const put = (bitmap: ImageBitmap, alpha: number) => {
      const scale = Math.max(width / bitmap.width, height / bitmap.height);
      const drawWidth = bitmap.width * scale;
      const drawHeight = bitmap.height * scale;
      context.globalAlpha = alpha;
      context.drawImage(bitmap, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
      context.globalAlpha = 1;
    };

    const drop = () => {
      cache.forEach((bitmap) => bitmap.close());
      cache = new Map();
      pending = new Set();
      decodeGeneration++;
      drawn = "";
    };

    const kick = () => {
      if (active && !raf) raf = requestAnimationFrame(tick);
    };

    const decode = (index: number) => {
      if (index < 0 || index >= frameTotal || !blobs[index] || cache.has(index) || pending.has(index)) return;
      const generation = decodeGeneration;
      pending.add(index);
      createImageBitmap(blobs[index]).then((bitmap) => {
        if (generation !== decodeGeneration) {
          bitmap.close();
          return;
        }
        pending.delete(index);
        cache.set(index, bitmap);
        while (cache.size > 6) {
          let farthest = -1;
          let farthestDistance = -1;
          cache.forEach((_, key) => {
            const distance = Math.abs(key - framePosition);
            if (distance > farthestDistance) {
              farthestDistance = distance;
              farthest = key;
            }
          });
          cache.get(farthest)?.close();
          cache.delete(farthest);
        }
        drawn = "";
        kick();
      }).catch(() => {
        if (generation === decodeGeneration) pending.delete(index);
      });
    };

    const render = () => {
      const firstIndex = Math.floor(framePosition);
      const fraction = framePosition - firstIndex;
      const secondIndex = Math.min(frameTotal - 1, firstIndex + 1);
      [firstIndex, secondIndex, firstIndex + direction, firstIndex + direction * 2, firstIndex + direction * 3, firstIndex + direction * 4, firstIndex - direction].forEach(decode);
      const first = cache.get(firstIndex);
      const second = cache.get(secondIndex);
      const key = `${firstIndex}:${Math.round(fraction * 40)}`;
      if (first) {
        if (key === drawn) return;
        put(first, 1);
        if (second && secondIndex !== firstIndex && fraction > 0.02) put(second, fraction);
        drawn = second || fraction <= 0.02 ? key : "";
        canvas.classList.add("on");
        return;
      }
      for (let distance = 1; distance < 5; distance++) {
        const nearby = cache.get(firstIndex - distance) || cache.get(firstIndex + distance);
        if (nearby) {
          put(nearby, 1);
          drawn = "";
          canvas.classList.add("on");
          return;
        }
      }
    };

    const reset = () => {
      media.style.transform = "";
      beats.forEach((beat) => {
        beat.element.style.opacity = "";
        beat.element.style.transform = "";
        beat.element.style.pointerEvents = "";
        if (beat.live) beat.element.inert = false;
        beat.opacity = -1;
        beat.transform = "";
        beat.hidden = null;
      });
      if (fill) fill.style.transform = "";
      if (shade) shade.style.opacity = "";
      previousZoom = "";
      previousFill = "";
      previousShade = "";
      section.classList.remove("moved", "live");
      current = -1;
    };

    const tick = (timestamp: number) => {
      raf = 0;
      if (!active) {
        last = 0;
        return;
      }
      if (reduce.matches) {
        reset();
        return;
      }
      const delta = last ? Math.min(50, timestamp - last) : 16.7;
      last = timestamp;
      const bounds = section.getBoundingClientRect();
      const headerOffset = parseFloat(window.getComputedStyle(stick).top) || 0;
      const goal = clamp((headerOffset - bounds.top) / Math.max(1, bounds.height - stick.offsetHeight - headerOffset), 0, 1);
      const smoothing = 1 - Math.pow(0.8, delta / 16.7);
      current = current < 0 || Math.abs(goal - current) < 0.0004 ? goal : current + (goal - current) * smoothing;
      const progress = current;
      const eased = progress * progress * (3 - 2 * progress);
      const nextPosition = progress * (frameTotal - 1);
      const zoomRange = mobile.matches ? config.zoomMobile : config.zoom;
      if (nextPosition !== framePosition) direction = nextPosition > framePosition ? 1 : -1;
      framePosition = nextPosition;
      render();
      const zoom = `scale(${(zoomRange[0] + (zoomRange[1] - zoomRange[0]) * eased).toFixed(4)})`;
      if (zoom !== previousZoom) {
        media.style.transform = zoom;
        previousZoom = zoom;
      }
      section.classList.toggle("moved", progress > 0.02);
      const fillValue = `scaleY(${progress.toFixed(4)})`;
      const shadeValue = Math.max(config.shade[0] * (1 - ramp(progress, 0, 0.1)), config.shade[1] * ramp(progress, 0.9, 1)).toFixed(3);
      if (fill && fillValue !== previousFill) {
        fill.style.transform = fillValue;
        previousFill = fillValue;
      }
      if (shade && shadeValue !== previousShade) {
        shade.style.opacity = shadeValue;
        previousShade = shadeValue;
      }
      beats.forEach((beat) => {
        const opacity = Number((ramp(progress, beat.opacityRange[0], beat.opacityRange[1]) * (1 - ramp(progress, beat.opacityRange[2], beat.opacityRange[3]))).toFixed(3));
        const translate = `translateY(${(beat.yRange[0] + (beat.yRange[1] - beat.yRange[0]) * ramp(progress, beat.opacityRange[0], Math.min(1, beat.opacityRange[3]))).toFixed(1)}px)`;
        if (opacity !== beat.opacity) {
          beat.element.style.opacity = String(opacity);
          beat.opacity = opacity;
        }
        if (translate !== beat.transform) {
          beat.element.style.transform = translate;
          beat.transform = translate;
        }
        if (beat.live) {
          const hidden = opacity < 0.2;
          if (hidden !== beat.hidden) {
            beat.element.style.pointerEvents = hidden ? "none" : "auto";
            beat.element.inert = hidden;
            beat.hidden = hidden;
          }
        }
      });
      if (active && current !== goal) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const load = () => {
      if (saveData || reduce.matches || !("createImageBitmap" in window)) return;
      const generation = ++loadGeneration;
      const path = `/${config.dir}/${mobile.matches ? "m" : "d"}`;
      const first = !blobs.length;
      const count = frameCount();
      if (first) frameTotal = count;
      const fresh: (Blob | HTMLImageElement)[] = first ? blobs : [];
      fresh[0] = poster;
      let next = 1;
      let completed = 0;
      let loaded = 0;

      const finish = () => {
        completed++;
        if (completed < count - 1 || first || generation !== loadGeneration || loaded < count - 1) return;
        drop();
        blobs = fresh;
        frameTotal = count;
        kick();
      };

      const start = () => {
        if (next >= count || generation !== loadGeneration) return;
        const index = next++;
        fetch(`${path}/${String(index + 1).padStart(3, "0")}.webp?v=${config.version}`)
          .then((response) => response.ok ? response.blob() : null)
          .then((blob) => {
            if (generation !== loadGeneration) return;
            if (blob) {
              fresh[index] = blob;
              loaded++;
              if (first && active && Math.abs(index - framePosition) < 6) kick();
            }
            finish();
            start();
          })
          .catch(() => {
            if (generation !== loadGeneration) return;
            finish();
            start();
          });
      };
      for (let connection = 0; connection < 3; connection++) start();
    };

    const begin = () => {
      if (!wantsLoad) {
        wantsLoad = true;
        load();
      }
    };

    const onScroll = () => kick();
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        size();
        kick();
      }, 150);
    };
    const onMobileChange = () => {
      if (wantsLoad) load();
    };
    const onReduceChange = () => {
      if (reduce.matches) {
        loadGeneration++;
        drop();
        reset();
        canvas.classList.remove("on");
        return;
      }
      section.classList.add("live");
      if (wantsLoad) load();
      size();
      kick();
    };

    if (reduce.matches) section.classList.remove("live");
    else section.classList.add("live");
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mobile.addEventListener("change", onMobileChange);
    reduce.addEventListener("change", onReduceChange);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) {
        current = -1;
        last = 0;
        size();
        kick();
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        drop();
      }
    });
    visibilityObserver.observe(section);

    heroTimer = window.setTimeout(begin, 200);

    return () => {
      loadGeneration++;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(heroTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mobile.removeEventListener("change", onMobileChange);
      reduce.removeEventListener("change", onReduceChange);
      visibilityObserver.disconnect();
      drop();
    };
  }, []);

  return (
    <section ref={sectionRef} id="home" className="fly-through fly-hero live" aria-label="Fly over Balangan">
      <div className="fly-track-backdrop" aria-hidden="true" />
      <div className="fly-stick" ref={stickRef}>
        <div className="fly-media" ref={mediaRef}>
          <picture>
            <source media="(max-width: 760px)" srcSet={`/${config.dir}/m/001.webp?v=${config.version}`} />
            <Image ref={posterRef} className="fly-poster" src={`/${config.dir}/d/001.webp?v=${config.version}`} alt="Drone view over the glamping tents, garden paths and infinity pool" width={1920} height={1080} priority sizes="100vw" />
          </picture>
          <canvas ref={canvasRef} className="fly-canvas" aria-hidden="true" />
        </div>
        <div className="fly-shade" ref={shadeRef} aria-hidden="true" />
        {heroContent}
        <div className="fly-rail" aria-hidden="true"><span>Scroll to fly in</span><b><i ref={fillRef} /></b></div>
      </div>
    </section>
  );
}
