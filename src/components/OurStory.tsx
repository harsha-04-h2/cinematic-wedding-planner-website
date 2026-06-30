"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic } from "@/utils/motionConfig";

interface OurStoryProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

interface StoryBeatProps {
  beat: typeof siteConfig.story.beats[0];
  index: number;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

const CTA_BACKGROUND_IMAGES = [
  "/images/hero-poster.jpg",
  "/images/story-1.jpg",
  "/images/story-2.jpg",
  "/images/story-3.jpg",
];

function StoryBeat({ beat, index, scrollContainerRef }: StoryBeatProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  
  // Scoped scroll tracking for this specific block, nested in the container
  const { scrollYProgress } = useScroll({
    target: blockRef,
    container: scrollContainerRef,
    offset: ["start end", "start center"],
  });

  const isEven = index % 2 === 0;

  // Alternate clip-path direction per beat
  // Even index: top-down (inset(100% 0 0 0) -> inset(0 0 0 0))
  // Odd index: left-right (inset(0 100% 0 0) -> inset(0 0 0 0))
  const clipPathValue = useTransform(
    scrollYProgress,
    [0, 1],
    isEven
      ? ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] // top-down
      : ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"] // left-right
  );

  // Staggered text variants using the shared easing token
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 80 },
    show: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.9,
        ease: easeCinematic,
      },
    },
  };

  return (
    <div
      ref={blockRef}
      className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center w-full py-12 md:py-20"
    >
      {/* Text Block - stacks below image on mobile (order-2) */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className={`flex flex-col gap-4 max-w-lg order-2 ${
          isEven ? "md:order-1" : "md:order-2"
        }`}
      >
        <motion.span 
          variants={itemVariants} 
          className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase"
        >
          {beat.subtitle}
        </motion.span>
        
        <motion.h3 
          variants={itemVariants} 
          className="font-serif text-3xl md:text-4.5xl font-light text-ink tracking-wide"
        >
          {beat.title}
        </motion.h3>

        {beat.pullQuote && (
          <motion.p 
            variants={itemVariants} 
            className="font-serif italic text-md md:text-lg text-accent border-l border-accent/30 pl-4 py-1 my-2"
          >
            {beat.pullQuote}
          </motion.p>
        )}

        <motion.p 
          variants={itemVariants} 
          className="font-sans text-xs md:text-sm text-mocha/80 leading-relaxed font-light mt-2"
        >
          {beat.description}
        </motion.p>
      </motion.div>

      {/* Image Block - stacks above text on mobile (order-1) */}
      <div className={`w-full order-1 ${isEven ? "md:order-2" : "md:order-1"}`}>
        <motion.div
          style={{ clipPath: clipPathValue }}
          className="w-full aspect-video md:aspect-4/3 bg-mocha/5 border border-mocha/10 flex items-center justify-center relative overflow-hidden group"
        >
          {/* Framer motion animated static image (fade & scale-down on entrance) */}
          <motion.img
            initial={{ scale: 1.12, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.4, ease: easeCinematic }}
            src={beat.imageUrl}
            alt={beat.title}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        </motion.div>
      </div>
    </div>
  );
}

export default function OurStory({ scrollContainerRef }: OurStoryProps) {
  const [bgIndex, setBgIndex] = useState(0);

  // Auto-rotate background image index every 4.5 seconds for CTA
  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % CTA_BACKGROUND_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section 
      className="w-full min-h-screen bg-ivory text-ink flex flex-col py-24 px-6 md:px-24 snap-start snap-always relative z-20"
    >
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-12 md:gap-16">
        
        {/* Editorial Section Header */}
        <div className="flex flex-col gap-4 max-w-xl text-left">
          <span className="font-sans text-[10px] font-bold tracking-[0.4em] text-accent uppercase">
            {siteConfig.story.title}
          </span>
          <h2 className="font-serif text-4xl md:text-5.5xl font-light text-ink tracking-wide">
            {siteConfig.story.subtitle}
          </h2>
          <div className="w-12 h-[1px] bg-accent/40 mt-2" />
        </div>

        {/* Alternate Beats List */}
        <div className="flex flex-col gap-12 md:gap-8">
          {siteConfig.story.beats.map((beat, index) => (
            <StoryBeat
              key={beat.id}
              beat={beat}
              index={index}
              scrollContainerRef={scrollContainerRef}
            />
          ))}
        </div>

        {/* Section Call to Action (CTA) Editorial Banner with Background Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: easeCinematic }}
          className="w-full min-h-[300px] md:min-h-[380px] bg-[#0a0a0a] text-ivory p-8 md:p-16 mt-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border border-white/5 relative overflow-hidden"
        >
          {/* Aesthetic fading background carousel */}
          <AnimatePresence mode="popLayout">
            <motion.img
              key={bgIndex}
              src={CTA_BACKGROUND_IMAGES[bgIndex]}
              alt="Evelyn & Julian"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 0.25, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: easeCinematic }}
              className="absolute inset-0 w-full h-full object-cover z-0 select-none pointer-events-none"
            />
          </AnimatePresence>

          {/* Dark gradient overlay to ensure text contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/90 to-[#0a0a0a]/40 z-5" />

          {/* Subtle noise filter on CTA for consistency */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-30 z-10" 
            style={{ filter: "url(#cinematicGrain)" }}
          />

          <div className="flex flex-col gap-3 max-w-xl z-20">
            <span className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase">
              RESERVE A MOMENT
            </span>
            <h3 className="font-serif text-2xl md:text-3.5xl font-light tracking-wide leading-tight">
              We would love to share <br />this cinematic union with you.
            </h3>
          </div>
          
          <button
            onClick={() => {
              const container = scrollContainerRef.current;
              if (!container) return;
              const totalHeight = container.scrollHeight - container.clientHeight;
              container.scrollTo({
                top: totalHeight * 0.82, // scrolls user directly to RSVP
                behavior: "smooth",
              });
            }}
            className="btn-pill bg-white text-ink border border-white hover:bg-accent hover:border-accent hover:text-white px-8 py-3.5 text-[9px] tracking-[0.2em] font-sans font-bold cursor-pointer transition-all duration-300 z-20 whitespace-nowrap"
          >
            RSVP FOR THE WEDDING
          </button>
        </motion.div>

      </div>
    </section>
  );
}
