"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic } from "@/utils/motionConfig";
import { ChevronDown, Volume2, VolumeX } from "lucide-react";

const FRAME_COUNT = 240;

interface HeroProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

// =========================================================================
// WARM CINEMATIC CELLO SYNTHESIZER (Web Audio API)
// =========================================================================
class AmbientDrone {
  private ctx: AudioContext | null = null;
  private oscillators: OscillatorNode[] = [];
  private gainNode: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;

  start() {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      
      // Fade in drone gently to prevent clicks
      this.gainNode.gain.linearRampToValueAtTime(0.035, this.ctx.currentTime + 3.5);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.setValueAtTime(220, this.ctx.currentTime);

      // Warm cello frequencies: C2 (65.4Hz), G2 (98.0Hz), C3 (130.8Hz)
      const frequencies = [65.4, 98.0, 130.8];
      frequencies.forEach((freq, idx) => {
        if (!this.ctx || !this.filter) return;
        const osc = this.ctx.createOscillator();
        osc.type = "triangle"; // soft string-like tone
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        // Detuning oscillators slightly to enrich the harmonic depth
        osc.detune.setValueAtTime((idx - 1) * 7, this.ctx.currentTime);

        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

        // Low-Frequency Oscillator (LFO) to simulate natural cello bowing dynamics
        const lfo = this.ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.08 + idx * 0.04, this.ctx.currentTime);
        
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);
        
        osc.connect(oscGain);
        oscGain.connect(this.filter);
        
        lfo.start();
        osc.start();

        this.oscillators.push(osc);
        this.oscillators.push(lfo as any);
      });

      this.filter.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);
    } catch (e) {
      console.error("Audio Context blocked or unsupported.", e);
    }
  }

  stop() {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.2);
      const activeOscillators = [...this.oscillators];
      const activeCtx = this.ctx;
      
      setTimeout(() => {
        activeOscillators.forEach(osc => {
          try { osc.stop(); } catch (e) {}
        });
        try { activeCtx.close(); } catch (e) {}
      }, 1300);
      
      this.oscillators = [];
      this.gainNode = null;
      this.ctx = null;
    }
  }
}

