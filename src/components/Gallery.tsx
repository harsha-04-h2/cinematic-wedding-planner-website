"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic } from "@/utils/motionConfig";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface GalleryProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function Gallery({ scrollContainerRef }: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const items = siteConfig.gallery.items;
  const count = items.length;

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  return (
    <section 
      className="w-full h-screen md:h-[100dvh] bg-ivory text-ink flex flex-col justify-center py-16 px-6 md:px-24 snap-start snap-always relative z-20 overflow-hidden select-none"
    >
      <div className="max-w-7xl mx-auto w-full flex flex-col justify-between h-full py-6 gap-8 md:gap-12">
        
        {/* Gallery Header */}
        <div className="flex flex-col gap-3 max-w-xl text-left">
          <span className="font-sans text-[10px] font-bold tracking-[0.4em] text-accent uppercase">
            {siteConfig.gallery.title}
          </span>
          <h2 className="font-serif text-3xl md:text-5xl font-light text-ink tracking-wide">
            {siteConfig.gallery.subtitle}
          </h2>
          <div className="w-12 h-[1px] bg-accent/40 mt-1" />
        </div>

        {/* 3D Perspective Carousel Container */}
        <div 
          className="relative w-full flex items-center justify-center h-[340px] md:h-[450px]" 
          style={{ perspective: "1200px" }}
        >
          {items.map((item, i) => {
            // Calculate relative offset from active index with wrapping
            let offset = i - activeIndex;
            
            // Adjust offset to show the shortest path in the ring
            if (offset < -count / 2) offset += count;
            if (offset > count / 2) offset -= count;

            const isActive = offset === 0;
            const absOffset = Math.abs(offset);

            // 3D positioning parameters
            const rotateY = offset * 40; // Rotate card on Y-axis
            const translateZ = -180 * absOffset; // Push cards back into depth
            const translateX = offset * 220; // Spread cards horizontally
            const scale = 1 - absOffset * 0.12;
            const opacity = isActive ? 1 : 0.35;
            const zIndex = 10 - absOffset;

            return (
              <motion.div
                key={item.id}
                initial={false}
                animate={{
                  rotateY,
                  z: translateZ,
                  x: translateX,
                  scale,
                  opacity,
                }}
                transition={{
                  duration: 0.95,
                  ease: easeCinematic,
                }}
                style={{
                  position: "absolute",
                  zIndex,
                  transformStyle: "preserve-3d",
                }}
                onClick={() => setActiveIndex(i)}
                className={`w-[220px] sm:w-[280px] md:w-[320px] aspect-[3/4] bg-mocha/5 border border-mocha/10 relative overflow-hidden cursor-pointer group shadow-xl ${
                  isActive ? "pointer-events-auto" : "pointer-events-auto md:hover:opacity-75"
                }`}
              >
                {/* Image of the couple's travels */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 group-hover:scale-105"
                />

                {/* Editorial Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/15 to-transparent opacity-90 transition-opacity duration-500 flex flex-col justify-end p-6 z-10">
                  <div className="flex flex-col gap-1 translate-y-3 group-hover:translate-y-0 transition-transform duration-500">
                    <span className="font-sans text-[7.5px] font-bold tracking-[0.25em] text-accent uppercase">
                      {item.subtitle}
                    </span>
                    <h4 className="font-serif text-md md:text-xl font-light text-white tracking-wide leading-none">
                      {item.title}
                    </h4>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Minimal Controls & Indicators */}
        <div className="flex items-center justify-between w-full max-w-xs mx-auto z-30">
          <button
            onClick={handlePrev}
            className="w-9 h-9 rounded-full border border-ink/10 flex items-center justify-center text-ink hover:text-accent hover:border-accent transition-all duration-300 cursor-pointer bg-transparent focus:outline-hidden"
          >
            <ArrowLeft size={14} />
          </button>

          {/* Indicator dashes */}
          <div className="flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`h-[2px] transition-all duration-300 cursor-pointer bg-ink focus:outline-hidden ${
                  i === activeIndex ? "w-8 bg-accent opacity-100" : "w-3 opacity-10"
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-9 h-9 rounded-full border border-ink/10 flex items-center justify-center text-ink hover:text-accent hover:border-accent transition-all duration-300 cursor-pointer bg-transparent focus:outline-hidden"
          >
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </section>
  );
}
