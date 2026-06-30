export const easeCinematic: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const durationCinematic = 1.1;
export const durationHeroVideo = 1.8;

export const transitionCinematic = {
  duration: durationCinematic,
  ease: easeCinematic,
};

export const transitionSlow = {
  duration: durationHeroVideo,
  ease: easeCinematic,
};

export const staggerContainer = (staggerChildren = 0.1, delayChildren = 0) => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const staggerItemDown = {
  hidden: { opacity: 0, y: -20 },
  show: {
    opacity: 1,
    y: 0,
    transition: transitionCinematic,
  },
};

export const staggerItemUp = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: transitionCinematic,
  },
};

export const staggerItemFade = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: transitionCinematic,
  },
};
