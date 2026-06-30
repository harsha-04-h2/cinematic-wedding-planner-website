"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic } from "@/utils/motionConfig";
import { ChevronDown } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FRAME_COUNT = 240;

export default function FilmScrollyteller() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const activeFrameIndexRef = useRef<number>(0);
  const shouldReduceMotion = useReducedMotion();

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    attending: "yes",
    dietary: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // =========================================================================
  // 1. ASYNC PRELOADER & IMAGE DECODER CACHE
  // =========================================================================
  useEffect(() => {
    if (shouldReduceMotion) return;

    let loadedCount = 0;
    const preloadImages: HTMLImageElement[] = [];

    const loadImages = async () => {
      const promises = Array.from({ length: FRAME_COUNT }).map((_, i) => {
        return new Promise<void>((resolve) => {
          const img = new Image();
          const frameString = i.toString().padStart(6, "0");
          img.src = `/frames/hero/frame_${frameString}.jpeg`;
          
          img.onload = () => {
            img.decode()
              .then(() => {
                loadedCount++;
                setLoadProgress(Math.floor((loadedCount / FRAME_COUNT) * 100));
                if (loadedCount === FRAME_COUNT) {
                  setImagesLoaded(true);
                }
                resolve();
              })
              .catch(() => {
                // Fallback if decode() is unsupported or fails
                loadedCount++;
                setLoadProgress(Math.floor((loadedCount / FRAME_COUNT) * 100));
                if (loadedCount === FRAME_COUNT) {
                  setImagesLoaded(true);
                }
                resolve();
              });
          };

          img.onerror = () => {
            console.error(`Error loading frame ${i}`);
            resolve();
          };

          preloadImages.push(img);
        });
      });

      await Promise.all(promises);
      imagesRef.current = preloadImages;
    };

    loadImages();

    return () => {
      preloadImages.forEach(img => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [shouldReduceMotion]);

  // =========================================================================
  // 2. ASPECT RATIO COVER DRAWING UTILITY
  // =========================================================================
  const drawFrame = (frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth = canvasWidth;
    let drawHeight = canvasHeight;
    let offsetX = 0;
    let offsetY = 0;

    // Cover math (behaves like object-fit: cover)
    if (canvasRatio > imgRatio) {
      drawHeight = canvasWidth / imgRatio;
      offsetY = (canvasHeight - drawHeight) / 2;
    } else {
      drawWidth = canvasHeight * imgRatio;
      offsetX = (canvasWidth - drawWidth) / 2;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    activeFrameIndexRef.current = frameIndex;
  };

  // =========================================================================
  // 3. CANVAS RESIZE HANDLER
  // =========================================================================
  useEffect(() => {
    if (!imagesLoaded || shouldReduceMotion) return;

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      drawFrame(activeFrameIndexRef.current);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [imagesLoaded, shouldReduceMotion]);

  // =========================================================================
  // 4. GSAP SCROLL SCRUBBING ENGINE
  // =========================================================================
  useEffect(() => {
    if (!imagesLoaded || shouldReduceMotion) return;

    const frameObj = { frame: 0 };
    
    // Scrub the frame index directly through GSAP ScrollTrigger
    const scrollAnimation = gsap.to(frameObj, {
      frame: FRAME_COUNT - 1,
      ease: "none",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.1, // brief scrub dampening for elegant float feel
        onUpdate: () => {
          const idx = Math.round(frameObj.frame);
          if (idx !== activeFrameIndexRef.current) {
            drawFrame(idx);
          }
        },
      },
    });

    return () => {
      scrollAnimation.scrollTrigger?.kill();
      scrollAnimation.kill();
    };
  }, [imagesLoaded, shouldReduceMotion]);

  // =========================================================================
  // 5. UNCONDITIONAL SCROLL-LINKED TRANSFORMS (Rules of Hooks compliance)
  // =========================================================================
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Slide 1: Main Title Editorial Composition (0% -> 18%)
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12, 0.16], [1, 1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.16], [0, -40]);

  // Slide 2: Encounter Beat (22% -> 38%)
  const encounterOpacity = useTransform(scrollYProgress, [0.18, 0.22, 0.34, 0.38], [0, 1, 1, 0]);
  const encounterY = useTransform(scrollYProgress, [0.18, 0.38], [30, -30]);

  // Slide 3: Journey Beat (42% -> 58%)
  const journeyOpacity = useTransform(scrollYProgress, [0.38, 0.42, 0.54, 0.58], [0, 1, 1, 0]);
  const journeyY = useTransform(scrollYProgress, [0.38, 0.58], [30, -30]);

  // Slide 4: Promise Beat (62% -> 78%)
  const promiseOpacity = useTransform(scrollYProgress, [0.58, 0.62, 0.74, 0.78], [0, 1, 1, 0]);
  const promiseY = useTransform(scrollYProgress, [0.58, 0.78], [30, -30]);

  // Slide 5: RSVP Form Overlay (82% -> 94%)
  const rsvpOpacity = useTransform(scrollYProgress, [0.78, 0.82, 0.93, 0.96], [0, 1, 1, 0]);
  const rsvpY = useTransform(scrollYProgress, [0.78, 0.96], [30, -20]);

  // Slide 6: Ending credits lock screen (96% -> 100%)
  const endCreditsOpacity = useTransform(scrollYProgress, [0.95, 0.97], [0, 1]);
  const endCreditsY = useTransform(scrollYProgress, [0.95, 1.0], [20, 0]);

  // Canvas fade to dark on ending
  const canvasOpacity = useTransform(scrollYProgress, [0.94, 0.97], [1, 0.15]);

  // Scroll Down Indicator fade
  const scrollIndicatorOpacity = useTransform(scrollYProgress, [0, 0.08], [0.6, 0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <div
      ref={containerRef}
      style={{
        height: shouldReduceMotion ? "auto" : "900vh",
        position: "relative",
        backgroundColor: shouldReduceMotion ? "var(--ivory)" : "var(--ink)",
      }}
    >
      {/* ========================================================================= */}
      {/* 6. REDUCED MOTION ACCESSIBILITY FALLBACK (Standard layout, zero JS scroll) */}
      {/* ========================================================================= */}
      {shouldReduceMotion && (
        <div className="w-full bg-ivory text-ink pt-32 px-6 pb-24 max-w-4xl mx-auto flex flex-col gap-24">
          {/* Intro */}
          <div className="text-left flex flex-col gap-6 max-w-xl">
            <span className="font-sans text-[10px] font-bold tracking-[0.4em] text-accent uppercase">
              A CINEMATIC UNION
            </span>
            <h1 className="font-serif text-6xl md:text-8xl font-light tracking-wide leading-none text-ink">
              EVELYN <br /> & <br /> JULIAN
            </h1>
            <p className="font-serif italic text-lg text-mocha mt-4">
              A story that began beside the river.
            </p>
            <span className="font-sans text-[10px] tracking-[0.2em] text-mocha uppercase">
              September 24 · Lake Como, Italy
            </span>
          </div>

          {/* Chapters */}
          <div className="flex flex-col gap-16 border-t border-ink/5 pt-16">
            {siteConfig.story.beats.map((beat) => (
              <div key={beat.id} className="flex flex-col gap-4 max-w-xl">
                <span className="font-sans text-[9px] font-bold tracking-[0.2em] text-accent uppercase">
                  {beat.subtitle}
                </span>
                <h3 className="font-serif text-2xl font-light text-ink">
                  {beat.title}
                </h3>
                <p className="font-sans text-sm text-mocha leading-relaxed font-light">
                  {beat.description}
                </p>
                {beat.pullQuote && (
                  <p className="font-serif italic text-base text-accent pl-4 border-l border-accent/30 mt-2">
                    {beat.pullQuote}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* RSVP Form */}
          <div className="border-t border-ink/5 pt-16 max-w-xl flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h3 className="font-serif text-3xl font-light text-ink uppercase">
                {siteConfig.rsvp.title}
              </h3>
              <p className="font-serif italic text-sm text-mocha">
                {siteConfig.rsvp.subtitle}
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
              <input
                type="text"
                required
                placeholder="Your Name"
                className="bg-transparent border-b border-ink/20 py-3 text-sm focus:outline-hidden focus:border-accent transition-colors"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="bg-transparent border-b border-ink/20 py-3 text-sm focus:outline-hidden focus:border-accent transition-colors"
              />
              <div className="flex gap-4">
                <button type="button" className="btn-pill btn-pill-primary px-8 py-3 text-[10px]">
                  Accepts
                </button>
                <button type="button" className="btn-pill btn-pill-secondary px-8 py-3 text-[10px]">
                  Declines
                </button>
              </div>
              <button type="submit" className="btn-pill btn-pill-primary py-3.5 mt-4">
                Submit RSVP
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. LOADING SCREEN OVERLAY */}
      {/* ========================================================================= */}
      {!imagesLoaded && !shouldReduceMotion && (
        <div className="fixed inset-0 bg-ivory text-ink flex flex-col items-center justify-center z-50">
          <div className="text-center flex flex-col items-center gap-6">
            <h2 className="font-serif text-3xl md:text-5xl font-light tracking-wide text-ink animate-pulse">
              Evelyn & Julian
            </h2>
            <div className="flex flex-col items-center gap-2 mt-4">
              <span className="font-sans text-[10px] font-bold tracking-[0.3em] text-accent uppercase">
                Loading the Story
              </span>
              <div className="w-48 h-[1px] bg-ink/10 relative overflow-hidden mt-2">
                <div 
                  className="absolute h-full bg-accent transition-all duration-300 ease-out" 
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <span className="font-sans text-[9px] text-mocha mt-1 tracking-wider">
                {loadProgress}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. ACTIVE FILM PLAYBACK VIEWPORT */}
      {/* ========================================================================= */}
      {imagesLoaded && !shouldReduceMotion && (
        <div
          ref={stickyRef}
          style={{
            position: "sticky",
            top: 0,
            height: "100vh",
            overflow: "hidden",
            backgroundColor: "var(--ink)",
          }}
          className="w-full flex items-center justify-between"
        >
          {/* HTML5 Canvas Core Renderer */}
          <motion.canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              position: "absolute",
              top: 0,
              left: 0,
              opacity: canvasOpacity,
            }}
            className="select-none pointer-events-none z-0"
          />

          {/* Ambient Film Vignette Gradient Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(26,20,16,0.22)_100%)] pointer-events-none z-10" />

          {/* Tiny Film Grain Overlay (via SVG turbulence) */}
          <svg className="hidden">
            <filter id="cinematicGrain">
              <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
              <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.035 0" />
            </filter>
          </svg>
          <div 
            className="absolute inset-0 pointer-events-none z-20" 
            style={{ filter: "url(#cinematicGrain)" }}
          />

          {/* ========================================================================= */}
          {/* EDITORIAL TEXT OVERLAY LAYER (Positioned on top of canvas) */}
          {/* ========================================================================= */}
          <div className="relative w-full h-full z-30 px-6 md:px-24 flex items-center justify-start pointer-events-none">
            
            {/* SLIDE 1: Title Screen Layout (balanced against couple on the right) */}
            <motion.div
              style={{ opacity: titleOpacity, y: titleY }}
              className="absolute left-6 md:left-24 max-w-xl text-left flex flex-col gap-6"
            >
              <span className="font-sans text-[10px] md:text-xs font-bold tracking-[0.45em] text-ivory/80 uppercase">
                A CINEMATIC UNION
              </span>
              
              <div className="flex flex-col leading-none">
                <h1 className="font-serif text-ivory text-6xl sm:text-8xl md:text-9.5xl font-light tracking-wide">
                  EVELYN
                </h1>
                <span className="font-serif italic text-accent text-3xl sm:text-4xl md:text-5xl ml-12 sm:ml-20 md:ml-28 my-3 block opacity-75">
                  &
                </span>
                <h1 className="font-serif text-ivory text-6xl sm:text-8xl md:text-9.5xl font-light tracking-wide ml-24 sm:ml-40 md:ml-56">
                  JULIAN
                </h1>
              </div>

              <p className="font-serif italic text-lg sm:text-2xl text-ivory/90 mt-6 tracking-wide ml-6">
                A story that began<br />
                beside the river.
              </p>

              <div className="flex flex-col gap-1 mt-8 ml-6 font-sans text-[9px] sm:text-[10px] tracking-[0.25em] text-ivory/50 uppercase">
                <span>September 24 · Lake Como</span>
                <span>Villa d'Este, Italy</span>
              </div>
            </motion.div>

            {/* SLIDE 2: Encounter Beat Overlay */}
            <motion.div
              style={{ opacity: encounterOpacity, y: encounterY }}
              className="absolute left-6 md:left-24 max-w-xl text-left flex flex-col gap-4"
            >
              <span className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase">
                CHAPTER I
              </span>
              <h3 className="font-serif text-3xl md:text-4.5xl font-light text-white tracking-wide">
                The Encounter
              </h3>
              <p className="font-sans text-xs md:text-sm text-ivory/60 leading-relaxed tracking-wide font-light max-w-md">
                It started in London, 2020. A shared café table in the rain, a spilled coffee, and an exchange of glances that transformed into a conversation lasting until the café closed its doors.
              </p>
              <blockquote className="border-l border-accent/40 pl-6 my-4 select-none max-w-sm">
                <p className="font-serif text-md md:text-lg italic text-accent leading-snug">
                  “In a city of millions, our paths crossed in a single, quiet room.”
                </p>
              </blockquote>
            </motion.div>

            {/* SLIDE 3: Journey Beat Overlay */}
            <motion.div
              style={{ opacity: journeyOpacity, y: journeyY }}
              className="absolute left-6 md:left-24 max-w-xl text-left flex flex-col gap-4"
            >
              <span className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase">
                CHAPTER II
              </span>
              <h3 className="font-serif text-3xl md:text-4.5xl font-light text-white tracking-wide">
                The Journey
              </h3>
              <p className="font-sans text-xs md:text-sm text-ivory/60 leading-relaxed tracking-wide font-light max-w-md">
                Three years of shared adventures, plane tickets, and countless late-night dinners. We traveled the world, learning that home isn't a place, but a person.
              </p>
              <blockquote className="border-l border-accent/40 pl-6 my-4 select-none max-w-sm">
                <p className="font-serif text-md md:text-lg italic text-accent leading-snug">
                  “We found that home wasn’t a location, but a feeling in each other.”
                </p>
              </blockquote>
            </motion.div>

            {/* SLIDE 4: Promise Beat Overlay */}
            <motion.div
              style={{ opacity: promiseOpacity, y: promiseY }}
              className="absolute left-6 md:left-24 max-w-xl text-left flex flex-col gap-4"
            >
              <span className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase">
                CHAPTER III
              </span>
              <h3 className="font-serif text-3xl md:text-4.5xl font-light text-white tracking-wide">
                The Promise
              </h3>
              <p className="font-sans text-xs md:text-sm text-ivory/60 leading-relaxed tracking-wide font-light max-w-md">
                Standing on the windswept cliffs of Skye, Julian asked Evelyn to spend forever together. In the quietness of the hills, she said yes.
              </p>
              <blockquote className="border-l border-accent/40 pl-6 my-4 select-none max-w-sm">
                <p className="font-serif text-md md:text-lg italic text-accent leading-snug">
                  “With only the wind as our witness, we promised our forevers.”
                </p>
              </blockquote>
            </motion.div>

            {/* SLIDE 5: RSVP Form Overlay (Interactive, requires pointer-events-auto) */}
            <motion.div
              style={{ opacity: rsvpOpacity, y: rsvpY }}
              className="absolute left-6 md:left-24 w-[90%] max-w-md text-left flex flex-col gap-8 pointer-events-auto"
            >
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full bg-ink/30 backdrop-blur-xs p-6 md:p-8 border border-white/5">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-accent uppercase">
                      RESERVATION
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-light text-white uppercase tracking-wide">
                      {siteConfig.rsvp.title}
                    </h3>
                    <p className="font-serif italic text-xs text-mocha">
                      {siteConfig.rsvp.subtitle}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your Name"
                      className="bg-transparent border-b border-ivory/15 py-2 text-xs sm:text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden focus:border-accent transition-colors"
                    />
                    
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Email Address"
                      className="bg-transparent border-b border-ivory/15 py-2 text-xs sm:text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden focus:border-accent transition-colors"
                    />

                    <div className="flex gap-4 mt-2">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, attending: "yes" })}
                        className={`btn-pill flex-1 py-2.5 text-[8px] tracking-[0.15em] ${
                          formData.attending === "yes"
                            ? "bg-accent border-accent text-white"
                            : "border-ivory/15 text-ivory/60 hover:border-ivory/30"
                        }`}
                      >
                        Joyfully Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, attending: "no" })}
                        className={`btn-pill flex-1 py-2.5 text-[8px] tracking-[0.15em] ${
                          formData.attending === "no"
                            ? "bg-accent border-accent text-white"
                            : "border-ivory/15 text-ivory/60 hover:border-ivory/30"
                        }`}
                      >
                        Regretfully Decline
                      </button>
                    </div>

                    <input
                      type="text"
                      value={formData.dietary}
                      onChange={(e) => setFormData({ ...formData, dietary: e.target.value })}
                      placeholder="Dietary Restrictions (Optional)"
                      className="bg-transparent border-b border-ivory/15 py-2 text-xs sm:text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden focus:border-accent transition-colors"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(201, 123, 92, 0.35)" }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-pill bg-white text-ink py-3 text-[9px] tracking-[0.2em] hover:bg-accent hover:text-white mt-2 cursor-pointer"
                  >
                    {isSubmitting ? "SENDING..." : "SEND RSVP"}
                  </motion.button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-ink/30 backdrop-blur-xs p-8 border border-white/5 text-center flex flex-col items-center gap-4"
                >
                  <span className="text-xl text-accent font-serif">✿</span>
                  <h4 className="font-serif text-lg text-white uppercase tracking-wider font-light">
                    Thank You
                  </h4>
                  <p className="font-sans text-xs text-mocha font-light leading-relaxed">
                    Your response has been received. We are overjoyed at the prospect of sharing this day with you.
                  </p>
                </motion.div>
              )}
            </motion.div>

            {/* SLIDE 6: Ending Credits Reveal */}
            <motion.div
              style={{ opacity: endCreditsOpacity, y: endCreditsY }}
              className="absolute left-6 md:left-24 max-w-xl text-left flex flex-col gap-6"
            >
              <span className="font-sans text-[9px] font-bold tracking-[0.35em] text-accent uppercase">
                THE END
              </span>
              <h3 className="font-serif text-3xl sm:text-4.5xl font-light text-white tracking-wide leading-tight">
                We can't wait to <br />
                celebrate with you.
              </h3>
              <p className="font-serif italic text-sm sm:text-base text-mocha leading-relaxed font-light max-w-sm">
                Please preserve September 24, 2026 on your calendars. Details and formal invitations will follow.
              </p>
              
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="font-sans text-[7.5px] font-semibold tracking-[0.3em] text-mocha uppercase">
                  {siteConfig.footer.credits}
                </p>
              </div>
            </motion.div>

            {/* Scroll Down Indicator (visible only at the start) */}
            <motion.div
              style={{ opacity: scrollIndicatorOpacity }}
              className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 select-none pointer-events-none"
            >
              <span className="font-sans text-[8px] font-bold tracking-[0.3em] text-ivory/50 uppercase">
                SCROLL TO BEGIN
              </span>
              <ChevronDown size={14} className="text-ivory/40 animate-bounce" />
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
