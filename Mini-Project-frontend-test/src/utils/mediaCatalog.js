// Reference photography & vibrant color themes for all KINETIQ sports & disciplines.

export const SPORT_MEDIA = {
  cricket: {
    image: '/images/cricket.jpg',
    alt: 'Cricket batsman executing a front-foot cover drive under stadium floodlights',
    accent: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    glowClass: 'hover:border-amber-400/50 hover:shadow-amber-500/10',
  },
  badminton: {
    image: '/images/badminton.jpg',
    alt: 'Badminton player jumping mid-air for an overhead smash',
    accent: 'from-rose-500 to-pink-600',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    glowClass: 'hover:border-rose-400/50 hover:shadow-rose-500/10',
  },
  tennis: {
    image: '/images/tennis.jpg',
    alt: 'Tennis player jumping into an explosive overhead serve on blue hard court',
    accent: 'from-lime-400 to-emerald-500',
    badgeClass: 'bg-lime-500/15 text-lime-300 border-lime-400/30',
    glowClass: 'hover:border-lime-400/50 hover:shadow-lime-500/10',
  },
  cycling: {
    image: '/images/cycling.jpg',
    alt: 'Road cyclist sprinting along coastal twilight route',
    accent: 'from-orange-500 to-red-500',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
    glowClass: 'hover:border-orange-400/50 hover:shadow-orange-500/10',
  },
  swimming: {
    image: '/images/swimming.jpg',
    alt: 'Competitive swimmer executing a freestyle stroke in a turquoise lane pool',
    accent: 'from-cyan-400 to-sky-600',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    glowClass: 'hover:border-cyan-400/50 hover:shadow-cyan-500/10',
  },
  'long-jump': {
    image: '/images/long-jump.jpg',
    alt: 'Track and field long jumper soaring mid-flight over the landing pit',
    accent: 'from-indigo-500 to-violet-600',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
    glowClass: 'hover:border-indigo-400/50 hover:shadow-indigo-500/10',
  },
  'shot-put': {
    image: '/images/shot-put.jpg',
    alt: 'Shot put athlete in explosive throwing release posture inside athletics stadium',
    accent: 'from-fuchsia-500 to-purple-600',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30',
    glowClass: 'hover:border-fuchsia-400/50 hover:shadow-fuchsia-500/10',
  },
};

export const DISCIPLINE_MEDIA = {
  yoga: {
    image: '/images/yoga.jpg',
    alt: 'Practitioner holding Triangle yoga posture at sunset by the ocean',
    title: 'Yoga & Flexibility',
  },
  sports: {
    image: '/images/cricket.jpg',
    alt: 'Athletes training across Cricket, Badminton, Tennis, Cycling, and Athletics',
    title: 'Athletics & Sports',
  },
  home: {
    image: '/images/home-workout.jpg',
    alt: 'Athlete performing a clean core plank posture on an indoor workout mat',
    title: 'Daily Home Circuits',
  },
  gym: {
    image: '/images/gym.jpg',
    alt: 'Strength athlete performing barbell deadlift in modern dark-lit gym',
    title: 'Gym & Strength',
  },
};

export function getSportMedia(sportIdOrName = '') {
  const key = String(sportIdOrName || '').trim().toLowerCase().replace(/\s+/g, '-');
  if (SPORT_MEDIA[key]) return SPORT_MEDIA[key];
  if (key.includes('cricket')) return SPORT_MEDIA.cricket;
  if (key.includes('badminton')) return SPORT_MEDIA.badminton;
  if (key.includes('tennis')) return SPORT_MEDIA.tennis;
  if (key.includes('cycl')) return SPORT_MEDIA.cycling;
  if (key.includes('swim')) return SPORT_MEDIA.swimming;
  if (key.includes('long')) return SPORT_MEDIA['long-jump'];
  if (key.includes('shot')) return SPORT_MEDIA['shot-put'];
  return {
    image: '/images/gym.jpg',
    alt: 'KINETIQ Athletic Training',
    accent: 'from-orange-500 to-rose-500',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
    glowClass: 'hover:border-orange-400/50 hover:shadow-orange-500/10',
  };
}
