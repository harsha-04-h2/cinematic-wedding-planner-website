"use client";

import { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic, durationCinematic } from "@/utils/motionConfig";

interface NavbarProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function Navbar({ scrollContainerRef }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  // Track the custom parent container's scroll progress (crucial for snapped views)
  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
  });

  // Progressive background color fade (transparent to subtle dark charcoal tint)
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.15],
    ["rgba(10, 10, 10, 0)", "rgba(10, 10, 10, 0.45)"]
  );

  // Progressive backdrop filter blur fade (glassmorphism)
  const backdropFilter = useTransform(
    scrollYProgress,
    [0, 0.15],
    ["blur(0px)", "blur(12px)"]
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (container.scrollTop > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [scrollContainerRef]);

  // Frame sequence scroll destinations (scrolling container internally)
  const scrollToPercent = (percent: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    const totalHeight = container.scrollHeight - container.clientHeight;
    container.scrollTo({
      top: totalHeight * percent,
      behavior: "smooth",
    });
  };

  const navLinks = [
    { label: "THE STORY", percent: 0 },
    { label: "TIMELINE", percent: 0.22 },
    { label: "RSVP", percent: 0.82 },
  ];

  // Stagger items on mount
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.4,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: durationCinematic,
        ease: easeCinematic,
      },
    },
  };

  return (
    <motion.nav
      initial="hidden"
      animate="show"
      variants={containerVariants}
      style={{ backgroundColor, backdropFilter }}
      className={`fixed top-0 left-0 w-full z-50 py-5 transition-padding duration-500 border-b border-white/5`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between pointer-events-none">
        
        {/* Forge Weddings Logo / Brand (anchored top-left, 20% opacity) */}
        <motion.button
          variants={itemVariants}
          onClick={() => scrollToPercent(0)}
          className="font-serif text-xs md:text-sm font-light tracking-[0.25em] text-white/20 hover:text-white/60 transition-colors duration-300 cursor-pointer pointer-events-auto bg-transparent border-0 focus:outline-hidden"
        >
          FORGE WEDDINGS
        </motion.button>

        {/* Minimal Floating Navigation (Center) */}
        <div className="flex items-center space-x-8 md:space-x-12 pointer-events-auto">
          {navLinks.map((link) => (
            <motion.button
              key={link.label}
              variants={itemVariants}
              onClick={() => scrollToPercent(link.percent)}
              className="font-sans text-[9px] font-bold tracking-[0.3em] text-white/80 hover:text-accent transition-colors duration-300 relative group bg-transparent border-0 focus:outline-hidden cursor-pointer"
            >
              {link.label}
              <span className="absolute bottom-[-3px] left-0 w-0 h-[1px] bg-accent transition-all duration-300 group-hover:w-full"></span>
            </motion.button>
          ))}
        </div>

        {/* Floating RSVP Reserve Action (Right) */}
        <div className="hidden sm:block pointer-events-auto">
          <motion.button
            variants={itemVariants}
            onClick={() => scrollToPercent(0.82)}
            className="btn-pill border border-white/10 hover:border-accent text-white hover:bg-accent text-[9px] tracking-[0.2em] px-5 py-2 cursor-pointer"
          >
            RESERVE
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}
