"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import FlyThrough from "./FlyThrough";
import SmoothNavigation from "./SmoothNavigation";
import RoomSlider from "./RoomSlider";
import ReviewSlider from "./ReviewSlider";

const whatsapp = "https://wa.me/6282329022179";
const bookingUrl = "https://www.booking.com/hotel/id/balangan-luxury-glamping-and-wellness.html";
const googleUrl = "https://www.google.com/maps?cid=17242027880735130722";

const rooms = [
  { name: "Deluxe Luxury Tent", image: "tent-deluxe", detail: "King bed, Private entrance, Furnished terrace" },
  { name: "Grand Luxury Tent", image: "tent-grand", detail: "King bed, Private entrance, Garden outlook" },
  { name: "Luxury Tent, Hill View", image: "tent-hill", detail: "King bed, Minibar, Hill view" },
  { name: "Luxury Room, Hill View", image: "room-hill", detail: "Double bed, Minibar, Hill view" },
];

const reviews = [
  {
    quote: "IT WAS PERFECT. I loved staying here, it was like a dream. The place, the staff, the view, the food. EVERYTHING.",
    name: "Cabañas, Mexico",
  },
  {
    quote: "The place really nice, clean, view was really amazing, especially night time really quiet and wonderful with those city lights, can't wait to comeback.",
    name: "Yulia, Indonesia",
  },
  {
    quote: "I was looking for somewhere with a beautiful view when I came across this place. Thanks to the wonderful scenery from here, I felt happy throughout my stay.",
    name: "Haru, Japan",
  },
];

const faqs = [
  ["How do I book?", "Send your dates on WhatsApp to +62 823-2902-2179. Booking direct costs less than booking through the online platforms."],
  ["What are the check-in and check-out times?", "Check-in is from 14:00, check-out is until 12:00. The front desk is staffed from 08:00 to 22:00."],
  ["Is breakfast included?", "Breakfast is served from 07:00 to 10:00 for IDR 250,000 per person. Children aged 2 and under eat free."],
  ["Can you arrange an airport transfer?", "Yes. Pick-up and drop-off from Ngurah Rai Airport, about 13 km away, can be arranged for an extra charge."],
  ["Are pets allowed?", "Yes, pets are welcome. Let us know when you send your request."],
  ["Is there parking?", "Free parking is available on site."],
];

function Arrow({ direction = "right" }: { direction?: "right" | "left" }) {
  return (
    <svg className={direction === "left" ? "flip" : ""} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Wordmark() {
  return (
    <span className="wordmark">
      <strong>Balangan</strong>
      <span>Luxury Glamping &amp; Wellness</span>
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const links = [
    ["tents", "Stay"],
    ["pool", "Pool"],
    ["reviews", "Reviews"],
    ["location", "Location"],
    ["faq", "FAQ"],
  ];

  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="Balangan home" onClick={() => setOpen(false)}><Wordmark /></a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={active === id ? "active" : ""}>{label}</a>
        ))}
      </nav>
      <a className="button header-book" href="#request">Book direct <Arrow /></a>
      <button
        className={`menu-button ${open ? "is-open" : ""}`}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
      >
        <span /><span />
      </button>
      <nav id="mobile-menu" className={`mobile-nav ${open ? "is-open" : ""}`} aria-label="Mobile navigation" aria-hidden={!open}>
        {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#request" onClick={() => setOpen(false)}>Book direct <Arrow /></a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <FlyThrough
      heroContent={
        <>
          <div className="fly-beat fly-hero" data-o="0,0,0.06,0.2" data-y="0,-140">
            <div className="hero-content">
              <h1 id="hero-title">Your own<br />tropical world.</h1>
              <p>A hidden glamping retreat on Bali&apos;s Bukit, wrapped in lush green.</p>
              <div className="hero-actions">
                <a className="button light" href="#request">Book on WhatsApp <Arrow /></a>
                <a className="text-link light-link" href="#tents">Explore the stay <Arrow /></a>
              </div>
            </div>
          </div>
          <div className="hero-foot" data-o="0,0,0.04,0.16" data-y="0,-60">
            <div className="hero-facts">
              <span><strong>4 places</strong>Three tents and one room</span>
              <span><strong>Infinity pool</strong>Above the green hills</span>
              <span><strong>15 min</strong>To Uluwatu Temple</span>
              <span><strong>13 km</strong>From the airport</span>
            </div>
            <div className="ratings">
              <a href={bookingUrl} target="_blank" rel="noreferrer"><strong>9.6</strong> Booking.com</a>
              <a href={googleUrl} target="_blank" rel="noreferrer"><strong>5.0</strong> Google</a>
            </div>
          </div>
          <div className="fly-beat fly-copy" data-o="0.26,0.36,0.54,0.64" data-y="40,-140"><p>Green on every side.<span>Behind the gate the road disappears. Palms, paths and planted terraces wrap around every tent.</span></p></div>
          <div className="fly-beat fly-copy closing" data-o="0.68,0.78,2,2" data-y="40,-60"><p>One pool. A handful of tents.<span>An infinity pool at the heart of the garden, and a terrace of your own to come back to.</span></p></div>
        </>
      }
    />
  );
}

