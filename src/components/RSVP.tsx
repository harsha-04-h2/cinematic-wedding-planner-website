"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { siteConfig } from "@/config/siteConfig";
import { easeCinematic } from "@/utils/motionConfig";

interface RSVPProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function RSVP({ scrollContainerRef }: RSVPProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  // Scoped scroll tracking for Section 4 inside the parent container
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    container: scrollContainerRef,
    offset: ["start end", "start center"],
  });

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    guests: "1",
    message: "",
    attending: "yes",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Scroll-linked header transformations: scale down 1.4 -> 1 and clip-path wipe reveal
  const headerScale = useTransform(scrollYProgress, [0, 1], [1.4, 1]);
  const headerClipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );

  // Staggered field animations on entry
  const formContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15,
      },
    },
  };

  const formItemVariants = {
    hidden: { opacity: 0, y: 35 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.85,
        ease: easeCinematic,
      },
    },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <section
      ref={sectionRef}
      className="w-full min-h-screen bg-[#0a0a0a] text-ivory flex flex-col justify-between py-24 px-6 md:px-24 snap-start snap-always relative z-20"
    >
      {/* Subtle noise filter on RSVP section for cinematic consistency */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20 z-0" 
        style={{ filter: "url(#cinematicGrain)" }}
      />

      <div className="max-w-3xl mx-auto w-full flex flex-col gap-12 md:gap-16 z-10 my-auto">
        
        {/* Animated Editorial Section Header */}
        <div className="flex flex-col gap-4 text-center items-center select-none">
          <motion.span 
            style={{ clipPath: headerClipPath }}
            className="font-sans text-[10px] font-bold tracking-[0.45em] text-accent uppercase"
          >
            RESERVATION
          </motion.span>
          <motion.h2
            style={{ scale: headerScale, clipPath: headerClipPath }}
            className="font-serif text-4xl md:text-6xl font-light text-white tracking-wide uppercase"
          >
            {siteConfig.rsvp.title}
          </motion.h2>
          <motion.p
            style={{ clipPath: headerClipPath }}
            className="font-serif italic text-sm md:text-base text-mocha max-w-md mt-2"
          >
            {siteConfig.rsvp.subtitle}
          </motion.p>
          <div className="w-12 h-[1px] bg-accent/40 mt-4" />
        </div>

        {/* Dynamic Form Reveal */}
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.form
              key="rsvp-form"
              onSubmit={handleSubmit}
              variants={formContainerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              className="flex flex-col gap-6 w-full max-w-xl mx-auto"
            >
              {/* Name field */}
              <motion.div variants={formItemVariants} className="flex flex-col w-full">
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={siteConfig.rsvp.fields.name}
                  className="bg-transparent border-b border-mocha/30 focus:border-accent py-3.5 text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden transition-colors duration-300 w-full"
                />
              </motion.div>

              {/* Email field */}
              <motion.div variants={formItemVariants} className="flex flex-col w-full">
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={siteConfig.rsvp.fields.email}
                  className="bg-transparent border-b border-mocha/30 focus:border-accent py-3.5 text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden transition-colors duration-300 w-full"
                />
              </motion.div>

              {/* Guests Count select (styled underline) */}
              <motion.div variants={formItemVariants} className="flex flex-col w-full">
                <div className="relative">
                  <select
                    value={formData.guests}
                    onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                    className="bg-transparent border-b border-mocha/30 focus:border-accent py-3.5 text-sm font-light tracking-wide text-white focus:outline-hidden transition-colors duration-300 w-full cursor-pointer appearance-none"
                  >
                    <option value="1" className="bg-[#0a0a0a] text-white">1 Guest</option>
                    <option value="2" className="bg-[#0a0a0a] text-white">2 Guests</option>
                    <option value="3" className="bg-[#0a0a0a] text-white">3 Guests</option>
                    <option value="4" className="bg-[#0a0a0a] text-white">4 Guests</option>
                  </select>
                  <span className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none text-mocha/60 text-xs">▼</span>
                </div>
              </motion.div>

              {/* Message field */}
              <motion.div variants={formItemVariants} className="flex flex-col w-full">
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={siteConfig.rsvp.fields.message}
                  className="bg-transparent border-b border-mocha/30 focus:border-accent py-3.5 text-sm font-light tracking-wide text-white placeholder-mocha/60 focus:outline-hidden transition-colors duration-300 w-full resize-none"
                />
              </motion.div>

              {/* Attending toggle button pill */}
              <motion.div variants={formItemVariants} className="flex gap-4 mt-2">
                {siteConfig.rsvp.fields.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, attending: option.value })}
                    className={`btn-pill flex-1 py-3 text-[8.5px] tracking-[0.2em] uppercase cursor-pointer ${
                      formData.attending === option.value
                        ? "bg-accent border-accent text-white"
                        : "border-white/10 text-white/50 hover:border-white/20"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </motion.div>

              {/* Submit button: white pill matching Hero style */}
              <motion.button
                variants={formItemVariants}
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(201, 123, 92, 0.35)" }}
                whileTap={{ scale: 0.98 }}
                className="btn-pill bg-white text-ink border border-white hover:bg-accent hover:border-accent hover:text-white py-3.5 text-[9px] tracking-[0.2em] font-sans font-bold cursor-pointer transition-all duration-300 mt-4 uppercase"
              >
                {isSubmitting ? "SENDING..." : "SUBMIT RESPONSE"}
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="rsvp-success"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: easeCinematic }}
              className="bg-white/5 border border-white/5 p-8 md:p-12 text-center flex flex-col items-center gap-5 max-w-md mx-auto"
            >
              <span className="text-2xl text-accent font-serif">✿</span>
              <h4 className="font-serif text-xl text-white uppercase tracking-wider font-light">
                Response Received
              </h4>
              <p className="font-sans text-xs text-mocha leading-relaxed font-light">
                Thank you for your response. We are overjoyed at the prospect of celebrating this day together with you.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Editorial Footer (fades in last below the form) */}
      <motion.footer 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 0.4 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4, duration: 1.2 }}
        className="w-full flex flex-col items-center text-center gap-2 pt-12 border-t border-white/5 z-10"
      >
        <span className="font-serif text-sm tracking-[0.2em] text-white">
          {siteConfig.couple.namesCombinedDisplay}
        </span>
        <span className="font-sans text-[7.5px] font-semibold tracking-[0.3em] text-mocha uppercase">
          {siteConfig.footer.credits}
        </span>
      </motion.footer>
    </section>
  );
}
