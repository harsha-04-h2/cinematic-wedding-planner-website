"use client";

import { useRef } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import OurStory from "@/components/OurStory";
import Gallery from "@/components/Gallery";
import RSVP from "@/components/RSVP";

export default function Home() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <main
      ref={scrollContainerRef}
      className="relative w-full h-screen md:h-[100dvh] overflow-y-auto scroll-smooth snap-y snap-mandatory bg-[#0a0a0a] text-ivory selection:bg-accent selection:text-white"
    >
      {/* Floating Header Navbar */}
      <Navbar scrollContainerRef={scrollContainerRef} />

      {/* Section 1 — Hero (scroll-scrubbed frame sequence) */}
      <Hero scrollContainerRef={scrollContainerRef} />

      {/* Section 2 — Our Story (alternating beats, clip-path wipes) */}
      <OurStory scrollContainerRef={scrollContainerRef} />

      {/* Section 3 — Gallery (3D perspective carousel) */}
      <Gallery scrollContainerRef={scrollContainerRef} />

      {/* Section 4 — RSVP / Contact (final section, dark contrast) */}
      <RSVP scrollContainerRef={scrollContainerRef} />
    </main>
  );
}