function RoomExplorer({ onBook }: { onBook: (room: string) => void }) {
  return <RoomSlider rooms={rooms} onBook={onBook} />;
}

const interiorImages = [
  ["inside-bed", "King bed beneath a mosquito net", "King bed with the hills framed in the arch."],
  ["inside-swing", "Hanging daybed on the terrace", "A hanging daybed on your terrace."],
  ["inside-bath", "Private bathroom with stone basin", "Your own bathroom and toiletries."],
  ["inside-desk", "Wooden desk by the window", "A desk by the window, if you must."],
  ["terrace", "Curved lounge on the teak deck", "A beautiful view right outside."],
];

function Interiors() {
  return (
    <section id="interiors" className="interiors frame" aria-labelledby="interiors-title">
      <div className="section-inner">
        <div className="section-head compact"><h2 id="interiors-title">Inside, it feels like a suite.</h2></div>
        <div className="interior-grid">
          {interiorImages.map(([image, alt, caption], index) => (
            <figure key={image} className={`interior-${index + 1}`}>
              <Image src={`/images/${image}.webp`} alt={alt} fill sizes={index === 0 ? "(max-width: 800px) 100vw, 50vw" : "(max-width: 800px) 50vw, 25vw"} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pool() {
  const [mode, setMode] = useState<"day" | "night">("day");
  return (
    <section id="pool" className={`pool frame ${mode}`} aria-labelledby="pool-title">
      <div className="pool-images">
        <Image className="pool-day" src="/images/pool-day.webp" alt="Infinity pool by day with green hill views" fill sizes="100vw" />
        <Image className="pool-night" src="/images/pool-night.webp" alt="Infinity pool glowing at night" fill sizes="100vw" />
      </div>
      <div className="pool-shade" />
      <div className="pool-content">
        <h2 id="pool-title">An infinity pool<br />above the hills.</h2>
        <p>Morning laps, a sunset drink from the bar, a late swim under the lights.</p>
        <div className="mode-switch" role="group" aria-label="Pool time of day">
          <button type="button" aria-pressed={mode === "day"} onClick={() => setMode("day")}>By day</button>
          <button type="button" aria-pressed={mode === "night"} onClick={() => setMode("night")}>By night</button>
        </div>
      </div>
    </section>
  );
}

const amenityGroups = [
  ["In your tent", ["Air conditioning", "Private bathroom", "Furnished terrace", "Free Wi-Fi"]],
  ["On the grounds", ["Infinity pool", "Open-air gym", "Bar and garden", "Free parking"]],
  ["Service", ["Breakfast 07:00–10:00", "Airport transfer", "Front desk 08:00–22:00", "Pets welcome"]],
];

function Amenities() {
  return (
    <section id="amenities" className="amenities frame" aria-labelledby="amenities-title">
      <div className="section-inner">
        <div className="section-head compact"><h2 id="amenities-title">Train, swim, unwind.</h2></div>
        <div className="amenities-main">
          <div className="gym-pair">
            <figure><Image src="/images/gymd-230.webp" alt="Open-air gym overlooking the hills" fill sizes="(max-width: 800px) 100vw, 40vw" /></figure>
            <figure><Image src="/images/gymd-227.webp" alt="Bench and free weights in the garden gym" fill sizes="(max-width: 800px) 50vw, 20vw" /></figure>
          </div>
          <div className="amenity-list">
            {amenityGroups.map(([title, items]) => (
              <div key={title as string}><h3>{title as string}</h3><ul>{(items as string[]).map((item) => <li key={item}>{item}</li>)}</ul></div>
            ))}
          </div>
        </div>
        <div className="wellness-row">
          <h3>Wellness, planned for 2027.</h3>
          <div><span>Sauna</span><span>Cold plunge</span><span>Steam room</span></div>
          <p>Gaming room and podcast studio coming soon.</p>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  return <ReviewSlider reviews={reviews} />;
}

function Location() {
  return (
    <section id="location" className="location frame" aria-labelledby="location-title">
      <div className="location-image"><Image src="/images/aerial.webp" alt="Aerial view of Balangan Luxury Glamping" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
      <div className="location-copy">
        <h2 id="location-title">On the Bukit,<br />near Balangan Beach.</h2>
        <p>Jimbaran, South Kuta. Quiet at night, close to the beaches of the south.</p>
        <ul>
          <li><span>Uluwatu Temple</span><strong>about 15 min</strong></li>
          <li><span>Ngurah Rai Airport</span><strong>13 km</strong></li>
          <li><span>Kuta Beach</span><strong>14.5 km</strong></li>
          <li><span>Nusa Dua Beach</span><strong>14.7 km</strong></li>
        </ul>
        <a className="text-link" href="https://www.google.com/maps/search/?api=1&query=Balangan+Luxury+Glamping+%26+Wellness" target="_blank" rel="noreferrer">Open in Google Maps <Arrow /></a>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section id="faq" className="faq frame" aria-labelledby="faq-title">
      <div className="section-inner faq-layout">
        <div className="faq-intro">
          <h2 id="faq-title">Good to know.</h2>
          <div><Image src="/images/night-aerial.webp" alt="Balangan's garden paths and tents lit at dusk" fill sizes="(max-width: 800px) 100vw, 35vw" /></div>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>{question}<span aria-hidden="true">+</span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Booking({ room, onRoomChange }: { room: string; onRoomChange: (room: string) => void }) {
  const [message, setMessage] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const text = `Hello Balangan Luxury Glamping, I would like to book.\n\nName: ${data.get("name")}\nStay: ${data.get("room")}\nCheck-in: ${data.get("checkin")}\nCheck-out: ${data.get("checkout")}\nGuests: ${data.get("guests")}\n\nPlease confirm availability. Thank you.`;
    setMessage("Your booking request is ready in WhatsApp.");
    window.open(`${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="request" className="booking frame" aria-labelledby="booking-title">
      <div className="booking-image"><Image src="/images/welcome.webp" alt="A prepared king bed opening onto the tropical garden" fill sizes="(max-width: 800px) 100vw, 38vw" /></div>
      <div className="booking-copy">
        <div><h2 id="booking-title">Book direct &amp; save.</h2><p>Send your dates. We confirm personally on WhatsApp.</p></div>
        <form onSubmit={submit}>
          <label>Check-in<input name="checkin" type="date" required /></label>
          <label>Check-out<input name="checkout" type="date" required /></label>
          <label>Your stay<select name="room" value={room} onChange={(event) => onRoomChange(event.target.value)}><option>Any tent or room</option>{rooms.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
          <label>Your name<input name="name" type="text" autoComplete="name" required /></label>
          <label>Guests<select name="guests" defaultValue="2"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <button className="button" type="submit">Send via WhatsApp <Arrow /></button>
        </form>
        <p className="form-status" aria-live="polite">{message}</p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <a className="footer-brand" href="#home"><Wordmark /></a>
      <div className="footer-contact"><span>Jimbaran, South Kuta, Bali 80361</span><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp +62 823-2902-2179</a></div>
      <nav aria-label="Footer navigation"><a href="#tents">Stay</a><a href="#location">Location</a><a href="#faq">FAQ</a></nav>
      <span className="copyright">© Balangan Luxury Glamping</span>
    </footer>
  );
}

export default function Site() {
  const [bookingRoom, setBookingRoom] = useState("Any tent or room");
  return (
    <>
      <SmoothNavigation />
      <Header />
      <main>
        <Hero />
        <RoomExplorer onBook={setBookingRoom} />
        <Interiors />
        <Pool />
        <Amenities />
        <Reviews />
        <Location />
        <FAQ />
        <Booking room={bookingRoom} onRoomChange={setBookingRoom} />
      </main>
      <Footer />
    </>
  );
}
