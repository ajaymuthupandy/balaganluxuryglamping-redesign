"use client";

import Image from "next/image";
import { useRef } from "react";
import usePinnedSlider from "./usePinnedSlider";

type Review = {
  quote: string;
  name: string;
};

const images = [
  ["inside-bed", "King bed beneath a mosquito net with garden views"],
  ["pool-night", "The infinity pool and bar glowing at night"],
  ["terrace", "A curved lounge on the teak deck under a wide sky"],
];

export default function ReviewSlider({ reviews }: { reviews: Review[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { active, motionEnabled, scrollToSlide } = usePinnedSlider(sectionRef, reviews.length);

  return (
    <section ref={sectionRef} id="reviews" className="reviews slider-section" aria-labelledby="reviews-title">
      <div className="slider-pin">
        <div className="slider-header">
          <h2 id="reviews-title">Guests say it best.</h2>
          <div className="review-scores"><a href="https://www.booking.com/hotel/id/balangan-luxury-glamping-and-wellness.html" target="_blank" rel="noreferrer"><strong>9.6</strong> on Booking.com</a><a href="https://www.google.com/maps?cid=17242027880735130722" target="_blank" rel="noreferrer"><strong>5.0</strong> on Google</a></div>
        </div>
        <div className="slides-viewport">
          {reviews.map((review, index) => (
            <figure key={review.name} className="review-slide slider-slide" aria-hidden={motionEnabled && active !== index} inert={motionEnabled && active !== index}>
              <div className="review-slide-copy"><blockquote>“{review.quote}”</blockquote><figcaption>{review.name}, Booking.com</figcaption></div>
              <div className="review-slide-image"><Image src={`/images/${images[index][0]}.webp`} alt={images[index][1]} fill sizes="(max-width: 800px) 100vw, 38vw" /></div>
            </figure>
          ))}
        </div>
        <div className="slider-progress review-progress" role="group" aria-label="Choose guest review">
          {reviews.map((review, index) => <button key={review.name} type="button" className={active === index ? "active" : ""} aria-pressed={active === index} aria-label={`Show review by ${review.name}`} onClick={() => scrollToSlide(index)}>{review.name.split(",")[0]}</button>)}
        </div>
      </div>
    </section>
  );
}
