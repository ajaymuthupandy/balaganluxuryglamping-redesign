"use client";

import Image from "next/image";
import { useRef } from "react";
import usePinnedSlider from "./usePinnedSlider";

type Room = {
  name: string;
  image: string;
  detail: string;
};

export default function RoomSlider({ rooms, onBook }: { rooms: Room[]; onBook: (room: string) => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { active, motionEnabled, scrollToSlide } = usePinnedSlider(sectionRef, rooms.length);

  return (
    <section ref={sectionRef} id="tents" className="rooms slider-section" aria-labelledby="rooms-title">
      <div className="slider-pin">
        <div className="slider-header">
          <h2 id="rooms-title">Find your space in the green.</h2>
          <p>Four stays. Each with air conditioning, a private bathroom and a furnished terrace.</p>
        </div>
        <div className="slides-viewport">
          {rooms.map((room, index) => (
            <article key={room.name} className="room-slide slider-slide" aria-hidden={motionEnabled && active !== index} inert={motionEnabled && active !== index}>
              <div className="room-slide-image"><Image src={`/images/${room.image}.webp`} alt={room.name} fill sizes="(max-width: 800px) 100vw, 62vw" /></div>
              <div className="room-slide-copy">
                <h3>{room.name}</h3>
                <p>{room.detail}</p>
                <ul><li>King or double bed</li><li>Private bathroom</li><li>Air conditioning</li><li>Furnished terrace</li></ul>
                <a className="button" href="#request" onClick={() => onBook(room.name)}>Book this stay <span aria-hidden="true">→</span></a>
              </div>
            </article>
          ))}
        </div>
        <div className="slider-progress room-progress" role="group" aria-label="Choose accommodation slide">
          {rooms.map((room, index) => <button key={room.name} type="button" className={active === index ? "active" : ""} aria-pressed={active === index} onClick={() => scrollToSlide(index)}>{room.name}</button>)}
        </div>
      </div>
    </section>
  );
}
