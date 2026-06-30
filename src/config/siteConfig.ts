export interface StoryBeat {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  pullQuote?: string;
  imageUrl: string;
  wipeDirection: 'top-down' | 'left-right';
}

export interface GalleryItem {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
  layoutClass: string; // Tailwind grid layout positioning
  parallaxSpeed: number; // custom speed modifier (0.1 to 0.4)
}

export const siteConfig = {
  couple: {
    partner1: {
      firstName: "EVELYN",
      lastName: "ADAMS",
    },
    partner2: {
      firstName: "JULIAN",
      lastName: "VALENTINE",
    },
    namesCombinedDisplay: "Evelyn & Julian",
  },
  weddingDate: {
    formatted: "SEPTEMBER 24, 2026",
    year: "2026",
    month: "09",
    day: "24",
    location: "VILLA D'ESTE, LAKE COMO",
  },
  seo: {
    title: "Evelyn & Julian — September 24, 2026",
    description: "You are cordially invited to share in our cinematic journey. A scrollytelling wedding experience at Lake Como.",
    url: "https://evelynandjulian.com",
  },
  hero: {
    videoUrl: "/videos/hero.mp4",
    posterUrl: "/images/hero-poster.jpg",
    eyebrow: "A CINEMATIC UNION",
  },
  story: {
    title: "OUR STORY",
    subtitle: "A series of small, beautiful moments that led us here.",
    beats: [
      {
        id: 1,
        title: "The Encounter",
        subtitle: "LONDON, 2020",
        description: "It began in a small quiet corner of London on a rainy Tuesday afternoon. A shared table, a spilled coffee, and an exchange of glances that transformed into a conversation lasting until the café closed its doors.",
        pullQuote: "“In a city of millions, our paths crossed in a single, quiet room.”",
        imageUrl: "/images/story-1.jpg",
        wipeDirection: "top-down",
      },
      {
        id: 2,
        title: "The Journey",
        subtitle: "LAKE COMO, 2023",
        description: "Three years of shared adventures, long-distance phone calls, plane tickets, and countless late-night dinners. We traveled the world, learning that home isn't a place, but a person.",
        pullQuote: "“We found that home wasn’t a location, but a feeling in each other.”",
        imageUrl: "/images/story-2.jpg",
        wipeDirection: "left-right",
      },
      {
        id: 3,
        title: "The Promise",
        subtitle: "ISLE OF SKYE, 2025",
        description: "Standing on the windswept cliffs of Skye, surrounded by mist and silence, Julian asked Evelyn to spend forever together. In the quietness of the hills, she said yes, sealing our path forward.",
        pullQuote: "“With only the wind as our witness, we promised our forevers.”",
        imageUrl: "/images/story-3.jpg",
        wipeDirection: "top-down",
      },
    ] as StoryBeat[],
  },
  gallery: {
    title: "THE GALLERY",
    subtitle: "Capturing the fragments of our lives together.",
    items: [
      {
        id: 1,
        imageUrl: "/images/gallery-1.jpg",
        title: "Morning Light",
        subtitle: "Paris, Spring",
        layoutClass: "col-span-1 md:row-span-2 h-[450px] md:h-[600px]",
        parallaxSpeed: -30,
      },
      {
        id: 2,
        imageUrl: "/images/gallery-2.jpg",
        title: "In Motion",
        subtitle: "London, Autumn",
        layoutClass: "col-span-1 h-[210px] md:h-[285px]",
        parallaxSpeed: 20,
      },
      {
        id: 3,
        imageUrl: "/images/gallery-3.jpg",
        title: "The Coast",
        subtitle: "Amalfi, Summer",
        layoutClass: "col-span-1 h-[210px] md:h-[285px]",
        parallaxSpeed: -15,
      },
      {
        id: 4,
        imageUrl: "/images/gallery-4.jpg",
        title: "Golden Hour",
        subtitle: "Lake Como, Sunset",
        layoutClass: "col-span-1 md:col-span-2 h-[300px] md:h-[400px]",
        parallaxSpeed: 40,
      },
    ] as GalleryItem[],
  },
  rsvp: {
    title: "ARE YOU JOINING US?",
    subtitle: "Please respond by June 30, 2026. We look forward to celebrating with you.",
    fields: {
      name: "Your Name",
      email: "Email Address",
      attending: "Will you attend?",
      options: [
        { value: "yes", label: "Joyfully Accept" },
        { value: "no", label: "Regretfully Decline" },
      ],
      dietary: "Dietary Restrictions (Optional)",
      message: "A Note for the Couple (Optional)",
    },
  },
  footer: {
    credits: "DESIGNED BY THE WEDDING ATELIER. ALL RIGHTS RESERVED.",
  },
};