export default function Hero({ scrollContainerRef }: HeroProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const droneRef = useRef<AmbientDrone | null>(null);
  
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const activeFrameIndexRef = useRef<number>(0);
  const shouldReduceMotion = useReducedMotion();

  // 1. Scoped scroll tracking targeted to wrapperRef, scrolling inside scrollContainerRef
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    container: scrollContainerRef,
    offset: ["start start", "end end"],
  });

  // 2. The "Luxury" Delay: Critically-damped spring physics update the scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 45, // faster catch-up response
    damping: 32,   // heavily damped to keep the motion buttery and organic
    restDelta: 0.0001,
  });

  // =========================================================================
  // 3. UNCONDITIONAL TRANSFORM HOOKS (Strict Rules of Hooks compliance)
  // =========================================================================
  // Text layer fades out between 30% and 45% scroll progress
  const textOpacity = useTransform(smoothProgress, [0, 0.3, 0.45], [1, 1, 0]);
  
  // Names slide in from opposite sides of their left-aligned container
  const partner1X = useTransform(smoothProgress, [0, 0.25], [-120, 0]);
  const partner2X = useTransform(smoothProgress, [0, 0.25], [120, 0]);
  
  // Subtitle, date, and scroll indicator transforms
  const subOpacity = useTransform(smoothProgress, [0.05, 0.25], [0, 1]);
  const scrollIndicatorOpacity = useTransform(smoothProgress, [0, 0.08], [0.6, 0]);

  // =========================================================================
  // 4. ASYNC PRELOADER & IMAGE DECODER CACHE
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
      if (droneRef.current) {
        droneRef.current.stop();
      }
    };
  }, [shouldReduceMotion]);

  // =========================================================================
  // 5. ASPECT RATIO COVER DRAWING UTILITY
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
  // 6. CANVAS RESIZE HANDLER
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
  // 7. SCROLL SPRING INTERPOLATION (via requestAnimationFrame)
  // =========================================================================
  useEffect(() => {
    if (!imagesLoaded || shouldReduceMotion) return;

    let rAFId: number;
    let isDrawing = false;

    const handleScrollUpdate = () => {
      if (isDrawing) return;

      const progress = smoothProgress.get();
      const rawIndex = Math.round(progress * (FRAME_COUNT - 1));
      const clampedIndex = Math.max(0, Math.min(FRAME_COUNT - 1, rawIndex));

      if (clampedIndex !== activeFrameIndexRef.current) {
        isDrawing = true;
        rAFId = requestAnimationFrame(() => {
          drawFrame(clampedIndex);
          isDrawing = false;
        });
      }
    };

    const unsubscribe = smoothProgress.on("change", handleScrollUpdate);
    // Draw initial frame
    drawFrame(0);

    return () => {
      unsubscribe();
      cancelAnimationFrame(rAFId);
    };
  }, [imagesLoaded, smoothProgress, shouldReduceMotion]);

  // =========================================================================
  // 8. CELLO DRONE AUDIO BINDING
  // =========================================================================
  const toggleAudio = () => {
    if (!droneRef.current) {
      droneRef.current = new AmbientDrone();
    }

    if (isAudioPlaying) {
      droneRef.current.stop();
      setIsAudioPlaying(false);
    } else {
      droneRef.current.start();
      setIsAudioPlaying(true);
    }
  };

  return (
    <div
      ref={wrapperRef}
      style={{
        height: shouldReduceMotion ? "auto" : `${FRAME_COUNT * 12}px`,
        position: "relative",
      }}
      className="bg-[#0a0a0a] snap-start snap-always"
    >
      {/* 9a. Reduced Motion Fallback */}
      {shouldReduceMotion && (
        <div className="w-full h-screen md:h-[100dvh] relative flex items-center justify-start px-6 md:px-24">
          <img
            src={`/frames/hero/frame_${(FRAME_COUNT / 2).toString().padStart(6, "0")}.jpeg`}
            alt={`${siteConfig.couple.partner1.firstName} & ${siteConfig.couple.partner2.firstName}`}
            className="absolute inset-0 w-full h-full object-cover opacity-60 z-0 select-none pointer-events-none"
          />
          <div className="absolute inset-0 bg-[#0a0a0a]/30 pointer-events-none z-10" />
          <div className="relative z-20 max-w-xl text-left flex flex-col gap-6">
            <span className="font-sans text-[10px] font-bold tracking-[0.45em] text-ivory/80 uppercase">
              {siteConfig.hero.eyebrow}
            </span>
            <h1 className="font-serif text-white text-5xl md:text-7.5xl font-light tracking-wide leading-none">
              {siteConfig.couple.partner1.firstName} <br />
              <span className="text-accent font-serif italic text-3xl sm:text-4xl my-2 block">&</span>
              {siteConfig.couple.partner2.firstName}
            </h1>
            <p className="font-serif italic text-lg text-ivory/90 mt-4">
              A story that began beside the river.
            </p>
            <span className="font-sans text-[10px] tracking-[0.25em] text-ivory/50 uppercase mt-4">
              {siteConfig.weddingDate.formatted} · {siteConfig.weddingDate.location}
            </span>
          </div>
        </div>
      )}

      {/* 9b. Loading Screen Overlay */}
      {!imagesLoaded && !shouldReduceMotion && (
        <div className="fixed inset-0 bg-ivory text-ink flex flex-col items-center justify-center z-50">
          <div className="text-center flex flex-col items-center gap-6">
            <motion.h2
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 1 }}
              transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.5, ease: easeCinematic }}
              className="font-serif text-3xl md:text-5xl font-light tracking-[0.25em] text-ink uppercase"
            >
              {siteConfig.couple.partner1.firstName[0]} & {siteConfig.couple.partner2.firstName[0]}
            </motion.h2>
            <div className="flex flex-col items-center gap-2 mt-4">
              <span className="font-sans text-[9px] font-bold tracking-[0.3em] text-accent uppercase">
                Loading the Story
              </span>
              <div className="w-36 h-[1px] bg-ink/10 relative overflow-hidden mt-1">
                <div 
                  className="absolute h-full bg-accent transition-all duration-300 ease-out" 
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <span className="font-sans text-[8px] text-mocha mt-1 tracking-wider">
                {loadProgress}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 9c. Active Sticky Viewport */}
      {imagesLoaded && !shouldReduceMotion && (
        <div
          style={{
            position: "sticky",
            top: 0,
            height: "100dvh",
            overflow: "hidden",
            backgroundColor: "#0a0a0a",
          }}
          className="w-full flex items-center justify-start z-10"
        >
          {/* HTML5 Canvas */}
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              position: "absolute",
              top: 0,
              left: 0,
            }}
            className="select-none pointer-events-none z-0 opacity-70"
          />

          {/* Vignette Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(10,10,10,0.3)_100%)] pointer-events-none z-10" />

          {/* Text Overlay Layer (Left-aligned, fits whitespace beautifully) */}
          <motion.div
            style={{ opacity: textOpacity }}
            className="relative z-20 w-full max-w-xl text-left pl-6 md:pl-24 flex flex-col gap-6 select-none pointer-events-none"
          >
            <span className="font-sans text-[9px] md:text-[10px] font-bold tracking-[0.45em] text-ivory/80 uppercase">
              {siteConfig.hero.eyebrow}
            </span>

            {/* Couple names sliding in from opposite sides of container */}
            <div className="flex flex-col leading-none overflow-hidden py-2">
              <motion.h1
                style={{ x: partner1X }}
                className="font-serif text-ivory text-5xl sm:text-7xl md:text-[5.5rem] font-light tracking-wide"
              >
                {siteConfig.couple.partner1.firstName}
              </motion.h1>
              <motion.span
                style={{ opacity: subOpacity }}
                className="font-serif italic text-accent text-3xl sm:text-4xl md:text-5xl ml-16 my-2 block opacity-75"
              >
                &
              </motion.span>
              <motion.h1
                style={{ x: partner2X }}
                className="font-serif text-ivory text-5xl sm:text-7xl md:text-[5.5rem] font-light tracking-wide ml-24 sm:ml-32"
              >
                {siteConfig.couple.partner2.firstName}
              </motion.h1>
            </div>

            {/* Subtitle details / date */}
            <motion.div
              style={{ opacity: subOpacity }}
              className="flex flex-col gap-4 mt-4 pl-4 border-l border-accent/30"
            >
              <p className="font-serif italic text-md sm:text-xl text-ivory/95 tracking-wide leading-relaxed">
                A story that began<br />
                beside the river.
              </p>
              <div className="flex flex-col gap-1 font-sans text-[8.5px] sm:text-[9px] tracking-[0.25em] text-ivory/50 uppercase">
                <span>{siteConfig.weddingDate.formatted}</span>
                <span>{siteConfig.weddingDate.location}</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Floating Soundscape Toggle Button (bottom-right glassmorphism pill) */}
          <button
            onClick={toggleAudio}
            className="absolute bottom-8 right-6 md:right-24 z-20 flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 backdrop-blur-md px-4 py-2.5 rounded-full text-[8.5px] font-sans font-bold tracking-[0.2em] text-ivory/80 hover:text-white transition-all cursor-pointer pointer-events-auto"
          >
            {isAudioPlaying ? (
              <>
                <Volume2 size={11} className="text-accent" />
                <span>SOUND: ON</span>
              </>
            ) : (
              <>
                <VolumeX size={11} className="text-ivory/40" />
                <span>SOUND: MUTED</span>
              </>
            )}
          </button>

          {/* Scroll Down Indicator */}
          <motion.div
            style={{ opacity: scrollIndicatorOpacity }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 select-none pointer-events-none z-20"
          >
            <span className="font-sans text-[8px] font-bold tracking-[0.3em] text-ivory/50 uppercase">
              SCROLL TO BEGIN
            </span>
            <ChevronDown size={14} className="text-ivory/40 animate-bounce" />
          </motion.div>
        </div>
      )}
    </div>
  );
}
